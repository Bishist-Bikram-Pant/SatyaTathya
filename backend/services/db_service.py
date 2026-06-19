import sqlite3
import os
import json
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logger
logger = logging.getLogger("satya_db")
logger.setLevel(logging.INFO)

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "satya_cache.db")

# Try to initialize Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL")
# Accept either service role key (preferred for backend) or anon key
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

supabase_client = None

if SUPABASE_URL and SUPABASE_KEY:
    try:
        from supabase import create_client
        supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
        logger.info("Successfully initialized Supabase database client.")
    except Exception as e:
        logger.warning(f"Failed to initialize Supabase client: {e}. Falling back to SQLite.")
        supabase_client = None
else:
    logger.info("Supabase credentials not found in environment. Using SQLite backend.")

def init_db():
    """Initializes the SQLite fallback database schema."""
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS analysis_cache
                 (url TEXT PRIMARY KEY, video_hash TEXT, spoken_claim TEXT, written_claim TEXT, core_news_claim TEXT, thumbnail TEXT)''')
                 
    # Dynamically add video_hash column if it doesn't already exist from older versions
    try:
        c.execute('ALTER TABLE analysis_cache ADD COLUMN video_hash TEXT')
    except sqlite3.OperationalError:
        pass # Column already exists

    # Dynamically add thumbnail column if it doesn't already exist
    try:
        c.execute('ALTER TABLE analysis_cache ADD COLUMN thumbnail TEXT')
    except sqlite3.OperationalError:
        pass # Column already exists
        
    # Create index on the video hash
    c.execute('CREATE INDEX IF NOT EXISTS idx_video_hash ON analysis_cache(video_hash)')
    
    # Create verification cache
    c.execute('DROP TABLE IF EXISTS verification_cache')
    c.execute('''CREATE TABLE IF NOT EXISTS verification_cache
                 (claim TEXT PRIMARY KEY, verification_json TEXT)''')
        
    conn.commit()
    conn.close()
    
    if supabase_client:
        logger.info("Database initialized. Supabase active.")
    else:
        logger.info("Database initialized. SQLite fallback active.")

# Initialize local tables if SQLite is used
init_db()

def get_cached_verification(claim):
    """Retrieves verification cache for a claim. Checks Supabase if active, otherwise SQLite."""
    if supabase_client:
        try:
            res = supabase_client.table("verification_cache").select("verification_json").eq("claim", claim).execute()
            if res.data:
                v_json = res.data[0].get("verification_json")
                if isinstance(v_json, str):
                    return json.loads(v_json)
                return v_json
            return None
        except Exception as e:
            logger.error(f"Supabase get_cached_verification error: {e}. Trying SQLite fallback.")
            
    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT verification_json FROM verification_cache WHERE claim = ?', (claim,))
    row = c.fetchone()
    conn.close()
    if row:
        return json.loads(row[0])
    return None

def save_verification(claim, verification_data):
    """Saves verification cache. Writes to Supabase if active, otherwise SQLite."""
    if supabase_client:
        try:
            supabase_client.table("verification_cache").upsert({
                "claim": claim,
                "verification_json": verification_data
            }).execute()
            return
        except Exception as e:
            logger.error(f"Supabase save_verification error: {e}. Trying SQLite fallback.")
            
    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''INSERT OR REPLACE INTO verification_cache (claim, verification_json)
                 VALUES (?, ?)''', (claim, json.dumps(verification_data)))
    conn.commit()
    conn.close()

def get_cached_analysis_by_url(url):
    """Retrieves cached analysis by URL. Checks Supabase if active, otherwise SQLite."""
    if supabase_client:
        try:
            res = supabase_client.table("analysis_cache").select("spoken_claim, written_claim, core_news_claim, thumbnail").eq("url", url).execute()
            if res.data:
                row = res.data[0]
                return {
                    "spoken_claim": row.get("spoken_claim"),
                    "written_claim": row.get("written_claim"),
                    "core_news_claim": row.get("core_news_claim"),
                    "thumbnail": row.get("thumbnail")
                }
            return None
        except Exception as e:
            logger.error(f"Supabase get_cached_analysis_by_url error: {e}. Trying SQLite fallback.")

    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT spoken_claim, written_claim, core_news_claim, thumbnail FROM analysis_cache WHERE url = ?', (url,))
    row = c.fetchone()
    conn.close()
    
    if row:
        return {
            "spoken_claim": row[0],
            "written_claim": row[1],
            "core_news_claim": row[2],
            "thumbnail": row[3]
        }
    return None

