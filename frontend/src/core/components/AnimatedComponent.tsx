import { motion } from "framer-motion";
import type { AnimatedComponentProps } from "../types/ui";

const fadeInVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

const hoverVariants = {
  rest: { scale: 1 },
  hover: {
    scale: 1.05,
    transition: {
      duration: 0.2,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export const AnimatedComponent: React.FC<AnimatedComponentProps> = ({
  children,
  className = "",
}) => {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      variants={{
        hidden: fadeInVariants.hidden,
        visible: fadeInVariants.visible,
        hover: hoverVariants.hover,
      }}
    >
      {children}
    </motion.div>
  );
};

export const AnimatedCard: React.FC<{ title: string; content: string }> = ({
  title,
  content,
}) => {
  return (
    <AnimatedComponent className="p-6 bg-white rounded-lg shadow-md">
      <motion.h2
        className="text-xl font-bold mb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {title}
      </motion.h2>
      <motion.p
        className="text-gray-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {content}
      </motion.p>
    </AnimatedComponent>
  );
};
