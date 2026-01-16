import express from 'express';
import Message from '../models/Message.js';
import Chat from '../models/Chat.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get messages for a chat
router.get('/chat/:chatId', authenticate, async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const chat = await Chat.findById(req.params.chatId);

    if (!chat || !chat.participants.includes(req.user._id)) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    const messages = await Message.find({
      chat: req.params.chatId,
      deleted: false,
      deletedFor: { $ne: req.user._id },
    })
      .populate('sender', 'username avatar')
      .populate('replyTo')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      messages: messages.reverse(),
      hasMore: messages.length === limit,
    });
  } catch (error) {
    next(error);
  }
});

// Create message
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { chatId, content, media, replyTo } = req.body;

    const chat = await Chat.findById(chatId);
    if (!chat || !chat.participants.includes(req.user._id)) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    const message = await Message.create({
      chat: chatId,
      sender: req.user._id,
      content,
      media,
      replyTo,
    });

    await message.populate('sender', 'username avatar');
    await message.populate('replyTo');

    // Update chat last message
    chat.lastMessage = message._id;
    chat.updatedAt = new Date();

    // Increment unread count for other participants
    chat.participants.forEach((participantId) => {
      if (participantId.toString() !== req.user._id.toString()) {
        const currentCount = chat.unreadCount.get(participantId.toString()) || 0;
        chat.unreadCount.set(participantId.toString(), currentCount + 1);
      }
    });

    await chat.save();

    res.status(201).json({ success: true, message });
  } catch (error) {
    next(error);
  }
});

// Update message
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    message.content = req.body.content;
    message.edited = true;
    message.editedAt = new Date();
    await message.save();

    await message.populate('sender', 'username avatar');
    await message.populate('replyTo');

    res.json({ success: true, message });
  } catch (error) {
    next(error);
  }
});

// Delete message
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const { deleteForEveryone } = req.query;
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (deleteForEveryone === 'true') {
      message.deleted = true;
    } else {
      message.deletedFor.push(req.user._id);
    }

    await message.save();
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Add reaction
router.post('/:id/reaction', authenticate, async (req, res, next) => {
  try {
    const { emoji } = req.body;
    const message = await Message.findById(req.params.id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const existingReaction = message.reactions.find(
      (r) => r.user.toString() === req.user._id.toString() && r.emoji === emoji
    );

    if (existingReaction) {
      message.reactions = message.reactions.filter(
        (r) => !(r.user.toString() === req.user._id.toString() && r.emoji === emoji)
      );
    } else {
      message.reactions.push({ user: req.user._id, emoji });
    }

    await message.save();
    await message.populate('sender', 'username avatar');

    res.json({ success: true, message });
  } catch (error) {
    next(error);
  }
});

export default router;


