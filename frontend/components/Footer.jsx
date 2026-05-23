'use client';
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      className="bg-white/90 backdrop-blur-md shadow-lg mt-auto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center">
          <p className="text-gray-600">
            © 2025 Recipe Book App. Made with ❤️ and lots of delicious recipes.
          </p>
        </div>
      </div>
    </motion.footer>
  );
}