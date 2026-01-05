# TripitakaGPT RAG Implementation Guide

## Overview

TripitakaGPT is a Retrieval-Augmented Generation (RAG) system that combines:
- **Gemini 2.0 Flash** for intelligent chat responses with Sinhala support
- **Siyabasa Embedding API** for generating 300-dimensional vector embeddings
- **pgvector** for semantic similarity search in PostgreSQL
- **AI SDK Tools** for automatic tool invocation by the LLM

## Architecture

### Data Flow

```
User Query
    ↓
[AI SDK] Calls embedding tool
    ↓
Siyabasa API (300D embedding)
    ↓
[AI SDK] Calls vectorSearch tool with embedding
    ↓
pgvector cosine similarity search (top 5 results)
    ↓
Gemini analyzes results and generates response
    ↓
Streamed response to client via streamText
```

## Setup Instructions

### 1. Prerequisites

- Node.js >= 18
- PostgreSQL with pgvector extension
- Gemini API key from https://aistudio.google.com

### 2. Environment Configuration

Create `.env` file with:

```bash
# PostgreSQL database connection
DATABASE_URL="postgres://postgres:postgres@localhost:5432/tripitakagpt"

# Google Gemini API key
GOOGLE_GENERATIVE_AI_API_KEY="your-api-key-here"

# Siyabasa embedding endpoint (optional)
SIYABASA_EMBEDDING_URL="https://remeinium-embedding-siyabasa.hf.space/gradio_api/call/sentence_embedding"
```

### 3. Database Setup

Enable pgvector extension:

```bash
psql -U postgres -d tripitakagpt -c "CREATE EXTENSION IF NOT EXISTS vector;"
```

The schema will be created automatically when the app runs.

### 4. Seed Sample Data

```bash
# Install dependencies
pnpm install

# Run seed script with sample Tripitaka content
npx tsx scripts/seed-sample-data.ts
```

### 5. Start Development Server

```bash
pnpm dev
```

Visit `http://localhost:3000` to test the chat interface.

## Core Components

### 1. Embedding Service
**File:** `apps/web/lib/embedding.ts`

Interfaces with Siyabasa API to generate 300-dimensional embeddings:
- Retry logic with exponential backoff
- 5-second request timeout
- Handles Sinhala text input

### 2. Vector Search Service
**File:** `apps/web/lib/vector-search.ts`

Queries pgvector for semantically similar content:
- Cosine similarity metric
- Returns top-5 results by default
- Includes similarity scores

### 3. AI SDK Tools
**File:** `apps/web/lib/tools.ts`

Defines two tools that Gemini can automatically call:

#### `embedding` Tool
- **Input:** Sinhala text
- **Output:** 300D embedding vector
- **Usage:** Gemini calls this when processing user queries

#### `vectorSearch` Tool
- **Input:** 300D embedding + optional limit
- **Output:** Top K similar documents with relevance scores
- **Usage:** Gemini calls this after getting embeddings

### 4. Chat Route with Streaming
**File:** `apps/web/app/api/chat/route.ts`

Implements the RAG pipeline:
- Uses `streamText` from AI SDK for real-time responses
- Passes tools to Gemini model
- Gemini automatically decides when to use tools
- Returns streamed response to client

**System Prompt guides Gemini to:**
1. Generate embedding of user query
2. Search database for relevant content
3. Analyze results and provide answer
4. Always cite sources (book, page)

### 5. Frontend Components

Located in `apps/web/components/chat/`:

- **message.tsx** - Individual message display with avatars
- **message-list.tsx** - Scrollable message container with auto-scroll
- **chat-input.tsx** - Input field with Enter submission
- **chat-container.tsx** - Main layout with header and footer

Uses shadcn/ui components for professional styling.

### 6. Database Schema
**File:** `packages/database/src/schema.ts`

`tipitaka_content` table structure:

```typescript
{
  id: serial (primary key)
  bookSlug: text (indexed)
  pageNumber: integer (indexed)
  h1_sin to h6_sin: text (Sinhala headers)
  h1_pali to h6_pali: text (Pali headers)
  content_sin: text (Sinhala content)
  content_pali: text (Pali content)
  embedding: vector(300) (with HNSW index)
  createdAt: timestamp (default now)
}
```

**Indexes:**
- `idx_book_page` - Composite index on (book_slug, page_number)
- `idx_embedding` - HNSW vector index for cosine similarity

## How the RAG Pipeline Works

### User Query Flow

1. **User sends message** → Chat API receives it

2. **System Prompt** → Instructs Gemini to:
   - Use embedding tool on user query
   - Use vectorSearch tool with embedding
   - Analyze results and provide answer

3. **Gemini invokes `embedding` tool** →
   - Sends query to Siyabasa API
   - Gets 300D vector back

