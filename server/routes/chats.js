import express from 'express';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all chats for current user
router.get('/', authenticate, async (req, res, next) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
    })
      .populate('participants', 'username email avatar status lastSeen')
      .populate('lastMessage')
      .populate('groupAdmin', 'username avatar')
      .sort({ updatedAt: -1 });

    res.json({ success: true, chats });
  } catch (error) {
    next(error);
  }
});

// Get or create chat
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { participantId, isGroup, groupName } = req.body;

    if (isGroup) {
      const chat = await Chat.create({
        participants: [req.user._id, ...participantId],
        isGroup: true,
        groupName,
        groupAdmin: req.user._id,
      });

      await chat.populate('participants', 'username email avatar status');
      res.status(201).json({ success: true, chat });
    } else {
      // One-to-one chat
      let chat = await Chat.findOne({
        isGroup: false,
        participants: { $all: [req.user._id, participantId] },
      })
        .populate('participants', 'username email avatar status lastSeen');

      if (!chat) {
        chat = await Chat.create({
          participants: [req.user._id, participantId],
          isGroup: false,
        });
        await chat.populate('participants', 'username email avatar status lastSeen');
      }

      res.json({ success: true, chat });
    }
  } catch (error) {
    next(error);
  }
});

// Get chat by ID
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      participants: req.user._id,
    })
      .populate('participants', 'username email avatar status lastSeen')
      .populate('lastMessage')
      .populate('groupAdmin', 'username avatar');

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    res.json({ success: true, chat });
  } catch (error) {
    next(error);
  }
});

// Update chat (group name, avatar, etc.)
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      participants: req.user._id,
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (chat.isGroup && chat.groupAdmin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can update group' });
    }

    const { groupName, groupAvatar } = req.body;
    if (groupName) chat.groupName = groupName;
    if (groupAvatar) chat.groupAvatar = groupAvatar;

    await chat.save();
    await chat.populate('participants', 'username email avatar status');

    res.json({ success: true, chat });
  } catch (error) {
    next(error);
  }
});

// Mark messages as read
router.post('/:id/read', authenticate, async (req, res, next) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat || !chat.participants.includes(req.user._id)) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Update unread count
    chat.unreadCount.set(req.user._id.toString(), 0);
    await chat.save();

    // Update message read status
    await Message.updateMany(
      {
        chat: chat._id,
        sender: { $ne: req.user._id },
        'readBy.user': { $ne: req.user._id },
      },
      {
        $push: {
          readBy: {
            user: req.user._id,
            readAt: new Date(),
          },
        },
        $set: { status: 'read' },
      }
    );

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;


