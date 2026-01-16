# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- MongoDB running (local or cloud)

## Setup Steps

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Configure Environment

**Backend** (`server/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatt-app
JWT_SECRET=change-this-to-a-random-secret-key
JWT_REFRESH_SECRET=change-this-to-another-random-secret-key
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

**Frontend** (`client/.env`):
```env
VITE_API_URL=http://localhost:5000
```

### 3. Start MongoDB
```bash
# If using local MongoDB
mongod
```

### 4. Run the Application
```bash
# Start both frontend and backend
npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### 5. Create Your First Account
1. Navigate to http://localhost:5173
2. Click "Sign up"
3. Create an account
4. Start chatting!

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check `MONGODB_URI` in `server/.env`
- For cloud MongoDB (MongoDB Atlas), use the connection string provided

### Port Already in Use
- Change `PORT` in `server/.env` for backend
- Change port in `client/vite.config.js` for frontend

### CORS Errors
- Ensure `CLIENT_URL` in `server/.env` matches your frontend URL

## Next Steps
- Read the full [README.md](./README.md) for detailed documentation
- Customize colors in `client/tailwind.config.js`
- Add Cloudinary for media uploads (optional)
- Deploy to production (see README.md)


