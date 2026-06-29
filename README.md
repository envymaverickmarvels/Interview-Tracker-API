# Interview Tracker API

A production-grade REST API for tracking job interviews and managing user profiles, built with NestJS, TypeORM, PostgreSQL, JWT authentication, and role-based access control. This project follows clean architecture principles and includes comprehensive security, validation, and performance optimizations.

## Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Security Features](#security-features)
- [License](#license)

## Features

- **User Management**: Complete CRUD operations for user profiles with resume upload functionality
- **Authentication**: JWT-based authentication with access tokens (15 min) and refresh tokens (7 days) with rotation
- **Authorization**: Role-based access control (Admin/User) using custom guards and decorators
- **Interview Tracking**: Track job applications with multiple interview rounds, conditional fields based on interview mode (online/offline) and job type (WFO/WFH/Hybrid)
- **File Upload**: Secure CV/resume upload with file type validation (PDF/DOC/DOCX only) and size limits (5 MB)
- **State Machine**: Automatic progression of interview rounds based on state transition rules
- **API Documentation**: Interactive Swagger UI at `/api/docs`
- **Health Checks**: Liveness and readiness endpoints
- **Security**: Helmet, CORS, rate limiting, input validation, SQL injection prevention (via ORM), password hashing
- **Logging**: Structured logging with correlation IDs using Pino
- **Pagination**: Offset-based pagination with configurable limits
- **Caching**: Redis integration for caching (ready to use)

## Tech Stack

- **Runtime**: Node.js (LTS)
- **Framework**: NestJS (Progressive Node.js framework)
- **Language**: TypeScript (strict mode)
- **ORM**: TypeORM
- **Database**: PostgreSQL
- **Authentication**: JSON Web Tokens (JWT) with Passport
- **Authorization**: Custom roles guard and decorator
- **Validation**: class-validator & class-transformer
- **File Handling**: Multer
- **Documentation**: Swagger/OpenAPI (@nestjs/swagger)
- **Health Checks**: @nestjs/terminus
- **Caching**: cache-manager with Redis store
- **Security**: helmet, cors, rate limiting (@nestjs/throttler)
- **Logging**: pino-http via nestjs-pino
- **Environment Validation**: @nestjs/config with Joi

## Project Structure

```
src/
├── config/                     # Environment configuration and validation
├── common/
│   ├── decorators/         # Custom decorators (@Roles, @Public)
│   ├── guards/             # Auth guards (JwtAuthGuard, RolesGuard)
│   ├── interceptors/       # Request/response interceptors (logging, transformation)
│   ├── filters/            # Exception filters (global error handling)
│   ├── middleware/         # Custom middleware (correlation ID)
│   ├── pipes/              # Custom pipes
│   └── utils/              # Utility functions
├── modules/
│   ├── auth/               # Authentication module (login, register, refresh, logout)
│   ├── users/              # User profile management (CRUD, file upload)
│   ├── interviews/         # Interview tracking with state machine
│   ├── uploads/            # File upload handling (CV/resume)
│   └── health/             # Health check endpoints (liveness, readiness)
├── database/
│   ├── data-source.ts      # TypeORM data source configuration
│   ├── migrations/         # Database migrations (empty - run migrations to create)
│   └── seeds/              # Seed data (empty)
├── logger/                 # Winston/Pino logger configuration
├── app.controller.ts       # Root controller
├── app.service.ts          # Root service
└── main.ts                 # Application bootstrap
```

## Getting Started

### Prerequisites

- Node.js >= 18.x
- npm >= 9.x
- PostgreSQL >= 13
- Redis (optional, for caching)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd interview-tracker-api
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Set up the database:
   ```bash
   # Create the database (if using PostgreSQL)
   createdb interview_tracker
   
   # Run migrations to create tables
   npm run typeorm migration:run
   ```

### Environment Variables

Copy `.env.example` to `.env` and adjust the values as needed:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Node environment (development, production, test) | `development` |
| `PORT` | Port for the server to listen on | `3000` |
| `DB_TYPE` | Database type (only `postgres` supported) | `postgres` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_NAME` | Database name | `interview_tracker` |
| `DB_LOGGING` | Enable database query logging (true/false) | `true` |
| `JWT_SECRET` | Secret for signing access tokens | **Required** |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | **Required** |
| `UPLOAD_DEST` | Destination directory for uploaded files | `./uploads` |
| `REDIS_HOST` | Redis host (for caching) | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `CORS_ORIGIN` | Allowed CORS origin (for development) | `http://localhost:3000` |

### Database Setup

The application uses TypeORM for database interactions. Migrations are used to manage the database schema.

1. Ensure PostgreSQL is running and the database specified in `.env` exists.
2. Run migrations:
   ```bash
   npm run typeorm migration:run
   ```

3. (Optional) Seed initial data:
   ```bash
   npm run typeorm migration:run -- -d src/database/seeds/seed.ts
   ```

## Running the Application

### Development Mode
```bash
# Watch mode with auto-restart
npm run start:dev
```

### Production Mode
```bash
# Build the application
npm run build

# Start the production server
npm run start:prod
```

### Docker (Optional)
A `docker-compose.yml` is provided for easy setup with PostgreSQL and Redis:

```bash
docker-compose up -d
```

Then run migrations inside the container:
```bash
docker-compose exec app npm run typeorm migration:run
```

## API Documentation

Once the application is running, visit the interactive API documentation at:

```
http://localhost:3000/api/docs
```

The documentation is powered by Swagger and provides:
- Detailed descriptions of all endpoints
- Request/response schemas
- Authentication requirements
- Example payloads

### Authentication

Most endpoints require a JWT access token obtained via the `/auth/login` endpoint. Include the token in the Authorization header as:

```
Authorization: Bearer <access_token>
```

Refresh tokens are provided as HTTP-only cookies and are automatically used by the `/auth/refresh` endpoint.

## Testing

### Unit Tests
```bash
npm run test
```

### End-to-End Tests (E2E)
```bash
npm run test:e2e
```

### Test Coverage
```bash
npm run test:cov
```

## Security Features

This implements the following security best practices:

- **Input Validation**: All DTOs use class-validator with whitelist and forbidNonWhitelisted options
- **Authentication**: JWT access tokens (short-lived) + refresh tokens (long-lived, HttpOnly cookies, rotation)
- **Authorization**: Role-based access control (Admin/User) with custom guards
- **Data Protection**: 
  - Passwords hashed with bcrypt (salt rounds: 10)
  - Sensitive data (PAN, EPF, phone) should be encrypted at rest (via pgcrypto - TODO)
  - File uploads restricted to PDF/DOC/DOCX with 5 MB limit
- **Network Security**:
  - Helmet.js for secure HTTP headers
  - CORS configured with whitelist
  - Rate limiting: 60 requests/minute globally, 10/minute for auth endpoints
- **Injection Prevention**: TypeORM ORM prevents SQL injection
- **Error Handling**: Global exception filter prevents stack trace leakage
- **Logging**: Structured JSON logs with correlation IDs, no PII in logs
- **Headers**: Strict-Transport-Security, X-Content-Type-Options, etc. via Helmet

## API Endpoints Overview

### Authentication
- `POST /auth/login` - Login with email/password
- `POST /auth/register` - Register new user
- `POST /auth/refresh` - Refresh access token using refresh token cookie
- `POST /auth/logout` - Logout (clear refresh token cookie)
- `GET /auth/profile` - Get current user profile (protected)
- `GET /auth/admin` - Example admin-only route (protected)

### Users
- `GET /users` - Get all users (paginated, admin only)
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Interviews
- `GET /interviews` - Get all interviews for current user (with filtering, pagination)
- `GET /interviews/:id` - Get interview by ID
- `POST /interviews` - Create new interview
- `PUT /interviews/:id` - Update interview
- `DELETE /interviews/:id` - Delete interview
- `GET /interviews/:interviewId/rounds` - Get all rounds for an interview
- `PUT /interviews/:interviewId/rounds/:roundId` - Update a round (triggers state transitions)

### Uploads
- `POST /uploads/cv` - Upload CV/resume (protected)
- `GET /uploads/cv` - Get current user's CVs
- `GET /uploads/cv/:id` - Download a specific CV
- `DELETE /uploads/cv/:id` - Delete a CV

### Health
- `GET /health/live` - Liveness probe
- `GET /health/ready` - Readiness probe (checks DB, Redis, etc.)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

--- 

**Note**: This is a professional-grade backend ready for production deployment with proper security, scalability, and maintainability in mind. For production, ensure:
1. Environment variables are properly set (secrets management)
2. Database is properly backed up
3. HTTPS termination is handled at the reverse proxy level (NGINX, ALB, etc.)
4. Logging is aggregated (ELK, Datadog, etc.)
5. Monitoring and alerting are configured (Prometheus/Grafana)
6. Regular dependency updates and security audits are performed