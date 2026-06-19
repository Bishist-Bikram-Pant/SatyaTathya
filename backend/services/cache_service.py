import os
import json
import hashlib
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logger
logger = logging.getLogger("satya_cache")
logger.setLevel(logging.INFO)

# Try importing redis
try:
    import redis
    REDIS_AVAILABLE = True
except ImportError:
    REDIS_AVAILABLE = False
    logger.warning("redis package not installed. Distributed cache will fallback to local memory.")

class CacheService:
    def __init__(self):
        self.redis_client = None
        self.local_memory_cache = {}  # Fallback in-memory cache
        
        if REDIS_AVAILABLE:
            redis_url = os.getenv("REDIS_URL")
            redis_host = os.getenv("REDIS_HOST", "localhost")
            redis_port = int(os.getenv("REDIS_PORT", "6379"))
            redis_password = os.getenv("REDIS_PASSWORD", None)
            redis_db = int(os.getenv("REDIS_DB", "0"))
            
            try:
                if redis_url:
                    logger.info(f"Connecting to Redis via URL...")
                    self.redis_client = redis.Redis.from_url(redis_url, decode_responses=True, socket_timeout=3.0)
                else:
                    logger.info(f"Connecting to Redis at {redis_host}:{redis_port}...")
                    self.redis_client = redis.Redis(
                        host=redis_host, 
                        port=redis_port, 
                        password=redis_password, 
                        db=redis_db, 
                        decode_responses=True,
                        socket_timeout=3.0
                    )
                # Test connection
                self.redis_client.ping()
                logger.info("Successfully connected to Redis distributed cache.")
            except Exception as e:
                logger.warning(f"Failed to connect to Redis: {e}. Falling back to local in-memory cache.")
                self.redis_client = None
        else:
            logger.info("Redis is disabled or not installed. Using local in-memory cache.")

    def _hash_key(self, raw_key: str) -> str:
        """Generate a safe, fixed-length hash for keys containing spaces or special characters."""
        return hashlib.sha256(raw_key.encode('utf-8')).hexdigest()

    def get_analysis_by_url(self, url: str) -> dict | None:
        key = f"satyatathya:analysis:url:{self._hash_key(url)}"
        return self._get(key)

    def set_analysis_by_url(self, url: str, data: dict, expire: int = 86400):
        key = f"satyatathya:analysis:url:{self._hash_key(url)}"
        self._set(key, data, expire)

    def get_analysis_by_hash(self, video_hash: str) -> dict | None:
        if not video_hash or "ERROR" in video_hash:
            return None
        key = f"satyatathya:analysis:hash:{video_hash}"
        return self._get(key)

    def set_analysis_by_hash(self, video_hash: str, data: dict, expire: int = 86400):
        if not video_hash or "ERROR" in video_hash:
            return
        key = f"satyatathya:analysis:hash:{video_hash}"
        self._set(key, data, expire)

    def get_verification(self, claim: str) -> dict | None:
        key = f"satyatathya:verification:claim:{self._hash_key(claim)}"
        return self._get(key)

    def set_verification(self, claim: str, data: dict, expire: int = 86400):
        key = f"satyatathya:verification:claim:{self._hash_key(claim)}"
        self._set(key, data, expire)

    def _get(self, key: str) -> dict | None:
        """Internal helper to get a JSON value from cache."""
        try:
            if self.redis_client:
                cached_val = self.redis_client.get(key)
                if cached_val:
                    return json.loads(cached_val)
            else:
                return self.local_memory_cache.get(key)
        except Exception as e:
            logger.error(f"Error reading from cache: {e}")
        return None

    def _set(self, key: str, value: dict, expire: int = 86400):
        """Internal helper to write a JSON value to cache with expiration."""
        try:
            if self.redis_client:
                self.redis_client.setex(key, expire, json.dumps(value))
            else:
                self.local_memory_cache[key] = value
        except Exception as e:
            logger.error(f"Error writing to cache: {e}")

    def clear(self) -> int:
        """Clear all cached entries. Returns number of keys deleted."""
        count = 0
        try:
            if self.redis_client:
                keys = self.redis_client.keys("satyatathya:*")
                if keys:
                    count = self.redis_client.delete(*keys)
                logger.info(f"Cleared {count} keys from Redis.")
            else:
                count = len(self.local_memory_cache)
                self.local_memory_cache.clear()
                logger.info(f"Cleared {count} keys from local in-memory cache.")
        except Exception as e:
            logger.error(f"Error clearing cache: {e}")
        return count

# Singleton instance
cache = CacheService()
