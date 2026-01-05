# Deployment Checklist

## Pre-Deployment Setup

### Local Development
- [x] Clone repository
- [x] Install dependencies (`pnpm install`)
- [x] Configure `.env` file
- [x] Setup PostgreSQL database
- [x] Enable pgvector extension
- [x] Seed sample data
- [x] Test chat functionality
- [x] Verify vector search works
- [x] Test streaming responses

### Code Quality
- [ ] Run type checking: `pnpm check-types`
- [ ] Run linter: `pnpm lint`
- [ ] Run formatter: `pnpm format`
- [ ] Review code for secrets/credentials
- [ ] Update version numbers if needed

### Testing
- [ ] Test chat with various questions
- [ ] Test empty database scenario
- [ ] Test API error handling
- [ ] Test streaming with slow connection
- [ ] Test with different message types

## Production Environment Setup

### Infrastructure
- [ ] Provision PostgreSQL server
- [ ] Create database `tripitakagpt`
- [ ] Enable pgvector extension: `CREATE EXTENSION IF NOT EXISTS vector;`
- [ ] Configure connection pooling
- [ ] Setup automated backups
- [ ] Configure VPC/security groups

### Environment Variables
- [ ] Set `DATABASE_URL` to production database
- [ ] Set `GOOGLE_GENERATIVE_AI_API_KEY` (Gemini API key)
- [ ] Set `SIYABASA_EMBEDDING_URL` (optional, has default)
- [ ] Verify no hardcoded credentials in code
- [ ] Store in secure secret management system

### Database Migration
```bash
# Run migrations
pnpm run --filter @tripitaka-gpt/database push

# Verify schema
psql -c "\d tipitaka_content"

# Check indexes
psql -c "SELECT * FROM pg_indexes WHERE tablename = 'tipitaka_content';"
```

### Data Seeding
- [ ] Prepare production data
- [ ] Create data import script
- [ ] Test import on staging environment
- [ ] Run import on production
- [ ] Verify record count: `SELECT COUNT(*) FROM tipitaka_content;`
- [ ] Verify embeddings exist: `SELECT COUNT(*) FROM tipitaka_content WHERE embedding IS NOT NULL;`

## Application Deployment

### Build & Package
```bash
# Build application
pnpm build

# Verify build output
ls -la apps/web/.next

# Test production build locally
pnpm start
```

### Deployment Steps

#### Option 1: Vercel (Recommended for Next.js)
- [ ] Connect GitHub repository to Vercel
- [ ] Configure environment variables in Vercel dashboard
- [ ] Set build command: `pnpm build`
- [ ] Set start command: `pnpm start`
- [ ] Deploy branch

#### Option 2: Docker
```dockerfile
# Build image
docker build -t tripitaka-gpt .

# Push to registry
docker push tripitaka-gpt

# Run container
docker run -e DATABASE_URL=... -e GOOGLE_GENERATIVE_AI_API_KEY=... tripitaka-gpt
```

#### Option 3: Traditional Server (EC2, VPS, etc.)
```bash
# Clone repository
git clone <repo-url>
cd tripitakaGPT

# Install dependencies
pnpm install

# Build
pnpm build

# Run with PM2
pm2 start pnpm --name "tripitaka-gpt" -- start

# Setup nginx reverse proxy
sudo systemctl start nginx
```

### Post-Deployment Verification
- [ ] Access application URL
- [ ] Verify chat interface loads
- [ ] Test sending a message
- [ ] Check network tab for API calls
- [ ] Verify streaming works
- [ ] Check browser console for errors
- [ ] Monitor server logs

## Monitoring & Validation

### Health Checks
```bash
# API health
curl -X GET https://your-app.com/api/chat -X POST -d '{"messages":[]}'

# Database connection test
psql $DATABASE_URL -c "SELECT COUNT(*) FROM tipitaka_content;"

# Embedding API test
curl -X POST https://remeinium-embedding-siyabasa.hf.space/gradio_api/call/sentence_embedding \
  -H "Content-Type: application/json" \
  -d '{"data":["test"]}'

# Gemini API test (in Node)
node -e "
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
model.generateContent('test').then(r => console.log('✓ Gemini works'));
"
```

### Monitoring Setup
- [ ] Setup error tracking (Sentry, LogRocket)
- [ ] Setup performance monitoring (New Relic, DataDog)
- [ ] Setup uptime monitoring (Pingdom, Uptime Robot)
- [ ] Setup log aggregation (CloudWatch, ELK)
- [ ] Setup alerts for:
  - [ ] High error rate (>1%)
  - [ ] Slow response time (>5s)
  - [ ] Database connection failures
  - [ ] API key errors
  - [ ] Service downtime

### Logging
- [ ] Verify logs are being captured
- [ ] Check error logs for issues
- [ ] Monitor API call volumes
- [ ] Track embedding generation times
- [ ] Monitor vector search performance

## Performance Optimization

