# Manash Platform - Production Deployment Guide

## Prerequisites

### System Requirements
- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL (recommended for production) or SQLite (development)
- 2GB RAM minimum
- 10GB storage

### Required Services
- Domain name
- SSL certificate
- SMTP email service
- Cloud storage (Cloudinary/AWS S3)
- Payment gateway (PayMob for Libya)

---

## Step 1: Server Setup

### Option A: Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Option B: DigitalOcean/AWS VPS
```bash
# SSH to server
ssh root@your-server-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# Install PM2 for process management
npm install -g pm2

# Clone and setup
git clone your-repo
cd manash
npm install

# Build
npm run build

# Start with PM2
pm2 start npm --name "manash" -- start
pm2 startup
```

---

## Step 2: Database Setup

### Development (SQLite)
```bash
# Already configured in .env
DATABASE_URL="file:./dev.db"
```

### Production (PostgreSQL)
```bash
# Create database
createdb manash

# Update .env
DATABASE_URL="postgresql://user:password@localhost:5432/manash?schema=public"

# Run migrations
npx prisma migrate deploy

# Generate client
npx prisma generate
```

---

## Step 3: Environment Configuration

```bash
# Copy production example
cp .env.production.example .env

# Edit with production values
nano .env
```

Required variables:
- `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `DATABASE_URL` - Your database connection string
- `NEXTAUTH_URL` - Your production domain
- `PAYMOB_*` - Payment gateway credentials
- `SMTP_*` - Email configuration

---

## Step 4: SSL & Domain

### Using Certbot (Let's Encrypt)
```bash
# Install Certbot
apt install certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d manash.ly -d www.manash.ly

# Auto-renew
certbot renew --dry-run
```

### Or use Cloudflare
1. Add domain to Cloudflare
2. Update DNS records
3. Enable Full SSL/TLS mode

---

## Step 5: Initial Data Setup

### Create Admin Account
1. Register via `/auth/register`
2. Update role in database:
```bash
npx prisma studio
# Navigate to User and update role to ADMIN
```

### Seed Sample Data
```bash
node prisma/seed.js
```

---

## Step 6: Verify Deployment

### Health Check
```bash
curl https://manash.ly/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "services": {...}
}
```

### Test Authentication
1. Register a test user
2. Login
3. Enroll in a course
4. Complete a lesson

---

## Step 7: Monitoring Setup

### Health Check Endpoint
`GET /api/health` returns system status

### Performance Dashboard
`GET /dashboard/performance`

### Set up PM2 monitoring
```bash
pm2 install pm2-logrotate
pm2 startup
pm2 list
```

---

## Step 8: Backup Configuration

### Automated Backups (Cron)
```bash
# Add to crontab
crontab -e

# Add line: daily at 2am
0 2 * * * cd /path/to/manash && npm run backup:create >> /var/log/backup.log 2>&1
```

### Manual Backup
```bash
npm run backup:create
npm run backup:list
```

---

## Step 9: Payment Testing

### Test Mode
1. Set `PAYMOB_TEST_MODE=true` in .env
2. Use test card: `4200000000000000`
3. Any future expiry and CVV

### Verify:
- Successful payment flow
- Failed payment handling
- Refund process

---

## Rollback Procedure

### Quick Rollback
```bash
# Restore database
npm run backup:restore YYYY-MM-DD

# Or rollback application
git revert HEAD
git push
```

### Full Server Restore
1. Stop server
2. Restore database
3. Redeploy application
4. Verify health

---

## Post-Launch Checklist

- [ ] All pages load correctly
- [ ] User registration works
- [ ] Login/logout works
- [ ] Course enrollment works
- [ ] Progress tracking works
- [ ] Payment processing works
- [ ] Email notifications work
- [ ] Health check returns healthy
- [ ] Backups running
- [ ] Monitoring alerts configured

---

## Support

For issues, check:
- Application logs: `pm2 logs`
- Database logs: `npx prisma studio`
- API health: `/api/health`
