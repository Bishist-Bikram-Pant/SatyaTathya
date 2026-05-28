# Frontend-Backend Integration Guide

## Overview
The SatyaTathya frontend (Next.js) is fully integrated with the backend (FastAPI). This guide explains the architecture and how to use it.

---

## Architecture

### Files Created

#### **API Service Layer** (`src/lib/api.ts`)
- Centralized API communication
- All backend calls go through this single module
- Error handling and response validation
- Type-safe requests/responses

#### **Type Definitions** (`src/lib/types.ts`)
- TypeScript interfaces for all API responses
- Ensures type safety across the app
- Makes refactoring safer

#### **Components**
- **`AnalysisResults.tsx`**: Displays analysis results with verdicts, claims, and evidence
- **`StatsPanel.tsx`**: Shows system statistics (total analyses, true/false counts)

#### **Main Page** (`src/app/page.tsx`)
- Form for submitting video URLs
- Calls backend `/api/analyze` endpoint
- Displays results in real-time
- Shows system stats

---

## Configuration

### Environment Variables
File: `.env.local`

```env
# Local development (default)
NEXT_PUBLIC_API_URL=http://localhost:8000

# Production
# NEXT_PUBLIC_API_URL=https://api.satyatathya.com
```

---

## How It Works

### 1. User Submits URL
```
Frontend Input → Form Validation → API Call
```

### 2. API Call Flow
```typescript
// Page component calls api.analyzeUrl()
const response = await api.analyzeUrl(url);

// api.analyzeUrl() sends request to backend
POST http://localhost:8000/api/analyze
Content-Type: application/json
Body: { "url": "..." }
```

### 3. Backend Analysis
```
Download Video → Extract Claims → Verify Against Sources → Return Results
```

### 4. Display Results
```
Backend Response → Parse → Update State → Render Components
```

---

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/analyze` | POST | Analyze a video URL |
| `/api/search` | POST | Search for similar claims |
| `/api/stats` | GET | Get system statistics |
| `/api/cache/clear` | POST | Clear cached data (admin) |
| `/` | GET | Health check |

---

## Response Structure

### Analysis Response
```typescript
{
  status: "success",
  match_type: "url_cache" | "visual_hash_cache" | "ai_analysis",
  data: {
    core_news_claim: "Main claim extracted",
    spoken_claim: "What was said",
    written_claim: "Text in video",
    verification: {
      verdict: "true" | "false" | "uncertain",
      neutrosophic: {
        T: 0.8,  // Truth percentage
        I: 0.1,  // Indeterminacy
        F: 0.1   // Falsehood
      },
      findings: "Detailed findings",
      evidence: ["source1", "source2"]
    }
  }
}
```

---

## Key Features

### 1. **Type Safety**
- Full TypeScript support
- All API responses are typed
- IDE autocomplete available

### 2. **Error Handling**
- User-friendly error messages
- Network errors caught
- Validation on both sides

### 3. **Loading States**
- Loading indicator while analyzing
- Disabled submit button during request
- Real-time feedback to user

### 4. **Real-time Stats**
- StatsPanel auto-refreshes every 30 seconds
- Shows total analyses, true/false/uncertain counts

### 5. **Responsive Design**
- Mobile-first approach
- Works on all screen sizes
- Material Design icons

---

## Development Workflow

### Start Backend
```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### Access Application
```
http://localhost:3000
```

---

## Adding New API Endpoints

### Step 1: Add Backend Endpoint
In `backend/main.py`:
```python
@app.post("/api/new-endpoint")
def new_endpoint(request: SomeRequest):
    # Logic here
    return {"status": "success", "data": {...}}
```

### Step 2: Add Type Definition
In `frontend/src/lib/types.ts`:
```typescript
export interface NewResponse {
  status: string;
  data: SomeData;
}
```

### Step 3: Add API Method
In `frontend/src/lib/api.ts`:
```typescript
async newEndpoint(params: string): Promise<NewResponse> {
  const response = await fetch(`${API_BASE_URL}/api/new-endpoint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ param: params }),
  });
  return handleResponse<NewResponse>(response);
}
```

### Step 4: Use in Component
```typescript
const result = await api.newEndpoint('value');
```

---

## Troubleshooting

### "Cannot connect to backend"
- Ensure backend is running: `http://localhost:8000/`
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify CORS settings in `backend/main.py`

### "Type errors in components"
- Run `npm run lint`
- Check that types match the actual API response
- Update `.env.local` if needed

### "Results not showing"
- Check browser console for errors
- Verify backend returns valid JSON
- Check `response.status === 'success'`

---

## CORS Configuration

The backend allows requests from `http://localhost:3000` by default.

For production, update `backend/main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://satyatathya.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Performance Tips

1. **Cache Results**: Backend caches by URL and video hash
2. **Lazy Load Stats**: StatsPanel refreshes every 30s, not on every render
3. **Optimize Images**: Store videos temporarily, delete after analysis
4. **Use CDN**: For production, serve static assets from CDN

---

## Next Steps

- Add authentication (JWT tokens)
- Create archive/history page
- Add search functionality
- Build admin dashboard
- Deploy to production (Vercel + Cloud Run)
