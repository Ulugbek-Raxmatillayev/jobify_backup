# LEXIFY Backend API

Production-ready NestJS backend for the LEXIFY platform.

## 🚀 Tech Stack

- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **PostgreSQL** - Relational database
- **Prisma** - Next-generation ORM
- **JWT** - Authentication & Authorization
- **Swagger** - API documentation
- **Class Validator** - DTO validation

## 📁 Project Structure

```
back/
├── src/
│   ├── auth/              # Authentication module
│   ├── users/             # User management
│   ├── workers/           # Worker management
│   ├── job-requests/      # Job request management
│   ├── videos/            # Video management
│   ├── laws/              # Legal documentation
│   ├── ai-tutor/          # AI assistant
│   ├── admin/             # Admin endpoints
│   ├── common/            # Shared utilities
│   │   ├── decorators/    # Custom decorators
│   │   ├── guards/        # Auth & role guards
│   │   ├── filters/       # Exception filters
│   │   └── dto/           # Shared DTOs
│   └── prisma/            # Prisma service
├── prisma/
│   └── schema.prisma      # Database schema
└── ...
```

## 🛠️ Setup

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# ⚠️ IMPORTANT: Set up environment variables FIRST
# Create .env file (see ENV_SETUP.md for details)
# Required variables:
# - DATABASE_URL
# - JWT_SECRET (min 32 characters)
# - JWT_REFRESH_SECRET (min 32 characters)

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Seed database
npm run prisma:seed
```

### Environment Variables (REQUIRED)

**⚠️ You MUST create a `.env` file before starting the application!**

Create a `.env` file in the `back` directory with at minimum:

```env
# REQUIRED - Database
DATABASE_URL="postgresql://user:password@localhost:5432/lexify?schema=public"

# REQUIRED - JWT Secrets (must be at least 32 characters)
JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production-min-32-chars"

# Optional - Application settings
NODE_ENV="development"
PORT=3000
API_PREFIX="api/v1"
CORS_ORIGIN="http://localhost:3000"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

**See `ENV_SETUP.md` for complete environment variable documentation.**

**Generate secure secrets:**
```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🚀 Running the Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 📚 API Documentation

Once the server is running, access Swagger documentation at:
- **Swagger UI**: http://localhost:3000/api/docs

## 🔐 Authentication

The API uses JWT authentication with refresh tokens.

### Register
```bash
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER" | "WORKER",
  "profession": "LAWYER" (if role is WORKER)
}
```

### Login
```bash
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Refresh Token
```bash
POST /api/v1/auth/refresh
{
  "refreshToken": "your-refresh-token"
}
```

## 📋 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user

### Users
- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update profile
- `GET /users` - Get all users (Admin)
- `GET /users/:id` - Get user by ID (Admin)
- `DELETE /users/:id` - Delete user (Admin)

### Workers
- `GET /workers` - Get all workers
- `GET /workers/me` - Get my profile (Worker)
- `PUT /workers/me` - Update profile (Worker)
- `GET /workers/:id` - Get worker by ID
- `PUT /workers/:id/approve` - Approve worker (Admin)
- `DELETE /workers/:id` - Delete worker (Admin)

### Job Requests
- `POST /requests` - Create request (User)
- `GET /requests/user` - Get my requests (User)
- `GET /requests/worker` - Get worker requests (Worker)
- `PUT /requests/:id/status` - Update status (Worker)
- `GET /requests` - Get all requests (Admin)
- `DELETE /requests/:id` - Delete request (Admin)

### Videos
- `POST /videos` - Upload video (Worker)
- `GET /videos` - Get all videos
- `GET /videos/me` - Get my videos (Worker)
- `GET /videos/:id` - Get video by ID
- `DELETE /videos/:id` - Delete video (Worker)

### Laws
- `GET /laws` - Get all laws (Public)
- `GET /laws/categories` - Get categories (Public)
- `GET /laws/:id` - Get law by ID (Public)

### AI Tutor
- `POST /ai/chat` - Chat with AI
- `GET /ai/sessions` - Get chat sessions

### Admin
- `GET /admin/dashboard` - Dashboard statistics
- `POST /admin/users/:userId/assign-worker/:workerId` - Assign worker

## 🔒 Role-Based Access Control

- **USER**: Can create requests, view laws, use AI tutor
- **WORKER**: Can manage requests, upload videos, update profile
- **ADMIN**: Full access to all endpoints

## 🗄️ Database Schema

Key entities:
- **User** - Platform users
- **Worker** - Service providers (lawyers, developers, etc.)
- **JobRequest** - User service requests
- **Video** - Educational videos
- **Law** - Legal documentation
- **AITutorSession** - AI chat sessions
- **RefreshToken** - JWT refresh tokens

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Code Style

```bash
# Lint
npm run lint

# Format
npm run format
```

## 🔧 Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio

# Seed database
npm run prisma:seed
```

## 🚨 Production Considerations

1. **Environment Variables**: Use secure secrets management
2. **Database**: Use connection pooling
3. **Rate Limiting**: Configured via ThrottlerModule
4. **CORS**: Configure allowed origins
5. **Error Handling**: Global exception filter
6. **Validation**: DTO validation with class-validator
7. **Security**: JWT with refresh tokens, bcrypt password hashing

## 📄 License

This project is part of the LEXIFY platform.

