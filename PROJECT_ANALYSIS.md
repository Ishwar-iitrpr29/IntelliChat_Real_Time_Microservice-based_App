# Chat Application - Project Analysis & Installation Guide

## 📋 Project Overview

This is a **real-time chat application** built with a **microservices architecture**. The project consists of:

- **Frontend**: Next.js 15 with React 19, TypeScript, and Tailwind CSS
- **Backend**: Three microservices (User, Chat, Mail) built with Node.js, Express, and TypeScript
- **Real-time Communication**: Socket.io for WebSocket connections
- **Message Queue**: RabbitMQ for asynchronous email processing
- **Database**: MongoDB (Mongoose)
- **Caching**: Redis
- **File Storage**: Cloudinary for image/file uploads
- **Email Service**: Nodemailer (Gmail SMTP)

---

## 🏗️ Architecture

### Frontend (`/frontend`)
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client
- **Port**: 3000 (default Next.js port)

### Backend Microservices

#### 1. User Service (`/backend/user`)
- **Port**: 5000
- **Purpose**: User authentication, registration, profile management
- **Features**:
  - User registration/login with OTP verification
  - JWT-based authentication
  - Redis caching
  - RabbitMQ integration for email queue

#### 2. Chat Service (`/backend/chat`)
- **Port**: 5002
- **Purpose**: Chat management, messaging, real-time communication
- **Features**:
  - Socket.io server for real-time messaging
  - Chat creation and management
  - Message sending/receiving
  - File/image uploads via Cloudinary
  - Typing indicators
  - Online user tracking

#### 3. Mail Service (`/backend/mail`)
- **Port**: 5001 (default, check your .env)
- **Purpose**: Email sending service (OTP emails)
- **Features**:
  - RabbitMQ consumer for email queue
  - Nodemailer for sending emails via Gmail SMTP

---

## 🔧 Technology Stack

### Frontend
- Next.js 15.3.4
- React 19
- TypeScript 5
- Tailwind CSS 4
- Axios
- Socket.io Client
- React Hot Toast
- Lucide React (icons)
- Moment.js
- js-cookie

### Backend
- Node.js
- Express 5
- TypeScript
- MongoDB (Mongoose)
- Redis
- RabbitMQ (amqplib)
- Socket.io
- JWT (jsonwebtoken)
- Cloudinary
- Multer
- Nodemailer
- CORS

---

## 📦 Required Services & Tools

Before installation, ensure you have:

1. **Node.js** (v18 or higher recommended)
2. **MongoDB** (local or MongoDB Atlas)
3. **Redis** (local or cloud instance)
4. **RabbitMQ** (local or cloud instance)
5. **Cloudinary Account** (for file storage)
6. **Gmail Account** (for email sending - requires App Password)

---

## 🚀 Step-by-Step Installation Guide

