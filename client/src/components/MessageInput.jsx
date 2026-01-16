import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSocket } from '../contexts/SocketContext';
import { useAuthStore } from '../store/authStore';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import api from '../utils/api';
import { FiSend, FiSmile, FiPaperclip, FiX } from 'react-icons/fi';
import EmojiPicker from 'emoji-picker-react';

const MessageInput = ({ chatId }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [media, setMedia] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const { socket } = useSocket();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { mutate: uploadFile, isPending: isUploading } = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });
      return res.data;
    },
    onSuccess: (data) => {
      setMedia(data.media);
      setUploadProgress(0);
    },
    onError: () => {
      setUploadProgress(0);
    },
  });

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleTyping = () => {
    if (!isTyping && socket) {
      socket.emit('typing:start', { chatId });
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (socket) {
        socket.emit('typing:stop', { chatId });
        setIsTyping(false);
      }
    }, 3000);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!message.trim() && !media) || !socket) return;

    const messageContent = message.trim();
    setMessage('');
    setShowEmojiPicker(false);
    const mediaToSend = media;
    setMedia(null);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      socket.emit('typing:stop', { chatId });
      setIsTyping(false);
    }

    try {
      socket.emit('message:send', {
        chatId,
        content: messageContent || undefined,
        media: mediaToSend || undefined,
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      uploadFile(file);
    }
  };

  const handleEmojiClick = (emojiData) => {
    setMessage((prev) => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  return (
    <div className="bg-light-surface dark:bg-dark-surface border-t border-light-surface2 dark:border-dark-surface2 p-4">
      {media && (
        <div className="mb-2 p-2 bg-light-surface2 dark:bg-dark-surface2 rounded-lg flex items-center gap-2">
          {media.type === 'image' ? (
            <img src={media.url} alt="Preview" className="w-16 h-16 object-cover rounded" />
          ) : (
            <div className="w-16 h-16 bg-primary-500/20 rounded flex items-center justify-center">
              📎
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm font-medium">{media.filename}</p>
            {isUploading && (
              <div className="w-full bg-light-surface dark:bg-dark-surface rounded-full h-1.5 mt-1">
                <div
                  className="bg-primary-500 h-1.5 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMedia(null)}
            className="p-1 hover:bg-light-surface dark:hover:bg-dark-surface rounded"
          >
            <FiX size={16} />
          </button>
        </div>
      )}

      <form onSubmit={handleSend} className="flex items-end gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            placeholder="Type a message..."
            className="w-full px-4 py-3 bg-light-surface2 dark:bg-dark-surface2 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-light-text dark:text-dark-text placeholder-light-text2 dark:placeholder-dark-text2"
          />

          {showEmojiPicker && (
            <div className="absolute bottom-full mb-2 right-0 z-20">
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                previewConfig={{ showPreview: false }}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="p-3 bg-light-surface2 dark:bg-dark-surface2 rounded-full hover:bg-light-surface dark:hover:bg-dark-surface transition-colors"
        >
          <FiSmile size={20} />
        </button>

        <div className="relative">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*,audio/*,.pdf,.doc,.docx"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-light-surface2 dark:bg-dark-surface2 rounded-full hover:bg-light-surface dark:hover:bg-dark-surface transition-colors"
          >
            <FiPaperclip size={20} />
          </button>
        </div>

        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={(!message.trim() && !media) || isUploading}
          className="p-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
          ) : (
            <FiSend size={20} />
          )}
        </motion.button>
      </form>
    </div>
  );
};

export default MessageInput;

