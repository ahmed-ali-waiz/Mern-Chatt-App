import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { FiSearch, FiMessageSquare, FiUsers } from 'react-icons/fi';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import { useSocket } from '../contexts/SocketContext';
import { useAuthStore } from '../store/authStore';

const ChatList = ({ chats, selectedChat, onSelectChat }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { socket } = useSocket();
  const { user } = useAuthStore();
  const [showNewChat, setShowNewChat] = useState(false);

  const { data: searchResults } = useQuery({
    queryKey: ['users', 'search', searchQuery],
    queryFn: async () => {
      if (!searchQuery || searchQuery.length < 2) return { users: [] };
      const res = await api.get(`/users/search?q=${searchQuery}`);
      return res.data;
    },
    enabled: showNewChat && searchQuery.length >= 2,
  });

  const filteredChats = chats.filter((chat) => {
    if (chat.isGroup) {
      return chat.groupName.toLowerCase().includes(searchQuery.toLowerCase());
    } else {
      const otherUser = chat.participants.find((p) => p._id !== user?._id);
      return otherUser?.username.toLowerCase().includes(searchQuery.toLowerCase());
    }
  });

  const getChatName = (chat) => {
    if (chat.isGroup) return chat.groupName;
    const otherUser = chat.participants.find((p) => p._id !== user?._id);
    return otherUser?.username || 'Unknown';
  };

  const getChatAvatar = (chat) => {
    if (chat.isGroup) return chat.groupAvatar;
    const otherUser = chat.participants.find((p) => p._id !== user?._id);
    return otherUser?.avatar;
  };

  const getLastMessage = (chat) => {
    if (!chat.lastMessage) return 'No messages yet';
    if (chat.lastMessage.media) return '📎 Media';
    return chat.lastMessage.content || 'No messages yet';
  };

  const handleCreateChat = async (userId) => {
    try {
      const res = await api.post('/chats', { participantId: userId });
      onSelectChat(res.data.chat);
      setShowNewChat(false);
      setSearchQuery('');
    } catch (error) {
      console.error('Error creating chat:', error);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Search Bar */}
      <div className="p-4 border-b border-light-surface2 dark:border-dark-surface2">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-text2 dark:text-dark-text2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setShowNewChat(true)}
            placeholder="Search chats..."
            className="w-full pl-10 pr-4 py-2 bg-light-surface2 dark:bg-dark-surface2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-light-text dark:text-dark-text"
          />
        </div>

        {/* Search Results */}
        {showNewChat && searchQuery && searchResults?.users && (
          <div className="absolute z-10 w-full mt-2 bg-light-surface dark:bg-dark-surface border border-light-surface2 dark:border-dark-surface2 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {searchResults.users.length === 0 ? (
              <div className="p-4 text-center text-light-text2 dark:text-dark-text2">
                No users found
              </div>
            ) : (
              searchResults.users.map((searchUser) => (
                <motion.div
                  key={searchUser._id}
                  whileHover={{ backgroundColor: 'rgba(99, 102, 241, 0.1)' }}
                  onClick={() => handleCreateChat(searchUser._id)}
                  className="p-3 flex items-center gap-3 cursor-pointer hover:bg-primary-500/10"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold">
                    {searchUser.username[0].toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold text-light-text dark:text-dark-text">
                      {searchUser.username}
                    </div>
                    <div className="text-sm text-light-text2 dark:text-dark-text2">
                      {searchUser.email}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Chat Items */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {filteredChats.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-2">💬</div>
            <p className="text-light-text2 dark:text-dark-text2">No chats found</p>
          </div>
        ) : (
          filteredChats.map((chat, index) => (
            <motion.div
              key={chat._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => {
                onSelectChat(chat);
                setShowNewChat(false);
                setSearchQuery('');
              }}
              className={`p-4 border-b border-light-surface2 dark:border-dark-surface2 cursor-pointer transition-colors ${
                selectedChat?._id === chat._id
                  ? 'bg-primary-500/10 border-l-4 border-l-primary-500'
                  : 'hover:bg-light-surface2 dark:hover:bg-dark-surface2'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  {getChatAvatar(chat) ? (
                    <img
                      src={getChatAvatar(chat)}
                      alt={getChatName(chat)}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold">
                      {getChatName(chat)[0]?.toUpperCase()}
                    </div>
                  )}
                  {!chat.isGroup && (
                    <div
                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-light-surface dark:border-dark-surface ${
                        chat.participants.find((p) => p._id !== user?._id)?.status === 'online'
                          ? 'bg-accent-500'
                          : 'bg-gray-400'
                      }`}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-light-text dark:text-dark-text truncate">
                      {getChatName(chat)}
                    </h3>
                    {chat.lastMessage && (
                  <span className="text-xs text-light-text2 dark:text-dark-text2">
                    {formatDistanceToNow(new Date(chat.lastMessage.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                )}
                  </div>
                  <div className="flex items-center gap-2">
                    {chat.isGroup ? (
                      <FiUsers className="text-light-text2 dark:text-dark-text2" size={14} />
                    ) : (
                      <FiMessageSquare className="text-light-text2 dark:text-dark-text2" size={14} />
                    )}
                    <p className="text-sm text-light-text2 dark:text-dark-text2 truncate">
                      {getLastMessage(chat)}
                    </p>
                    {chat.unreadCount?.get?.(user?._id) > 0 && (
                      <span className="ml-auto bg-primary-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {chat.unreadCount.get(user._id)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatList;


