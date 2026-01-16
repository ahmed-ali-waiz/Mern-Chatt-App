# Chatt App - Real-Time Chat Application

A modern, full-featured real-time chat application built with React, Node.js, Socket.IO, and MongoDB. Features include real-time messaging, typing indicators, read receipts, online/offline presence, message reactions, and a beautiful UI with dark/light mode support.

## 🚀 Features

### Core Features
- ✅ Real-time messaging with Socket.IO
- ✅ One-to-one and group chats
- ✅ Online/offline presence
- ✅ Typing indicators
- ✅ Read receipts (sent, delivered, read)
- ✅ Message reactions (emoji)
- ✅ Message edit and delete
- ✅ Reply to messages
- ✅ Unread message count badges
- ✅ Search users and chats
- ✅ User profiles with bio
- ✅ Dark/Light mode toggle
- ✅ Smooth animations with Framer Motion
- ✅ Responsive design (mobile-first)

### UI/UX
- Modern glassmorphism design
- Gradient message bubbles
- Smooth page transitions
- Animated typing indicators
- Status indicators with glow effects
- Accessible color schemes
- Fully responsive layout

### Security
- JWT-based authentication
- Refresh token flow
- HTTP-only cookies
- Password hashing with bcrypt
- Input validation with Zod
- Protected routes
- CORS protection

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **React Query** - Data fetching
- **Zustand** - State management
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client
- **React Router** - Routing
- **Emoji Picker React** - Emoji selection

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **Socket.IO** - Real-time server
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Zod** - Validation
- **Multer** - File uploads (optional)
- **Cloudinary** - Media storage (optional)

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd Chatt-App
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Configure environment variables**

Create `server/.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatt-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

Create `client/.env` file:
```env
VITE_API_URL=http://localhost:5000
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Run the application**
```bash
# Run both frontend and backend
npm run dev

# Or run separately:
npm run server  # Backend on port 5000
npm run client  # Frontend on port 5173
```

## 📁 Project Structure

```
Chatt-App/
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── store/          # Zustand stores
│   │   ├── utils/          # Utility functions
│   │   └── App.jsx         # Main app component
│   ├── public/
│   └── package.json
│
├── server/                 # Backend Node.js app
│   ├── models/            # Mongoose models
│   ├── routes/            # Express routes
│   ├── middleware/        # Express middleware
│   ├── socket/            # Socket.IO handlers
│   ├── utils/             # Utility functions
│   └── index.js           # Server entry point
│
└── package.json           # Root package.json
```

## 🎨 Color Scheme

### Primary Colors
- **Deep Indigo/Electric Blue**: `#6366f1` (primary-500)
- **Emerald/Cyan**: `#10b981` (accent-500)

### Backgrounds
- **Dark Mode**: `#0f172a` (dark-bg)
- **Light Mode**: `#f8fafc` (light-bg)

### Message Bubbles
- **Sent**: Gradient from primary-500 to primary-600
- **Received**: Neutral gray (light-surface2 / dark-surface2)

## 🔌 Socket.IO Events

### Client → Server
- `message:send` - Send a new message
- `typing:start` - User started typing
- `typing:stop` - User stopped typing
- `message:read` - Mark messages as read
- `chat:join` - Join a chat room
- `chat:leave` - Leave a chat room

### Server → Client
- `message:new` - New message received
- `typing:start` - Someone is typing
- `typing:stop` - Someone stopped typing
- `message:read` - Messages marked as read
- `chat:update` - Chat updated
- `user:status` - User status changed

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/search?q=query` - Search users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/profile` - Update profile
- `POST /api/users/:id/block` - Block/unblock user
- `POST /api/users/:id/friend-request` - Send friend request

### Chats
- `GET /api/chats` - Get all chats
- `POST /api/chats` - Create new chat
- `GET /api/chats/:id` - Get chat by ID
- `PUT /api/chats/:id` - Update chat
- `POST /api/chats/:id/read` - Mark chat as read

### Messages
- `GET /api/messages/chat/:chatId` - Get messages
- `POST /api/messages` - Create message
- `PUT /api/messages/:id` - Update message
- `DELETE /api/messages/:id` - Delete message
- `POST /api/messages/:id/reaction` - Add reaction

## 🚢 Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Ensure MongoDB is accessible
3. Update CORS settings for production domain
4. Deploy to platforms like:
   - Heroku
   - Railway
   - Render
   - AWS
   - DigitalOcean

### Frontend Deployment
1. Build the production bundle:
```bash
cd client
npm run build
```

2. Deploy `dist` folder to:
   - Vercel
   - Netlify
   - AWS S3 + CloudFront
   - GitHub Pages

3. Update `VITE_API_URL` in production environment

## 🔒 Security Best Practices

- ✅ Passwords hashed with bcrypt
- ✅ JWT tokens in HTTP-only cookies
- ✅ Refresh token rotation
- ✅ Input validation with Zod
- ✅ CORS protection
- ✅ Rate limiting (recommended)
- ✅ XSS protection
- ✅ SQL injection prevention (MongoDB)

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test
```

## 📝 License

MIT License

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using React, Node.js, and Socket.IO


