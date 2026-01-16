import { motion } from 'framer-motion';

const TypingIndicator = ({ users }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 text-light-text2 dark:text-dark-text2 text-sm"
    >
      <div className="flex gap-1 bg-light-surface2 dark:bg-dark-surface2 rounded-full px-4 py-2">
        {users.map((u) => (
          <span key={u.userId}>{u.username}</span>
        ))}{' '}
        {users.length === 1 ? 'is' : 'are'} typing
        <div className="flex gap-1 ml-2">
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
            className="block w-2 h-2 bg-primary-500 rounded-full"
          />
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
            className="block w-2 h-2 bg-primary-500 rounded-full"
          />
          <motion.span
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
            className="block w-2 h-2 bg-primary-500 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;


