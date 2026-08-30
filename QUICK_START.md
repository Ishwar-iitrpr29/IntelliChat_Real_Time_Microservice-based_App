# Quick Start Guide

## 🚀 Fast Setup (TL;DR)

### 1. Install Prerequisites
```bash
# Install Node.js (v18+)
# Install MongoDB, Redis, RabbitMQ (or use cloud services)
```

### 2. Set Up Environment Variables

Create `.env` files in each backend service:

**`backend/user/.env`**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_secret_key_here
Rabbitmq_Host=localhost
Rabbitmq_Username=guest
Rabbitmq_Password=guest
```

**`backend/chat/.env`**
```env
PORT=5002
MONGO_URI=mongodb://localhost:27017
Cloud_Name=your_cloud_name
Api_Key=your_api_key
Api_Secret=your_api_secret
JWT_SECRET=your_secret_key_here
```

**`backend/mail/.env`**
```env
PORT=5001
Rabbitmq_Host=localhost
Rabbitmq_Username=guest
Rabbitmq_Password=guest
USER=your-email@gmail.com
PASSWORD=your-gmail-app-password
```

### 3. Install Dependencies
```bash
# Frontend
cd frontend && npm install

# Backend services
cd backend/user && npm install
cd backend/chat && npm install
cd backend/mail && npm install
```

### 4. Start Services

**Terminal 1 - User Service:**
```bash
cd backend/user
npm run dev
```

**Terminal 2 - Chat Service:**
```bash
cd backend/chat
npm run dev
```

**Terminal 3 - Mail Service:**
```bash
cd backend/mail
npm run dev
```

**Terminal 4 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Open Application
Visit: **http://localhost:3000**

---

## 📋 What You Need

1. **Node.js** v18+
2. **MongoDB** (local or Atlas)
3. **Redis** (local or cloud)
4. **RabbitMQ** (local or cloud)
5. **Cloudinary** account
6. **Gmail** with app password

---

## 🔗 Service Ports

- Frontend: `3000`
- User Service: `5000`
- Chat Service: `5002`
- Mail Service: `5001`
- MongoDB: `27017`
- Redis: `6379`
- RabbitMQ: `5672` (AMQP), `15672` (Management UI)

---

## ⚠️ Important Notes

1. **JWT_SECRET** must be the same in user and chat services
2. **MONGO_URI** should be the same for user and chat services
3. **RabbitMQ** credentials must match across user and mail services
4. All services must be running for the app to work properly
5. Start services in order: MongoDB → Redis → RabbitMQ → Backend → Frontend

---

For detailed information, see **PROJECT_ANALYSIS.md**