4. **Gemini invokes `vectorSearch` tool** →
   - Searches pgvector with cosine similarity
   - Gets top 5 results with scores

5. **Gemini analyzes** →
   - Reviews retrieved content
   - Generates comprehensive answer
   - Cites sources

6. **Stream response** →
   - Real-time response via streamText
   - Client receives streamed chunks
   - Display updates as text arrives

### Example User Query

**User:** "What is the first discourse in the Digha Nikaya?"

**Process:**
1. ✅ Embedding tool: Generate vector for query
2. ✅ Vector search: Find similar Digha Nikaya content
3. ✅ Gemini response:
   ```
   The first discourse in the Digha Nikaya is the Brahmajāla Sutta
   (References: digha-nikaya, page 1). This sutta... [cited content]
   ```

## API Endpoints

### POST /api/chat

Send chat messages with automatic RAG processing.

**Request:**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "Your question about the Tripitaka"
    }
  ]
}
```

**Response:**
Streamed text with real-time updates.

## Database Operations

### Insert Sample Data
```bash
npx tsx scripts/seed-sample-data.ts
```

### Query Database Directly
```bash
psql tripitakagpt
SELECT book_slug, page_number, content_sin FROM tipitaka_content LIMIT 5;
```

### Vector Search in Raw SQL
```sql
SELECT id, book_slug, page_number, similarity
FROM (
  SELECT *, 1 - (embedding <=> '[vector_array]'::vector) as similarity
  FROM tipitaka_content
  ORDER BY embedding <=> '[vector_array]'::vector
  LIMIT 5
) results
WHERE similarity > 0;
```

## Performance Considerations

### Latency Targets
- Vector search: <100ms
- Embedding generation: <500ms (external API)
- Total query-to-response: <3 seconds

### Optimization Tips

1. **Embedding caching** - Cache query embeddings for repeated questions
2. **Batch insertions** - Use transactions for large data imports
3. **Index maintenance** - Monitor HNSW index performance
4. **Connection pooling** - PostgreSQL client already uses pools

## Troubleshooting

### Issue: "Gemini API key not configured"
**Solution:** Add `GOOGLE_GENERATIVE_AI_API_KEY` to `.env`

### Issue: pgvector extension not found
**Solution:** Run `CREATE EXTENSION IF NOT EXISTS vector;` in PostgreSQL

### Issue: Slow vector searches
**Solution:** Ensure HNSW index exists:
```sql
SELECT * FROM pg_indexes WHERE tablename = 'tipitaka_content';
```

### Issue: Empty search results
**Solution:**
- Check if sample data was seeded
- Run: `SELECT COUNT(*) FROM tipitaka_content;`
- Verify embedding quality with: `npx tsx scripts/seed-sample-data.ts`

## Development Features

### Tool Testing
Test individual tools without running full chat:

```typescript
import { embeddingTool, vectorSearchTool } from '@/lib/tools';

// Test embedding
const result = await embeddingTool.execute({
  text: "එවං මේ සුතං"
});

// Test search
const search = await vectorSearchTool.execute({
  embedding: result.embedding,
  limit: 5
});
```

### Logging
Chat route logs errors to console for debugging:
- Missing API keys
- Tool execution errors
- Search failures

## Future Enhancements

1. **Conversation History** - Store and retrieve conversation context
2. **User Feedback** - Rate responses for relevance improvement
3. **Advanced Retrieval** - Hybrid search combining BM25 + vector
4. **Caching Layer** - Redis cache for embeddings and searches
5. **Multi-language** - Support for multiple language pairs
6. **Citation UI** - Visual reference to source materials
7. **Batch Processing** - Import full Tripitaka corpus efficiently

## Key Files Summary

| File | Purpose |
|------|---------|
| `apps/web/lib/embedding.ts` | Siyabasa API integration |
| `apps/web/lib/vector-search.ts` | pgvector search queries |
| `apps/web/lib/tools.ts` | AI SDK tool definitions |
| `apps/web/app/api/chat/route.ts` | Chat endpoint with streaming |
| `apps/web/app/page.tsx` | Frontend chat UI |
| `packages/database/src/schema.ts` | Database schema |
| `scripts/seed-sample-data.ts` | Sample data insertion |

## Testing the Implementation

1. **Start the app:**
   ```bash
   pnpm dev
   ```

2. **Navigate to:** `http://localhost:3000`

3. **Ask a question:**
   ```
   What is the Brahmajāla Sutta about?
   ```

4. **Expected flow:**
   - Gemini automatically calls embedding tool
   - Searches database for similar content
   - Returns streamed response with citations

## Support

For issues or questions about the RAG implementation:
1. Check this documentation
2. Review the system logs
3. Verify `.env` configuration
4. Test tools independently
5. Check database connectivity

---

**Last Updated:** 2026-01-05
**Version:** 1.0 - Initial RAG Implementation