def get_cached_analysis_by_hash(video_hash):
    """Retrieves cached analysis by video fingerprint hash. Checks Supabase if active, otherwise SQLite."""
    if not video_hash or "ERROR" in video_hash:
        return None
        
    if supabase_client:
        try:
            res = supabase_client.table("analysis_cache").select("spoken_claim, written_claim, core_news_claim, thumbnail").eq("video_hash", video_hash).execute()
            if res.data:
                row = res.data[0]
                return {
                    "spoken_claim": row.get("spoken_claim"),
                    "written_claim": row.get("written_claim"),
                    "core_news_claim": row.get("core_news_claim"),
                    "thumbnail": row.get("thumbnail")
                }
            return None
        except Exception as e:
            logger.error(f"Supabase get_cached_analysis_by_hash error: {e}. Trying SQLite fallback.")

    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT spoken_claim, written_claim, core_news_claim, thumbnail FROM analysis_cache WHERE video_hash = ?', (video_hash,))
    row = c.fetchone()
    conn.close()
    
    if row:
        return {
            "spoken_claim": row[0],
            "written_claim": row[1],
            "core_news_claim": row[2],
            "thumbnail": row[3]
        }
    return None

def save_analysis(url, video_hash, data):
    """Saves video analysis cache. Writes to Supabase if active, otherwise SQLite."""
    if supabase_client:
        try:
            supabase_client.table("analysis_cache").upsert({
                "url": url,
                "video_hash": video_hash,
                "spoken_claim": data.get("spoken_claim"),
                "written_claim": data.get("written_claim"),
                "core_news_claim": data.get("core_news_claim"),
                "thumbnail": data.get("thumbnail")
            }).execute()
            return
        except Exception as e:
            logger.error(f"Supabase save_analysis error: {e}. Trying SQLite fallback.")

    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''INSERT OR REPLACE INTO analysis_cache (url, video_hash, spoken_claim, written_claim, core_news_claim, thumbnail)
                 VALUES (?, ?, ?, ?, ?, ?)''', 
              (url, video_hash, data.get("spoken_claim"), data.get("written_claim"), data.get("core_news_claim"), data.get("thumbnail")))
    conn.commit()
    conn.close()

def get_all_cached_analyses():
    """Retrieves all cached analysis metadata. Checks Supabase if active, otherwise SQLite."""
    if supabase_client:
        try:
            res = supabase_client.table("analysis_cache").select("url, spoken_claim, written_claim, core_news_claim, video_hash, thumbnail").execute()
            return [{"url": r.get("url"), "spoken_claim": r.get("spoken_claim"), "written_claim": r.get("written_claim"), "core_news_claim": r.get("core_news_claim"), "video_hash": r.get("video_hash"), "thumbnail": r.get("thumbnail")} for r in res.data]
        except Exception as e:
            logger.error(f"Supabase get_all_cached_analyses error: {e}. Trying SQLite fallback.")

    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('SELECT url, spoken_claim, written_claim, core_news_claim, video_hash, thumbnail FROM analysis_cache')
    rows = c.fetchall()
    conn.close()
    return [{"url": r[0], "spoken_claim": r[1], "written_claim": r[2], "core_news_claim": r[3], "video_hash": r[4], "thumbnail": r[5]} for r in rows]

def clear_cache():
    """Clears all cached analysis and verification records. Checks Supabase if active, otherwise SQLite."""
    count = 0
    if supabase_client:
        try:
            res1 = supabase_client.table("analysis_cache").delete().neq("url", "").execute()
            res2 = supabase_client.table("verification_cache").delete().neq("claim", "").execute()
            count = len(res1.data or []) + len(res2.data or [])
            logger.info(f"Successfully cleared {count} records in Supabase.")
            return count
        except Exception as e:
            logger.error(f"Supabase clear_cache error: {e}. Trying SQLite fallback.")

    # SQLite fallback
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('DELETE FROM analysis_cache')
    c.execute('DELETE FROM verification_cache')
    count = c.rowcount
    conn.commit()
    conn.close()
    return count
