import { motion } from 'framer-motion';
import { format, formatDistanceToNow } from 'date-fns';
import { FiCheck, FiCheckCircle, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import EmojiPicker from 'emoji-picker-react';

const MessageBubble = ({ message, isOwn }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const queryClient = useQueryClient();

  const { mutate: deleteMessage } = useMutation({
    mutationFn: async ({ deleteForEveryone }) => {
      await api.delete(`/messages/${message._id}?deleteForEveryone=${deleteForEveryone}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['messages']);
    },
  });

  const { mutate: addReaction } = useMutation({
    mutationFn: async (emoji) => {
      await api.post(`/messages/${message._id}/reaction`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['messages']);
    },
  });

  const getStatusIcon = () => {
    if (!isOwn) return null;
    if (message.status === 'read') {
      return <FiCheckCircle className="text-blue-500" size={16} />;
    } else if (message.status === 'delivered') {
      return <FiCheckCircle className="text-gray-400" size={16} />;
    }
    return <FiCheck className="text-gray-400" size={16} />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group`}
    >
      <div className={`flex items-end gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
        {!isOwn && (
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-semibold mb-1">
            {message.sender.username[0]?.toUpperCase()}
          </div>
        )}

        <div className="relative">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className={`relative rounded-2xl px-4 py-2 ${
              isOwn
                ? 'message-sent rounded-br-sm'
                : 'message-received rounded-bl-sm'
            }`}
            onContextMenu={(e) => {
              e.preventDefault();
              setShowMenu(!showMenu);
            }}
          >
            {message.replyTo && (
              <div className="mb-2 pl-3 border-l-2 border-white/30 text-sm opacity-80">
                <div className="font-semibold">
                  {message.replyTo.sender.username}
                </div>
                <div className="truncate">
                  {message.replyTo.content || 'Media'}
                </div>
              </div>
            )}

            {message.media ? (
              <div>
                {message.media.type === 'image' ? (
                  <img
                    src={message.media.url}
                    alt="Media"
                    className="max-w-full rounded-lg mb-2"
                  />
                ) : (
                  <div className="flex items-center gap-2 p-2 bg-white/10 rounded-lg">
                    <span>📎</span>
                    <span>{message.media.filename}</span>
                  </div>
                )}
              </div>
            ) : null}

            <p className="text-sm whitespace-pre-wrap break-words">
              {message.content}
            </p>

            {message.edited && (
              <span className="text-xs opacity-70 ml-2">(edited)</span>
            )}

            <div className="flex items-center gap-1 mt-1 justify-end">
              <span className="text-xs opacity-70">
                {format(new Date(message.createdAt), 'HH:mm')}
              </span>
              {getStatusIcon()}
            </div>

            {message.reactions && message.reactions.length > 0 && (
              <div className="absolute -bottom-4 left-0 flex gap-1 bg-light-surface dark:bg-dark-surface rounded-full px-2 py-1 border border-light-surface2 dark:border-dark-surface2">
                {message.reactions.map((reaction, idx) => (
                  <span key={idx} className="text-xs">
                    {reaction.emoji}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Message Menu */}
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute top-full mt-2 right-0 bg-light-surface dark:bg-dark-surface border border-light-surface2 dark:border-dark-surface2 rounded-lg shadow-lg z-10 min-w-[150px]"
            >
              <button
                onClick={() => {
                  setShowReactions(true);
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-light-surface2 dark:hover:bg-dark-surface2 flex items-center gap-2"
              >
                <span>😀</span> Add Reaction
              </button>
              {isOwn && (
                <>
                  <button
                    onClick={() => {
                      // Handle edit
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-light-surface2 dark:hover:bg-dark-surface2 flex items-center gap-2"
                  >
                    <FiEdit2 size={16} /> Edit
                  </button>
                  <button
                    onClick={() => {
                      deleteMessage({ deleteForEveryone: false });
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-light-surface2 dark:hover:bg-dark-surface2 flex items-center gap-2"
                  >
                    <FiTrash2 size={16} /> Delete for me
                  </button>
                  <button
                    onClick={() => {
                      deleteMessage({ deleteForEveryone: true });
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-light-surface2 dark:hover:bg-dark-surface2 flex items-center gap-2"
                  >
                    <FiTrash2 size={16} /> Delete for everyone
                  </button>
                </>
              )}
            </motion.div>
          )}

          {/* Emoji Picker */}
          {showReactions && (
            <div className="absolute bottom-full mb-2 right-0 z-20">
              <EmojiPicker
                onEmojiClick={(emojiData) => {
                  addReaction(emojiData.emoji);
                  setShowReactions(false);
                }}
                previewConfig={{ showPreview: false }}
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MessageBubble;

