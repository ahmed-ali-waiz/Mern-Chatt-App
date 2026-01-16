import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../contexts/SocketContext';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../contexts/ThemeContext';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import UserProfile from '../components/UserProfile';
import { FiMenu, FiX, FiMoon, FiSun, FiLogOut } from 'react-icons/fi';
import api from '../utils/api';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

const Chat = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const { socket } = useSocket();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const { data: chatsData, refetch: refetchChats } = useQuery({
    queryKey: ['chats'],
    queryFn: async () => {
      const res = await api.get('/chats');
      return res.data;
    },
  });

  useEffect(() => {
    if (socket) {
      socket.on('chat:update', () => {
        refetchChats();
      });

      return () => {
        socket.off('chat:update');
      };
    }
  }, [socket, refetchChats]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="flex h-screen bg-light-bg dark:bg-dark-bg overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-80 bg-light-surface dark:bg-dark-surface border-r border-light-surface2 dark:border-dark-surface2 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-light-surface2 dark:border-dark-surface2 flex items-center justify-between">
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary-500 to-accent-500 bg-clip-text text-transparent">
                Chatt App
              </h1>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-light-surface2 dark:hover:bg-dark-surface2 transition-colors"
                >
                  {theme === 'dark' ? <FiSun size={20} /> : <FiMoon size={20} />}
                </button>
                <button
                  onClick={() => setShowProfile(true)}
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-white font-semibold"
                >
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </button>
              </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              <ChatList
                chats={chatsData?.chats || []}
                selectedChat={selectedChat}
                onSelectChat={setSelectedChat}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative">
        {selectedChat ? (
          <ChatWindow
            chat={selectedChat}
            onBack={() => setSelectedChat(null)}
            onToggleSidebar={() => setShowSidebar(!showSidebar)}
            showSidebar={showSidebar}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="text-6xl mb-4">💬</div>
              <h2 className="text-2xl font-semibold text-light-text2 dark:text-dark-text2 mb-2">
                Select a chat to start messaging
              </h2>
              <p className="text-light-text2 dark:text-dark-text2">
                Choose a conversation from the sidebar
              </p>
            </motion.div>
          </div>
        )}
      </div>

      {/* Mobile Menu Button */}
      {!showSidebar && (
        <button
          onClick={() => setShowSidebar(true)}
          className="fixed top-4 left-4 z-50 p-2 bg-primary-500 text-white rounded-lg shadow-lg md:hidden"
        >
          <FiMenu size={24} />
        </button>
      )}

      {/* User Profile Modal */}
      <AnimatePresence>
        {showProfile && (
          <UserProfile
            user={user}
            onClose={() => setShowProfile(false)}
            onLogout={handleLogout}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chat;


