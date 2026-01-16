import express from 'express';
import { z } from 'zod';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all users (for search)
router.get('/search', authenticate, async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, users: [] });
    }

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user._id } },
        { blockedUsers: { $ne: req.user._id } },
        {
          $or: [
            { username: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
          ],
        },
      ],
    })
      .select('username email avatar status lastSeen bio')
      .limit(20);

    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
});

// Get user by ID
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshToken');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

// Update profile
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const updateSchema = z.object({
      username: z.string().min(3).max(20).optional(),
      bio: z.string().max(150).optional(),
      avatar: z.string().url().optional(),
    });

    const validated = updateSchema.parse(req.body);
    const user = await User.findById(req.user._id);

    if (validated.username && validated.username !== user.username) {
      const existing = await User.findOne({ username: validated.username });
      if (existing) {
        return res.status(400).json({ message: 'Username already taken' });
      }
    }

    Object.assign(user, validated);
    await user.save();

    res.json({ success: true, user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Validation error',
        errors: error.errors,
      });
    }
    next(error);
  }
});

// Block/Unblock user
router.post('/:id/block', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const targetId = req.params.id;

    if (user.blockedUsers.includes(targetId)) {
      user.blockedUsers = user.blockedUsers.filter((id) => id.toString() !== targetId);
    } else {
      user.blockedUsers.push(targetId);
    }

    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

// Send friend request
router.post('/:id/friend-request', authenticate, async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const existingRequest = targetUser.friendRequests.find(
      (req) => req.from.toString() === req.user._id.toString() && req.status === 'pending'
    );

    if (existingRequest) {
      return res.status(400).json({ message: 'Friend request already sent' });
    }

    targetUser.friendRequests.push({
      from: req.user._id,
      status: 'pending',
    });

    await targetUser.save();
    res.json({ success: true, message: 'Friend request sent' });
  } catch (error) {
    next(error);
  }
});

// Accept/Reject friend request
router.post('/friend-request/:requestId', authenticate, async (req, res, next) => {
  try {
    const { action } = req.body; // 'accept' or 'reject'
    const user = await User.findById(req.user._id);

    const request = user.friendRequests.id(req.params.requestId);
    if (!request || request.status !== 'pending') {
      return res.status(404).json({ message: 'Friend request not found' });
    }

    if (action === 'accept') {
      request.status = 'accepted';
      if (!user.friends.includes(request.from)) {
        user.friends.push(request.from);
      }

      const sender = await User.findById(request.from);
      if (sender && !sender.friends.includes(user._id)) {
        sender.friends.push(user._id);
        await sender.save();
      }
    } else {
      request.status = 'rejected';
    }

    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

export default router;


