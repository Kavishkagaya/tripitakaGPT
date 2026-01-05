# TripitakaGPT - Quick Start Guide

## 🚀 Get Running in 5 Minutes

### 1. Prerequisites
- Node.js >= 18
- PostgreSQL running locally
- Gemini API key from https://aistudio.google.com

### 2. Clone & Setup

```bash
# Navigate to project
cd tripitakaGPT

# Install dependencies
pnpm install
```

### 3. Configure Database

```bash
# Enable pgvector extension
psql -U postgres -d tripitakagpt -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Setup database schema and apply migrations
pnpm run --filter @tripitaka-gpt/database push
```

### 4. Configure Environment

Create `.env` file in root:

```env
# PostgreSQL connection
DATABASE_URL="postgres://postgres:postgres@localhost:5432/tripitakagpt"

# Get your API key from https://aistudio.google.com
GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-api-key-here"

# Optional - has built-in default
SIYABASA_EMBEDDING_URL="https://remeinium-embedding-siyabasa.hf.space/gradio_api/call/sentence_embedding"
```

### 5. Seed Sample Data

```bash
# This will create 10 sample Tripitaka entries with embeddings
npx tsx scripts/seed-sample-data.ts
```

### 6. Start Development Server

```bash
pnpm dev
```

Visit: **http://localhost:3000**

## 💬 Test the Chat

Ask questions like:
- "What is the Brahmajāla Sutta?"
- "Explain the four noble truths"
- "What teachings are in the Digha Nikaya?"

You'll see:
1. ✅ Gemini automatically calls embedding tool
2. ✅ Vector search finds relevant content
3. ✅ Response streams in real-time
4. ✅ Citations included in answers

## 📊 Architecture at a Glance

```
User Question
     ↓
[Gemini + AI SDK Tools]
     ↓
embedding tool → Siyabasa API → 300D vector
     ↓
vectorSearch tool → pgvector + cosine similarity → top 5 results
     ↓
Gemini analyzes + generates response
     ↓
streamText → real-time streaming to client
```

## 🛠️ Common Commands

```bash
# Development
pnpm dev                                    # Start dev server

# Database
pnpm run --filter @tripitaka-gpt/database push      # Apply migrations
pnpm run --filter @tripitaka-gpt/database generate  # Generate migrations
pnpm run --filter @tripitaka-gpt/database studio   # Open Drizzle Studio

# Data
npx tsx scripts/seed-sample-data.ts        # Seed sample data
npx tsx scripts/test-vector-search.ts      # Test vector search

# Build & Deploy
pnpm build                                 # Build for production
pnpm start                                 # Run production server
```

## 🔍 Verify Setup

### Check database connection:
```bash
psql tripitakagpt -c "SELECT COUNT(*) FROM tipitaka_content;"
```

### Check API key:
```bash
echo $GOOGLE_GENERATIVE_AI_API_KEY
```

### Test embedding service:
```bash
curl -X POST https://remeinium-embedding-siyabasa.hf.space/gradio_api/call/sentence_embedding \
  -H "Content-Type: application/json" \
  -d '{"data":["ශ්‍රී ලංකා"]}'
```

## 🐛 Troubleshooting

### "pgvector extension not found"
```sql
-- Run in PostgreSQL
CREATE EXTENSION IF NOT EXISTS vector;
```

### "Gemini API key not configured"
- Verify `.env` file exists
- Check `GOOGLE_GENERATIVE_AI_API_KEY` value
- Get key from https://aistudio.google.com/app/apikey

### "No database connection"
- Start PostgreSQL
- Verify connection string in `.env`
- Check database `tripitakagpt` exists

### "Empty search results"
- Run seed script to add sample data
- Check: `SELECT COUNT(*) FROM tipitaka_content;`
- Verify embeddings were generated

## 📚 Next Steps

1. **Explore the code:**
   - `apps/web/lib/tools.ts` - Tool definitions
   - `apps/web/app/api/chat/route.ts` - Chat endpoint
   - `apps/web/components/chat/` - UI components

2. **Read documentation:**
   - `RAG_IMPLEMENTATION.md` - Complete technical guide
   - `IMPLEMENTATION_SUMMARY.md` - Architecture overview

3. **Customize:**
   - Update system prompt in chat route
   - Add more sample data
   - Customize UI styling
   - Add conversation history

4. **Deploy:**
   - Set environment variables on hosting platform
   - Configure PostgreSQL connection
   - Run migrations
   - Deploy to Vercel, Netlify, or your server

## 💡 Key Features

✨ **AI SDK Tools** - Gemini automatically calls tools
⚡ **Real-time Streaming** - See responses appear in real-time
🎯 **Vector Search** - Semantic similarity using pgvector
🇱🇰 **Sinhala Support** - Gemini 2.0 Flash handles multilingual content
📖 **Source Citations** - Responses cite specific texts
🔍 **Semantic Search** - Find relevant content even with different words

## 📖 File Structure

```
tripitakaGPT/
├── apps/web/                          # Next.js web app
│   ├── app/api/chat/route.ts          # Chat endpoint with AI SDK tools
│   ├── lib/
│   │   ├── tools.ts                   # Tool definitions
│   │   ├── embedding.ts               # Siyabasa integration
│   │   ├── vector-search.ts           # pgvector queries
│   │   └── rag-context.ts             # Context formatting
│   ├── components/chat/               # Chat UI components
│   └── app/
│       ├── page.tsx                   # Main chat page
│       ├── globals.css                # Global styles + Sinhala font
│       └── layout.tsx                 # App layout
├── packages/database/                 # Drizzle ORM + schema
│   ├── src/
│   │   ├── schema.ts                  # tipitaka_content table
│   │   └── index.ts                   # Database client
│   ├── drizzle.config.json            # Drizzle config
│   └── package.json
├── scripts/
│   └── seed-sample-data.ts            # Sample data seeding
├── .env.example                       # Environment template
├── RAG_IMPLEMENTATION.md              # Full technical docs
├── IMPLEMENTATION_SUMMARY.md          # Quick reference
└── QUICKSTART.md                      # This file
```

## 🎓 Learning Resources

This project demonstrates:
- AI SDK tool usage with LLMs
- Real-time streaming with streamText
- Vector databases with pgvector
- RAG (Retrieval-Augmented Generation)
- Monorepo with Turborepo
- Next.js with TypeScript
- Drizzle ORM migrations

## 📞 Support

For issues:
1. Check this QUICKSTART.md
2. Read RAG_IMPLEMENTATION.md for detailed docs
3. Review code comments
4. Check `.env` configuration
5. Verify database connection

---

**Ready to go?** Just run `pnpm dev` and visit http://localhost:3000! 🚀

For more details, see [RAG_IMPLEMENTATION.md](RAG_IMPLEMENTATION.md)
