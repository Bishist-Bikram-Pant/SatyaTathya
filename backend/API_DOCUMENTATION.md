# SatyaTathya API Documentation

## Overview
The SatyaTathya API is a fact-checking system that analyzes videos to verify claims. It downloads videos, analyzes their content, and checks claims against trusted sources.

---

## API Endpoints

### 1. **GET /** — Welcome Message
**Purpose:** Check if the API is running  
**Returns:** Welcome message  
**Example:**
```
GET http://127.0.0.1:8000/
```
**Response:**
```json
{"message": "Welcome to SatyaTathya API"}
```

---

### 2. **POST /api/analyze** — Analyze Video for Fact-Checking ⭐ (Main Endpoint)
**Purpose:** Download a video from a URL and analyze its claims for accuracy

**How it works:**
1. Checks if this URL was already analyzed (URL cache)
2. If not, downloads the video
3. Creates a visual fingerprint (video hash) to detect if the same video appears under different URLs
4. If fingerprint matches an old video, returns cached analysis
5. If completely new, uses AI (Gemini) to analyze the video
6. Searches for similar claims in the database
7. Verifies claims against trusted sources
8. Saves results for future use

**Request:**
```json
{
  "url": "https://www.tiktok.com/@routineofnepalbanda/video/7641156318614654216"
}
```

**Response Example:**
```json
{
  "status": "success",
  "match_type": "url_cache|visual_hash_cache|ai_analysis",
  "data": {
    "core_news_claim": "The claim being made",
    "spoken_claim": "What was said in the video",
    "written_claim": "Text shown in the video",
    "verification": {
      "verdict": "true|false|uncertain",
      "neutrosophic": {"T": 0.8, "I": 0.1, "F": 0.1}
    }
  }
}
```

---

### 3. **POST /api/search** — Search for Similar Claims
**Purpose:** Find claims in the database that are similar to your search query

**Request:**
```json
{
  "query": "election fraud claims"
}
```

**Response Example:**
```json
{
  "status": "success",
  "query": "election fraud claims",
  "results": [
    {
      "claim": "Matching claim text",
      "url": "source URL",
      "similarity_score": 0.85
    }
  ],
  "count": 5
}
```

---

### 4. **GET /api/stats** — Get System Statistics
**Purpose:** View overall fact-checking statistics

**Returns:**
- Total videos analyzed
- Total claims stored
- Breakdown of verdicts (true/false/uncertain)

**Response Example:**
```json
{
  "total_analyses": 42,
  "chroma_vectors": 38,
  "verdicts": {
    "likely_true": 18,
    "likely_false": 12,
    "uncertain": 12
  }
}
```

---

### 5. **POST /api/cache/clear** — Clear All Cached Data
**Purpose:** Delete all stored analyses and claims (used for testing/reset)

**Response:**
```json
{
  "status": "success",
  "message": "Cleared 42 cache entries and 38 ChromaDB vectors"
}
```

---

## Key Features

- **Caching:** Avoids re-analyzing the same video multiple times
- **Visual Fingerprinting:** Detects when the same video is shared under different URLs
- **AI Analysis:** Uses Google Gemini to extract claims from videos
- **Claim Verification:** Cross-references claims with trusted sources
- **Semantic Search:** Finds similar claims using vector embeddings
- **Neutrosophic Scoring:** Advanced truth scoring that considers Truth, Indeterminacy, and Falsehood