### Step 1: Install Node.js
1. Download and install Node.js from [nodejs.org](https://nodejs.org/)
2. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Install MongoDB
**Option A: Local MongoDB**
1. Download from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install and start MongoDB service
3. MongoDB will run on `mongodb://localhost:27017`

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string

### Step 3: Install Redis
**Option A: Local Redis (Windows)**
1. Download Redis for Windows from [github.com/microsoftarchive/redis/releases](https://github.com/microsoftarchive/redis/releases)
2. Or use WSL2 with Redis
3. Or use Docker: `docker run -d -p 6379:6379 redis`

**Option B: Redis Cloud**
1. Sign up at [redis.com/cloud](https://redis.com/cloud)
2. Create a free database
3. Get your connection URL

### Step 4: Install RabbitMQ
**Option A: Local RabbitMQ (Windows)**
1. Install Erlang/OTP first from [erlang.org](https://www.erlang.org/downloads)
2. Download RabbitMQ from [rabbitmq.com/download.html](https://www.rabbitmq.com/download.html)
3. Install and start RabbitMQ service
4. Access management UI at `http://localhost:15672` (default: guest/guest)

**Option B: RabbitMQ Cloud**
1. Sign up at [cloudamqp.com](https://www.cloudamqp.com/)
2. Create a free instance
3. Get your connection details

**Option C: Docker**
```bash
docker run -d -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### Step 5: Set Up Cloudinary
1. Create account at [cloudinary.com](https://cloudinary.com/)
2. Go to Dashboard
3. Copy your:
   - Cloud Name
   - API Key
   - API Secret

### Step 6: Set Up Gmail for Email
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account → Security
   - Under "2-Step Verification", click "App passwords"
   - Generate a password for "Mail"
3. Save this password (you'll need it for the mail service)

---

## ⚙️ Environment Variables Setup

### Backend - User Service (`/backend/user/.env`)
Create a `.env` file in `backend/user/`:

```env
# Server Port
PORT=5000

# MongoDB Connection
MONGO_URI=mongodb://localhost:27017
# Or for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/

# Redis Connection
REDIS_URL=redis://localhost:6379
# Or for Redis Cloud:
# REDIS_URL=redis://username:password@host:port

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

# RabbitMQ Connection
Rabbitmq_Host=localhost
Rabbitmq_Username=guest
Rabbitmq_Password=guest
# Or for RabbitMQ Cloud:
# Rabbitmq_Host=your-rabbitmq-host.cloudamqp.com
# Rabbitmq_Username=your-username
# Rabbitmq_Password=your-password
```

### Backend - Chat Service (`/backend/chat/.env`)
Create a `.env` file in `backend/chat/`:

```env
# Server Port
PORT=5002

# MongoDB Connection (same as user service)
MONGO_URI=mongodb://localhost:27017
# Or for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/

# Cloudinary Configuration
Cloud_Name=your_cloudinary_cloud_name
Api_Key=your_cloudinary_api_key
Api_Secret=your_cloudinary_api_secret

# JWT Secret (same as user service)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
```

### Backend - Mail Service (`/backend/mail/.env`)
Create a `.env` file in `backend/mail/`:

```env
# Server Port
PORT=5001

# RabbitMQ Connection (same as user service)
Rabbitmq_Host=localhost
Rabbitmq_Username=guest
Rabbitmq_Password=guest
# Or for RabbitMQ Cloud:
# Rabbitmq_Host=your-rabbitmq-host.cloudamqp.com
# Rabbitmq_Username=your-username
# Rabbitmq_Password=your-password

# Gmail SMTP Configuration
USER=your-email@gmail.com
PASSWORD=your-gmail-app-password
```

---

## 📥 Installing Dependencies

### Step 1: Install Frontend Dependencies
```bash
cd frontend
npm install
```

### Step 2: Install Backend Dependencies

**User Service:**
```bash
cd backend/user
npm install
```

**Chat Service:**
```bash
cd backend/chat
npm install
```

**Mail Service:**
```bash
cd backend/mail
npm install
```

---

## 🏃 Running the Application

### Development Mode

**Terminal 1 - User Service:**
```bash
cd backend/user
npm run dev
```
Service will run on port 5000

**Terminal 2 - Chat Service:**
```bash
cd backend/chat
npm run dev
```
Service will run on port 5002

**Terminal 3 - Mail Service:**
```bash
cd backend/mail
npm run dev
```
Service will run on port 5001

**Terminal 4 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on http://localhost:3000

### Production Mode

For each backend service:
```bash
npm run build
npm start
```

For frontend:
```bash
npm run build
npm start
```

---

## 🔍 Verification Checklist

Before running, ensure:

- [ ] MongoDB is running and accessible
- [ ] Redis is running and accessible
- [ ] RabbitMQ is running and accessible
- [ ] All `.env` files are created with correct values
- [ ] All dependencies are installed
- [ ] Cloudinary credentials are configured
- [ ] Gmail app password is set up
- [ ] Ports 3000, 5000, 5001, 5002 are available

---

## 📁 Project Structure

```
chat code/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # Next.js app router pages
│   │   ├── components/     # React components
│   │   └── context/         # React Context providers
│   └── package.json
│
├── backend/
│   ├── user/                # User authentication service
│   │   ├── src/
│   │   │   ├── config/      # Database, RabbitMQ, Redis config
│   │   │   ├── controllers/ # Route handlers
│   │   │   ├── middleware/  # Auth middleware
│   │   │   ├── model/       # Mongoose models
│   │   │   └── routes/      # Express routes
│   │   └── package.json
│   │
│   ├── chat/                # Chat & messaging service
│   │   ├── src/
│   │   │   ├── config/      # Database, Socket.io, Cloudinary
│   │   │   ├── controllers/ # Route handlers
│   │   │   ├── middlewares/ # Auth, file upload
│   │   │   ├── models/      # Mongoose models
│   │   │   └── routes/      # Express routes
│   │   └── package.json
│   │
│   └── mail/                # Email service
│       ├── src/
│       │   ├── consumer.ts  # RabbitMQ consumer
│       │   └── index.ts
│       └── package.json
│
└── rabbitmq and aws guide_compressed.pdf
```

---

## 🔐 Security Notes

1. **Never commit `.env` files** to version control
2. Use strong, random values for `JWT_SECRET`
3. Use environment-specific credentials
4. Keep your Gmail app password secure
5. Use MongoDB authentication in production
6. Use Redis authentication in production
7. Use RabbitMQ authentication in production

---

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running: `mongosh` or check service status
- Check connection string format
- Ensure network access is allowed (for Atlas)

### Redis Connection Issues
- Verify Redis is running: `redis-cli ping` (should return PONG)
- Check Redis URL format
- For Windows, ensure Redis service is started

### RabbitMQ Connection Issues
- Verify RabbitMQ is running: Check service status
- Access management UI: `http://localhost:15672`
- Check credentials match your setup

### Port Already in Use
- Change PORT in `.env` files
- Or stop the service using that port

### TypeScript Compilation Errors
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then reinstall
- Check TypeScript version compatibility

---

## 📝 API Endpoints

### User Service (Port 5000)
- `POST /api/v1/login` - Login with email
- `POST /api/v1/verify` - Verify OTP
- `GET /api/v1/me` - Get current user
- `GET /api/v1/user/all` - Get all users

### Chat Service (Port 5002)
- `GET /api/v1/chat/all` - Get all chats
- `POST /api/v1/chat` - Create new chat
- `GET /api/v1/message/:userId` - Get messages with user
- `POST /api/v1/message` - Send message
- `POST /api/v1/upload` - Upload file/image

---

## 🎯 Next Steps

1. Complete all installation steps above
2. Set up all environment variables
3. Start all services in order: MongoDB → Redis → RabbitMQ → Backend Services → Frontend
4. Open http://localhost:3000 in your browser
5. Register a new user and start chatting!

---

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Redis Documentation](https://redis.io/docs/)
- [RabbitMQ Documentation](https://www.rabbitmq.com/documentation.html)
- [Socket.io Documentation](https://socket.io/docs/)
- [Cloudinary Documentation](https://cloudinary.com/documentation)

---

**Good luck with your chat application! 🚀**




