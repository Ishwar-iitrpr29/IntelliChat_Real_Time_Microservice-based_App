# Chat Application Setup & Deployment Guide

This guide will walk you through setting up your MERN-stack chat application locally, running all the microservices, and later deploying it to AWS.

> [!NOTE]
> **Virtual Environments:** Since this is a Node.js project (not Python), you don't need to create a "virtual environment". Instead, Node uses a `node_modules` folder in each directory to keep dependencies isolated. Running `npm install` creates this folder automatically.

## 1. Missing `.env` Configurations

I analyzed your `.env` files. Your `backend/user/.env` and `backend/mail/.env` look good, but your **`backend/chat/.env` is missing real values**. 

Please update `backend/chat/.env` to include your MongoDB URI and JWT Secret (you can copy these from your user service), as well as your Cloudinary API keys:

```env
PORT = 5002
MONGO_URI=mongodb+srv://Ishhwarr:Ishwar_123@cluster0.33fxw.mongodb.net/chat_app
JWT_SECRET=admin
USER_SERVICE=http://localhost:5000
Cloud_Name=your_actual_cloudinary_name
Api_Key=your_actual_api_key
Api_Secret=your_actual_api_secret
```

---

## 2. Local Setup & Running the Project

### Step 2.1: Install Dependencies
You need to install the Node packages for the frontend and all three backend microservices. Open your terminal and run these commands:

```bash
# Install frontend dependencies
cd "frontend"
npm install

# Install User Service dependencies
cd "../backend/user"
npm install

# Install Chat Service dependencies
cd "../chat"
npm install

# Install Mail Service dependencies
cd "../mail"
npm install
```

### Step 2.2: Run RabbitMQ locally (via Docker)
Since you are on Windows, the easiest way to run RabbitMQ is using Docker Desktop. If you don't have Docker Desktop, install it first.

Open a terminal and run this exact command to start RabbitMQ with the credentials you set in your `.env` files (`admin`/`admin123`):

```bash
docker run -d --hostname rabbitmq-host --name rabbitmq-container -e RABBITMQ_DEFAULT_USER=admin -e RABBITMQ_DEFAULT_PASS=admin123 -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```
*Note: You can access the RabbitMQ dashboard in your browser at `http://localhost:15672` (Login: `admin` / Password: `admin123`).*

### Step 2.3: Start All Services
You will need to open **4 separate terminal windows** to run the frontend and the three backend microservices simultaneously.

**Terminal 1 (User Service):**
```bash
cd "backend/user"
npm run dev
```

**Terminal 2 (Chat Service):**
```bash
cd "backend/chat"
npm run dev
```

**Terminal 3 (Mail Service):**
```bash
cd "backend/mail"
npm run dev
```

**Terminal 4 (Frontend):**
```bash
cd "frontend"
npm run dev
```

### Step 2.4: View in Browser
Once everything is running, open your browser and go to:
**http://localhost:3000**

---

## 3. AWS Deployment Guidelines

Based on the PDF provided, here is the structured guide to deploying your application to an AWS EC2 Ubuntu instance.

### Step 3.1: Connect to your EC2 Instance
Open your terminal and connect using your `.pem` key:
```bash
ssh -i "your-key.pem" ubuntu@your_public_ip_address
```

### Step 3.2: Update and Install Node.js
Run these commands on your EC2 terminal:
```bash
sudo apt update
sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Step 3.3: Install Docker & Run RabbitMQ on EC2
```bash
# Install Docker
sudo apt-get install docker.io -y
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER

# Log out and log back in for docker permissions to take effect, then run:
docker run -d --hostname rabbitmq-host --name rabbitmq-container -e RABBITMQ_DEFAULT_USER=admin -e RABBITMQ_DEFAULT_PASS=admin123 -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### Step 3.4: Deploy Backend Services
For each backend service (`user`, `chat`, `mail`), you need to clone or copy your code to the EC2 instance, create the `.env` files, and run them using `pm2`.

```bash
# Install PM2 globally
sudo npm install -g pm2

# For each backend folder, create the .env file
vim .env  # Paste your env variables, then press ESC and type :wq to save

# Install dependencies and start with PM2
npm install
pm2 start index.js --name "user-service"  # Adjust "index.js" to your actual entry file
```

### Step 3.5: Deploy Frontend
1. On your local machine, zip the `frontend` folder (or just the build output if preferred).
2. Copy it to your EC2 instance:
   ```bash
   scp -i "your-key.pem" frontend.zip ubuntu@your_public_ip_address:/home/ubuntu
   ```
3. On your EC2 instance, unzip and start it:
   ```bash
   sudo apt install unzip -y
   unzip frontend.zip -d frontend
   cd frontend
   npm install
   npm run build
   pm2 start npm --name "frontend" -- run start
   ```

> [!TIP]
> **Saving PM2 processes:** Run `pm2 save` so that if your EC2 instance restarts, your apps will automatically restart as well.



Awesome! I'm so glad we got it working. It's a fantastic feeling when all the microservices finally talk to each other perfectly!

Since this is a very solid MERN stack microservices project, adding a few advanced features can make it a standout portfolio piece for placements. Here are some of the most impressive features we could add to take it to the next level:

1. Read Receipts (Blue Ticks)
Right now, messages are just sent and received. Implementing a WhatsApp-style status system (Sent, Delivered, Read) using Socket.io would demonstrate a deep understanding of real-time state management.

2. Group Chats & Admin Roles
Currently, it looks like 1-on-1 chatting. We could add Group Chats where:

Users can create groups and add multiple people.
The creator becomes the "Admin" (can add/remove users or delete the group).
Typing indicators handle multiple people typing at once (e.g., "John and 2 others are typing...").
3. Voice & Video Calling (WebRTC)
This is a killer feature for a resume. By integrating WebRTC along with your existing Socket.io signaling server, you could allow users to initiate peer-to-peer audio or video calls directly in the browser!

4. End-to-End Encryption (E2EE)
Privacy is a huge topic. You could use the browser's Web Crypto API to encrypt messages on the sender's device and only decrypt them on the receiver's device. The Chat Service backend would only see scrambled text, making your app highly secure.

5. Message Reactions & Threaded Replies
Allow users to long-press or hover over a message to react with an emoji (👍, ❤️, 😂) or reply specifically to a past message, similar to Discord or Telegram.

6. Push Notifications
Currently, you only know about a message if the app is open. We could integrate Firebase Cloud Messaging (FCM) or the Web Push API so users get a browser notification when they receive a message, even if they are on another tab.

7. "Delete for Everyone" & Editing
Add the ability for users to delete a message they just sent, or edit a typo, which updates the database and broadcasts the edit event to the receiver via WebSockets.

Do any of these catch your eye? If you want to start building one, I can help you plan out the database schema changes and the socket events needed to make it happen!