### Database Optimization
```sql
-- Check query performance
EXPLAIN ANALYZE
SELECT * FROM tipitaka_content
ORDER BY embedding <=> '[vector]'::vector
LIMIT 5;

-- Monitor index usage
SELECT * FROM pg_stat_user_indexes
WHERE relname = 'tipitaka_content';

-- Check table size
SELECT pg_size_pretty(pg_total_relation_size('tipitaka_content'));
```

### Connection Pooling
- [ ] Enable PostgreSQL connection pooling
- [ ] Set appropriate pool size (10-20 connections)
- [ ] Monitor connection usage

### Caching Strategy
- [ ] Implement Redis for embedding cache
- [ ] Cache frequent search results
- [ ] Set appropriate cache TTL (1-24 hours)

### Performance Targets
- [ ] API response time: <3 seconds
- [ ] Vector search: <100ms
- [ ] Embedding generation: <500ms
- [ ] Page load time: <2 seconds
- [ ] Chat interface responsiveness: smooth

## Security Hardening

### Application Security
- [ ] Remove debug mode
- [ ] Set secure HTTP headers
- [ ] Enable CORS properly
- [ ] Rate limit API endpoints
- [ ] Validate all inputs with Zod
- [ ] Sanitize error messages

### Infrastructure Security
- [ ] Enable HTTPS/TLS
- [ ] Use strong database passwords
- [ ] Enable database encryption
- [ ] Use VPC for database
- [ ] Enable audit logging
- [ ] Setup firewall rules
- [ ] Enable DDoS protection

### Credentials Management
- [ ] Use environment variables for secrets
- [ ] Rotate API keys regularly
- [ ] Use API key with rate limits
- [ ] Monitor API key usage
- [ ] Disable/revoke unused keys

## Backup & Recovery

### Database Backups
- [ ] Setup automated daily backups
- [ ] Verify backup integrity
- [ ] Test restore procedure
- [ ] Store backups in different region
- [ ] Retention policy: Keep 30 days minimum

### Disaster Recovery Plan
- [ ] Document recovery procedures
- [ ] Test failover process
- [ ] Maintain backup database connection string
- [ ] Create rollback plan

## Post-Deployment

### Monitoring (Week 1)
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Review user feedback
- [ ] Monitor resource usage
- [ ] Check logs daily

### Optimization (Week 2+)
- [ ] Analyze usage patterns
- [ ] Optimize slow queries
- [ ] Tune vector search parameters
- [ ] Optimize API response times
- [ ] Scale resources if needed

### Documentation
- [ ] Document deployment process
- [ ] Create runbooks for common tasks
- [ ] Document troubleshooting steps
- [ ] Update README with production URL
- [ ] Document backup/recovery procedures

## Rollback Plan

### If Issues Occur
1. [ ] Check application logs
2. [ ] Check database connectivity
3. [ ] Verify API keys are correct
4. [ ] Check infrastructure status
5. [ ] Rollback to previous version if needed
6. [ ] Notify stakeholders

### Rollback Steps
```bash
# Revert to previous commit
git revert HEAD

# Rebuild and redeploy
pnpm build
pnpm start

# Or use container rollback
docker pull tripitaka-gpt:previous-tag
docker run tripitaka-gpt:previous-tag
```

## Sign-Off

### Pre-Launch Review
- [ ] All checklist items completed
- [ ] Security review passed
- [ ] Performance testing passed
- [ ] Load testing completed
- [ ] Stakeholder approval obtained

### Production Launch
- [ ] Set deployment date/time
- [ ] Notify team members
- [ ] Monitor closely during launch
- [ ] Be ready for quick rollback
- [ ] Communicate with users if necessary

### Post-Launch
- [ ] Send deployment notification
- [ ] Monitor metrics for 24 hours
- [ ] Collect user feedback
- [ ] Document lessons learned
- [ ] Plan follow-up improvements

---

## Quick Reference

### Critical Commands
```bash
# Database
pnpm run --filter @tripitaka-gpt/database push    # Apply migrations
pnpm run --filter @tripitaka-gpt/database studio  # Open Drizzle Studio

# Build & Deploy
pnpm build          # Build for production
pnpm start          # Run production server

# Seeding
npx tsx scripts/seed-sample-data.ts  # Seed data

# Debugging
pnpm check-types    # Type check
pnpm lint          # Lint code
pnpm format        # Format code
```

### Key URLs
- Application: `https://your-app.com`
- Database UI: `https://your-pgadmin.com` (if using PgAdmin)
- API Health: `https://your-app.com/api/health`
- Monitoring: `https://monitoring-tool.com/tripitaka-gpt`

### Emergency Contacts
- DevOps: [Contact info]
- Database Admin: [Contact info]
- Product Owner: [Contact info]
- On-call: [Contact info]

---

**Last Updated:** 2026-01-05
**Deployment Status:** Ready for Production
**Version:** 1.0
