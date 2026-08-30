# Quick Installation Checklist

Use this checklist to ensure you have everything set up correctly.

## Prerequisites Installation

- [ ] **Node.js** installed (v18+)
  ```bash
  node --version  # Should show v18 or higher
  ```

- [ ] **MongoDB** installed and running
  - Local: Check service status
  - Cloud: Have connection string ready

- [ ] **Redis** installed and running
  ```bash
  redis-cli ping  # Should return PONG
  ```

- [ ] **RabbitMQ** installed and running
  - Access http://localhost:15672 (guest/guest)
  - Or have cloud credentials ready

- [ ] **Cloudinary** account created
  - Have Cloud Name, API Key, API Secret ready

- [ ] **Gmail App Password** generated
  - Enable 2FA on Gmail
  - Generate app password for mail service

---

## Environment Variables Setup

### User Service (`backend/user/.env`)
- [ ] `PORT=5000`
- [ ] `MONGO_URI=...`
- [ ] `REDIS_URL=...`
- [ ] `JWT_SECRET=...`
- [ ] `Rabbitmq_Host=...`
- [ ] `Rabbitmq_Username=...`
- [ ] `Rabbitmq_Password=...`

### Chat Service (`backend/chat/.env`)
- [ ] `PORT=5002`
- [ ] `MONGO_URI=...`
- [ ] `Cloud_Name=...`
- [ ] `Api_Key=...`
- [ ] `Api_Secret=...`
- [ ] `JWT_SECRET=...` (same as user service)

### Mail Service (`backend/mail/.env`)
- [ ] `PORT=5001`
- [ ] `Rabbitmq_Host=...`
- [ ] `Rabbitmq_Username=...`
- [ ] `Rabbitmq_Password=...`
- [ ] `USER=your-email@gmail.com`
- [ ] `PASSWORD=your-gmail-app-password`

---

## Dependencies Installation

- [ ] Frontend dependencies installed
  ```bash
  cd frontend && npm install
  ```

- [ ] User service dependencies installed
  ```bash
  cd backend/user && npm install
  ```

- [ ] Chat service dependencies installed
  ```bash
  cd backend/chat && npm install
  ```

- [ ] Mail service dependencies installed
  ```bash
  cd backend/mail && npm install
  ```

---

## Service Verification

Before starting the application, verify:

- [ ] MongoDB is accessible
- [ ] Redis is accessible
- [ ] RabbitMQ is accessible
- [ ] All ports are free (3000, 5000, 5001, 5002)

---

## Starting Services

Start services in this order:

1. [ ] **MongoDB** (if local)
2. [ ] **Redis** (if local)
3. [ ] **RabbitMQ** (if local)
4. [ ] **User Service** (`cd backend/user && npm run dev`)
5. [ ] **Chat Service** (`cd backend/chat && npm run dev`)
6. [ ] **Mail Service** (`cd backend/mail && npm run dev`)
7. [ ] **Frontend** (`cd frontend && npm run dev`)

---

## Testing

- [ ] Frontend loads at http://localhost:3000
- [ ] Can register/login
- [ ] OTP email is received
- [ ] Can verify OTP
- [ ] Can access chat page
- [ ] Can send/receive messages
- [ ] Real-time updates work

---

## Common Issues

- [ ] Port conflicts resolved
- [ ] Environment variables are correct
- [ ] All services are running
- [ ] Network/firewall allows connections
- [ ] CORS is properly configured

---

**Once all items are checked, your application should be ready to use!**




