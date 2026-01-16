import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';

const activeUsers = new Map(); // userId -> socketId

export const socketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.cookie?.split('accessToken=')[1]?.split(';')[0];

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error?.message || error);
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    activeUsers.set(userId, socket.id);

    // Update user status
    await User.findByIdAndUpdate(userId, {
      status: 'online',
      lastSeen: new Date(),
    });

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Join all chat rooms user is part of
    const chats = await Chat.find({ participants: userId });
    chats.forEach((chat) => {
      socket.join(`chat:${chat._id}`);
    });

    // Emit online status to all participants in user's chats
    const userChats = await Chat.find({ participants: userId });
    userChats.forEach((chat) => {
      chat.participants.forEach((participantId) => {
        if (participantId.toString() !== userId) {
          io.to(`user:${participantId}`).emit('user:status', {
            userId,
            status: 'online',
          });
        }
      });
    });

    // Handle typing indicator
    socket.on('typing:start', async ({ chatId }) => {
      const chat = await Chat.findById(chatId);
      if (chat && chat.participants.includes(userId)) {
        socket.to(`chat:${chatId}`).emit('typing:start', {
          chatId,
          userId,
          username: socket.user.username,
        });
      }
    });

    socket.on('typing:stop', async ({ chatId }) => {
      const chat = await Chat.findById(chatId);
      if (chat && chat.participants.includes(userId)) {
        socket.to(`chat:${chatId}`).emit('typing:stop', {
          chatId,
          userId,
        });
      }
    });

    // Handle new message
    socket.on('message:send', async (data) => {
      try {
        const { chatId, content, media, replyTo } = data;

        const chat = await Chat.findById(chatId);
        if (!chat || !chat.participants.includes(userId)) {
          return socket.emit('error', { message: 'Chat not found' });
        }

        const message = await Message.create({
          chat: chatId,
          sender: userId,
          content,
          media,
          replyTo,
        });

        await message.populate('sender', 'username avatar');
        await message.populate('replyTo');

        // Update chat
        chat.lastMessage = message._id;
        chat.updatedAt = new Date();

        // Update unread counts
        chat.participants.forEach((participantId) => {
          if (participantId.toString() !== userId) {
            const currentCount = chat.unreadCount.get(participantId.toString()) || 0;
            chat.unreadCount.set(participantId.toString(), currentCount + 1);
          }
        });

        await chat.save();

        // Emit to all participants in the chat
        io.to(`chat:${chatId}`).emit('message:new', { message });

        // Emit chat update to participants
        const updatedChat = await Chat.findById(chatId)
          .populate('participants', 'username email avatar status lastSeen')
          .populate('lastMessage');

        chat.participants.forEach((participantId) => {
          io.to(`user:${participantId}`).emit('chat:update', { chat: updatedChat });
        });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    // Handle message read
    socket.on('message:read', async ({ chatId }) => {
      try {
        const chat = await Chat.findById(chatId);
        if (!chat || !chat.participants.includes(userId)) {
          return;
        }

        // Update unread count
        chat.unreadCount.set(userId, 0);
        await chat.save();

        // Update message read status
        await Message.updateMany(
          {
            chat: chatId,
            sender: { $ne: userId },
            'readBy.user': { $ne: userId },
          },
          {
            $push: {
              readBy: {
                user: userId,
                readAt: new Date(),
              },
            },
            $set: { status: 'read' },
          }
        );

        // Notify sender
        socket.to(`chat:${chatId}`).emit('message:read', {
          chatId,
          userId,
        });
      } catch (error) {
        console.error('Error marking messages as read:', error);
      }
    });

    // Handle join chat room
    socket.on('chat:join', async ({ chatId }) => {
      const chat = await Chat.findById(chatId);
      if (chat && chat.participants.includes(userId)) {
        socket.join(`chat:${chatId}`);
      }
    });

    // Handle leave chat room
    socket.on('chat:leave', ({ chatId }) => {
      socket.leave(`chat:${chatId}`);
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      activeUsers.delete(userId);

      await User.findByIdAndUpdate(userId, {
        status: 'offline',
        lastSeen: new Date(),
      });

      // Notify all participants in user's chats
      const userChatsOnDisconnect = await Chat.find({ participants: userId });
      userChatsOnDisconnect.forEach((chat) => {
        chat.participants.forEach((participantId) => {
          if (participantId.toString() !== userId) {
            io.to(`user:${participantId}`).emit('user:status', {
              userId,
              status: 'offline',
              lastSeen: new Date(),
            });
          }
        });
      });
    });
  });
};


