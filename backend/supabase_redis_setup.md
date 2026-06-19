# Supabase Database & Redis Caching Integration Guide

This guide details the database migration to Supabase (PostgreSQL) and the addition of Redis for distributed caching. Both systems include robust fallback mechanisms: if credentials are not specified, the system automatically falls back to local SQLite (`satya_cache.db`) and local memory cache.

---

## 💾 1. Supabase Database Setup

### Step A: Initialize Schema
1. Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql) for your project.
2. Open the newly created [supabase_schema.sql](file:///C:/Users/bishi/sem%20pro/SatyaTathya/backend/supabase_schema.sql) file.
3. Copy its contents, paste them into the SQL Editor, and click **Run**.
4. This creates:
   - `analysis_cache` (stores video analyses indexed by URL and visual pHash).
   - `verification_cache` (stores claim verifications indexed by claim text).
   - Appropriate indexes and Row Level Security (RLS) policies allowing select access for authenticated users, and full access for the `service_role` (backend access).

### Step B: Configure Backend Environment
Add the following variables to your backend `.env` file (bypassing any frontend-exposed keys for added backend security):

```env
# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

*Note: Use the `service_role` key rather than the `anon` key so the backend can bypass RLS policies to write cache updates.*

---

## ⚡ 2. Redis Distributed Caching Setup

### Step A: Configure Backend Environment
To connect the backend to your Redis instance (e.g. local Docker container, Upstash, or Redis Labs), add the following to your backend `.env` file:

```env
# Redis Configuration (Choose either URL or individual params)
REDIS_URL=redis://localhost:6379/0

# OR (if URL is not used)
# REDIS_HOST=localhost
# REDIS_PORT=6379
# REDIS_PASSWORD=your_redis_password
# REDIS_DB=0
```

### Step B: Launching a Local Redis (Docker)
If you don't have a Redis instance, you can spin one up locally using Docker:

```bash
docker run -d --name satya-redis -p 6379:6379 redis
```

---

## ⚙️ 3. Installation & Run Instructions

### Step 1: Install New Dependencies
In your terminal, navigate to the backend folder and install the updated requirements:

```bash
cd backend
pip install -r requirements.txt
```

This installs `supabase` and `redis` library clients.

### Step 2: Run the Backend
Start the server:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

---

## 🛠️ Files Created / Modified

1. **[requirements.txt](file:///C:/Users/bishi/sem%20pro/SatyaTathya/backend/requirements.txt):** Added `supabase` and `redis` libraries.
2. **[supabase_schema.sql](file:///C:/Users/bishi/sem%20pro/SatyaTathya/backend/supabase_schema.sql):** SQL DDL for table schemas, indexes, and Row Level Security policies.
3. **[cache_service.py](file:///C:/Users/bishi/sem%20pro/SatyaTathya/backend/services/cache_service.py):** Distributed caching service using SHA-256 hashed keys. Falls back to a local memory cache if Redis is unavailable.
4. **[db_service.py](file:///C:/Users/bishi/sem%20pro/SatyaTathya/backend/services/db_service.py):** Updated database service supporting Supabase table queries, falling back to local SQLite if environment variables are not found.
5. **[main.py](file:///C:/Users/bishi/sem%20pro/SatyaTathya/backend/main.py):** Orchestrated endpoints checking Redis first, then Supabase/SQLite, writing cache updates to both layers simultaneously.
