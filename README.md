# EbonyMarket — Full-Stack E-Commerce Platform

Africa's premier online marketplace. Built with React + Node.js + MongoDB.

## Project Structure

```
ebonymarket/
├── frontend/          # React 18 + Tailwind CSS
├── backend/           # Node.js + Express + MongoDB
└── shared/            # Shared types/constants
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install
```bash
git clone https://github.com/yourname/ebonymarket.git
cd ebonymarket

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Environment Variables

**backend/.env**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ebonymarket
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NODE_ENV=development
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Database
```bash
cd backend
npm run seed
```

### 4. Run Development Servers
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:5000/api

## Features
- 🛒 Full shopping cart with quantity management
- ❤️ Wishlist system
- 🔐 JWT Authentication (register/login)
- 📦 Order management & tracking
- 🔍 Real-time product search & filters
- 💳 M-Pesa, Card, Cash on Delivery payment options
- 📱 Fully responsive design
- 🔥 Flash sales with countdown timer
- ⚡ Express delivery products
- 👤 User dashboard
- 🛡️ Admin panel (product/order management)
