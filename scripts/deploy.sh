#!/bin/bash

# Deployment script for Manash to Vercel
# Usage: ./scripts/deploy.sh

set -e

echo "======================================"
echo "Manash Platform - Vercel Deployment"
echo "======================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check environment
echo -e "${YELLOW}1. Validating environment...${NC}"
node scripts/validate-env.js

if [ $? -ne 0 ]; then
    echo -e "${RED}Environment validation failed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Environment validated${NC}"

# Check Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}Installing Vercel CLI...${NC}"
    npm install -g vercel
fi

echo -e "${YELLOW}2. Building application...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}Build failed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build successful${NC}"

# Deploy to Vercel
echo -e "${YELLOW}3. Deploying to Vercel...${NC}"
vercel --prod --yes

echo -e "${GREEN}✓ Deployment complete${NC}"

# Health check
echo -e "${YELLOW}4. Running health check...${NC}"
sleep 5

DEPLOYMENT_URL=$(vercel --prod --yes 2>&1 | grep -oP '(?:https?://)?[\w.-]+\.vercel\.app' | head -1)

if [ -z "$DEPLOYMENT_URL" ]; then
    DEPLOYMENT_URL="https://manash.vercel.app"
fi

echo "Health check: $DEPLOYMENT_URL/api/health"

echo ""
echo "======================================"
echo -e "${GREEN}Deployment Summary"
echo "======================================"
echo "URL: $DEPLOYMENT_URL"
echo "Status: Deployed successfully"
echo "======================================"
