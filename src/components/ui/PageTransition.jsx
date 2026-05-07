import { motion } from 'framer-motion';

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

const pageTransition = {
  duration: 0.25,
  ease: [0.25, 0.46, 0.45, 0.94], // ease-out
};

const exitTransition = {
  duration: 0.2,
  ease: 'easeIn',
};

/**
 * Wrapper for page-level route transitions.
 */
export default function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={pageTransition}
      className={`h-full ${className}`}
    >
      {children}
    </motion.div>
  );
}
