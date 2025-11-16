# Task Management System

A full-stack task management application with user authentication and CRUD operations.

## Features

- User registration and login with JWT authentication
- Task creation, editing, deletion, and status toggling
- Search and filter tasks
- Responsive design with Tailwind CSS
- TypeScript throughout

## Tech Stack

- **Backend**: Node.js, TypeScript, Express, Prisma, SQLite
- **Frontend**: Next.js, TypeScript, React, Tailwind CSS

## Local Development

### Prerequisites
- Node.js 18+
- npm

### Setup

1. Clone the repository
2. Install dependencies for both backend and frontend:

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. Start the backend:
```bash
cd backend
npm run dev
```

4. Start the frontend (in a new terminal):
```bash
cd frontend
npm run dev
```

5. Open http://localhost:3000 in your browser

## Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variable: `NEXT_PUBLIC_API_URL=https://your-backend-url.com`
4. Deploy

### Backend

Since the backend uses SQLite (file-based database), deploy to a platform that supports persistent storage:

**Recommended platforms:**
- Railway
- Render
- Heroku
- DigitalOcean App Platform

**Deployment steps:**
1. Push backend code to GitHub
2. Connect to your chosen platform
3. Set environment variables:
   - `DATABASE_URL=file:./dev.db`
   - `JWT_ACCESS_SECRET=your_access_secret`
   - `JWT_REFRESH_SECRET=your_refresh_secret`
   - `PORT=5000`
4. Deploy

**Note:** For production, consider using PostgreSQL instead of SQLite for better scalability.

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user

### Tasks
- `GET /tasks` - Get tasks (with pagination, filtering, searching)
- `POST /tasks` - Create task
- `GET /tasks/:id` - Get single task
- `PATCH /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `PATCH /tasks/:id/toggle` - Toggle task status

## Environment Variables

### Backend (.env)
```
DATABASE_URL="file:./dev.db"
JWT_ACCESS_SECRET=your_access_jwt_secret
JWT_REFRESH_SECRET=your_refresh_jwt_secret
PORT=5000
```

### Frontend
```
NEXT_PUBLIC_API_URL=http://localhost:5000