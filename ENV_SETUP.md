# Environment Variables Setup

## Quick Start

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set the following **REQUIRED** variables:

### Required Variables

```env
# Database - REQUIRED
DATABASE_URL="postgresql://user:password@localhost:5432/lexify?schema=public"

# JWT Secrets - REQUIRED (must be at least 32 characters)
JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production-min-32-chars"

# Application
NODE_ENV="development"
PORT=3000
API_PREFIX="api/v1"
CORS_ORIGIN="http://localhost:3000"
```

### Optional Variables

```env
# JWT Expiration (optional, has defaults)
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# File Upload (optional)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# AI Integration (optional)
AI_API_KEY="your-ai-api-key"
AI_API_URL="https://api.example.com"

# Rate Limiting (optional, has defaults)
THROTTLE_TTL=60
THROTTLE_LIMIT=10
```

## Important Notes

1. **JWT Secrets**: Must be at least 32 characters long for security
2. **Database URL**: Update with your PostgreSQL credentials
3. **Never commit `.env`**: It's in `.gitignore` for security
4. **Production**: Use strong, randomly generated secrets

## Generate Secure Secrets

You can generate secure secrets using:

```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# OpenSSL
openssl rand -hex 32
```

## Troubleshooting

If you see errors like "JwtStrategy requires a secret or key":
- Check that `.env` file exists
- Verify `JWT_SECRET` and `JWT_REFRESH_SECRET` are set
- Ensure secrets are at least 32 characters
- Restart the application after changing `.env`

