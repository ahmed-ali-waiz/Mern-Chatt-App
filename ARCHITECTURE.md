# Architecture Overview

## System Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   React Client  │◄───────►│  Express Server │◄───────►│    MongoDB      │
│   (Port 5173)   │  HTTP   │   (Port 5000)   │  ODM    │   Database      │
└─────────────────┘         └─────────────────┘         └─────────────────┘
         │                           │
         │                           │
         └───────────► Socket.IO ◄───┘
                    (WebSocket)
```

## Frontend Architecture

### Component Structure
```
src/
├── components/
│   ├── ChatList.jsx          # Sidebar chat list
│   ├── ChatWindow.jsx        # Main chat interface
│   ├── MessageBubble.jsx     # Individual message
│   ├── MessageInput.jsx       # Message input with emoji/file
│   ├── TypingIndicator.jsx    # Animated typing indicator
│   ├── UserProfile.jsx         # User profile modal
│   └── ProtectedRoute.jsx     # Auth guard
├── pages/
│   ├── Login.jsx             # Login page
│   ├── Register.jsx          # Registration page
│   └── Chat.jsx              # Main chat page
├── contexts/
│   ├── ThemeContext.jsx       # Dark/light mode
│   └── SocketContext.jsx      # Socket.IO connection
├── store/
│   └── authStore.js          # Zustand auth state
├── hooks/
│   └── useNotifications.js   # Browser notifications
└── utils/
    └── api.js                # Axios instance with interceptors
```

### State Management
- **Zustand**: Authentication state (persisted)
- **React Query**: Server state (chats, messages, users)
- **Local State**: UI state (modals, selected chat, etc.)

### Real-time Communication
- **Socket.IO Client**: WebSocket connection
- **Events**: message:send, typing:start, typing:stop, etc.

## Backend Architecture

### Server Structure
```
server/
├── models/
│   ├── User.js              # User schema
│   ├── Chat.js              # Chat schema
│   └── Message.js           # Message schema
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── users.js             # User management
│   ├── chats.js             # Chat management
│   ├── messages.js          # Message CRUD
│   └── upload.js            # File uploads
├── middleware/
│   ├── auth.js              # JWT authentication
│   └── errorHandler.js      # Error handling
├── socket/
│   └── socketHandler.js     # Socket.IO event handlers
└── utils/
    └── generateTokens.js    # JWT token generation
```

### Database Schema

#### User
```javascript
{
  username: String (unique, required)
  email: String (unique, required)
  password: String (hashed)
  avatar: String
  bio: String
  status: Enum ['online', 'offline', 'away']
  lastSeen: Date
  refreshToken: String
  blockedUsers: [ObjectId]
  friends: [ObjectId]
  friendRequests: [{
    from: ObjectId,
    status: Enum ['pending', 'accepted', 'rejected'],
    createdAt: Date
  }]
}
```

#### Chat
```javascript
{
  participants: [ObjectId] (ref: User)
  isGroup: Boolean
  groupName: String
  groupAvatar: String
  groupAdmin: ObjectId (ref: User)
  lastMessage: ObjectId (ref: Message)
  unreadCount: Map<userId, count>
}
```

#### Message
```javascript
{
  chat: ObjectId (ref: Chat)
  sender: ObjectId (ref: User)
  content: String
  media: {
    url: String,
    type: Enum ['image', 'file', 'audio'],
    filename: String,
    size: Number
  }
  replyTo: ObjectId (ref: Message)
  reactions: [{
    user: ObjectId (ref: User),
    emoji: String
  }]
  status: Enum ['sent', 'delivered', 'read']
  readBy: [{
    user: ObjectId (ref: User),
    readAt: Date
  }]
  edited: Boolean
  editedAt: Date
  deleted: Boolean
  deletedFor: [ObjectId]
}
```

## Authentication Flow

```
1. User registers/logs in
   ↓
2. Server validates credentials
   ↓
3. Server generates JWT tokens (access + refresh)
   ↓
4. Tokens stored in HTTP-only cookies
   ↓
5. Client stores user data in Zustand
   ↓
6. All API requests include token in header
   ↓
7. Token expires → Refresh token used
   ↓
8. Refresh fails → Redirect to login
```

## Real-time Event Flow

### Message Sending
```
Client                    Server                    Database
  │                         │                          │
  │── message:send ────────►│                          │
  │                         │── Create Message ───────►│
  │                         │◄── Message Created ──────│
  │                         │                          │
  │                         │── Update Chat ──────────►│
  │                         │                          │
  │◄── message:new ─────────│                          │
  │                         │── Broadcast ────────────►│
  │                         │    (to all participants) │
```

### Typing Indicator
```
User A                    Server                    User B
  │                         │                          │
  │── typing:start ────────►│                          │
  │                         │── typing:start ──────────►│
  │                         │                          │
  │                         │                          │ (shows typing)
  │                         │                          │
  │── typing:stop ─────────►│                          │
  │                         │── typing:stop ──────────►│
  │                         │                          │ (hides typing)
```

## Security Measures

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Tokens**: Short-lived access tokens (15min)
3. **Refresh Tokens**: Long-lived (7 days), HTTP-only cookies
4. **Input Validation**: Zod schemas on all inputs
5. **CORS**: Configured for specific origins
6. **Rate Limiting**: Express rate limiter (recommended)
7. **XSS Protection**: React's built-in escaping
8. **SQL Injection**: Not applicable (MongoDB)

## Performance Optimizations

1. **React Query**: Caching and automatic refetching
2. **Lazy Loading**: Code splitting with React.lazy
3. **Image Optimization**: Cloudinary (optional)
4. **Database Indexing**: On frequently queried fields
5. **Socket Rooms**: Only emit to relevant users
6. **Pagination**: Messages loaded in batches

## Deployment Considerations

### Environment Variables
- Separate `.env` files for dev/prod
- Never commit secrets to git
- Use environment-specific configs

### Database
- Use MongoDB Atlas for production
- Enable connection pooling
- Set up backups

### Scaling
- Horizontal scaling with load balancer
- Redis for Socket.IO adapter (multi-server)
- CDN for static assets
- Database read replicas

## Future Enhancements

- [ ] Redis for presence/typing state
- [ ] Web Push Notifications
- [ ] Voice notes recording
- [ ] Video calling (WebRTC)
- [ ] End-to-end encryption
- [ ] AI-powered smart replies
- [ ] Message search with full-text
- [ ] Group chat management UI
- [ ] Message pinning
- [ ] Custom themes


