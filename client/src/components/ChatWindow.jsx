import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../contexts/SocketContext';
import { useAuthStore } from '../store/authStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import { useNotifications } from '../hooks/useNotifications';
import { FiArrowLeft, FiMoreVertical, FiUsers } from 'react-icons/fi';
import { format } from 'date-fns';

const ChatWindow = ({ chat, onBack, onToggleSidebar, showSidebar }) => {
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const { socket } = useSocket();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const { showNotification } = useNotifications();

  const { data: messagesData, refetch: refetchMessages } = useQuery({
    queryKey: ['messages', chat._id],
    queryFn: async () => {
      const res = await api.get(`/messages/chat/${chat._id}`);
      return res.data;
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messagesData]);

  useEffect(() => {
    if (socket && chat) {
      socket.emit('chat:join', { chatId: chat._id });

      socket.on('message:new', ({ message }) => {
        if (message.chat === chat._id) {
          queryClient.setQueryData(['messages', chat._id], (old) => ({
            ...old,
            messages: [...(old?.messages || []), message],
          }));
          scrollToBottom();
          
          // Show notification if message is not from current user
          if (message.sender._id !== user?._id) {
            showNotification(`New message from ${message.sender.username}`, {
              body: message.content || 'Media',
            });
          }
        }
      });

      socket.on('typing:start', ({ userId, username }) => {
        if (userId !== user?._id) {
          setTypingUsers((prev) => {
            if (!prev.find((u) => u.userId === userId)) {
              return [...prev, { userId, username }];
            }
            return prev;
          });
        }
      });

      socket.on('typing:stop', ({ userId }) => {
        setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
      });

      socket.on('message:read', () => {
        refetchMessages();
      });

      return () => {
        socket.emit('chat:leave', { chatId: chat._id });
        socket.off('message:new');
        socket.off('typing:start');
        socket.off('typing:stop');
        socket.off('message:read');
      };
    }
  }, [socket, chat, user, queryClient, refetchMessages]);

  const getChatName = () => {
    if (chat.isGroup) return chat.groupName;
    const otherUser = chat.participants.find((p) => p._id !== user?._id);
    return otherUser?.username || 'Unknown';
  };

  const getChatAvatar = () => {
    if (chat.isGroup) return chat.groupAvatar;
    const otherUser = chat.participants.find((p) => p._id !== user?._id);
    return otherUser?.avatar;
  };

  const markAsRead = async () => {
    try {
      await api.post(`/chats/${chat._id}/read`);
      if (socket) {
        socket.emit('message:read', { chatId: chat._id });
      }
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  useEffect(() => {
    markAsRead();
  }, [chat._id]);

  return (
    <div className="flex flex-col h-full bg-light-bg dark:bg-dark-bg">
      {/* Header */}
      <div className="bg-light-surface dark:bg-dark-surface border-b border-light-surface2 dark:border-dark-surface2 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="md:hidden p-2 hover:bg-light-surface2 dark:hover:bg-dark-surface2 rounded-lg"
          >
            <FiArrowLeft size={20} />
          </button>
          {getChatAvatar() ? (
            <img
              src={getChatAvatar()}
              alt={getChatName()}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold">
              {getChatName()[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="font-semibold text-light-text dark:text-dark-text">
              {getChatName()}
            </h2>
            {!chat.isGroup && (
              <p className="text-xs text-light-text2 dark:text-dark-text2">
                {chat.participants.find((p) => p._id !== user?._id)?.status === 'online'
                  ? 'Online'
                  : 'Offline'}
              </p>
            )}
            {chat.isGroup && (
              <p className="text-xs text-light-text2 dark:text-dark-text2">
                {chat.participants.length} members
              </p>
            )}
          </div>
        </div>
        <button className="p-2 hover:bg-light-surface2 dark:hover:bg-dark-surface2 rounded-lg">
          <FiMoreVertical size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-hide p-4 space-y-4">
        <AnimatePresence>
          {messagesData?.messages?.map((message, index) => (
            <MessageBubble
              key={message._id}
              message={message}
              isOwn={message.sender._id === user?._id}
            />
          ))}
        </AnimatePresence>
        {typingUsers.length > 0 && <TypingIndicator users={typingUsers} />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <MessageInput chatId={chat._id} />
    </div>
  );
};

export default ChatWindow;

