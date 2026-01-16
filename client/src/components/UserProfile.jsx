import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiLogOut, FiEdit2 } from 'react-icons/fi';
import { useAuthStore } from '../store/authStore';
import { useMutation } from '@tanstack/react-query';
import api from '../utils/api';

const UserProfile = ({ user, onClose, onLogout }) => {
  const { updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || '');

  const { mutate: updateProfile } = useMutation({
    mutationFn: async (data) => {
      const res = await api.put('/users/profile', data);
      return res.data;
    },
    onSuccess: (data) => {
      updateUser(data.user);
      setIsEditing(false);
    },
  });

  const handleSave = () => {
    updateProfile({ bio });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-light-surface dark:bg-dark-surface rounded-2xl p-6 max-w-md w-full"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Profile</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-light-surface2 dark:hover:bg-dark-surface2 rounded-lg"
            >
              <FiX size={20} />
            </button>
          </div>

          <div className="text-center mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <h3 className="text-xl font-semibold mb-2">{user?.username}</h3>
            <p className="text-light-text2 dark:text-dark-text2">{user?.email}</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Bio</label>
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-4 py-2 bg-light-surface2 dark:bg-dark-surface2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-light-text dark:text-dark-text"
                  rows={3}
                  maxLength={150}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setBio(user?.bio || '');
                    }}
                    className="px-4 py-2 bg-light-surface2 dark:bg-dark-surface2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-light-text2 dark:text-dark-text2">
                  {user?.bio || 'No bio yet'}
                </p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 hover:bg-light-surface2 dark:hover:bg-dark-surface2 rounded-lg"
                >
                  <FiEdit2 size={16} />
                </button>
              </div>
            )}
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors"
          >
            <FiLogOut />
            Logout
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default UserProfile;

