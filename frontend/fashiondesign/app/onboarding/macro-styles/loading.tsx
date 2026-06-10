// app/onboarding/macro-styles/loading.tsx
"use client";

import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

export default function MacroStylesLoading() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center justify-center">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-4xl font-extrabold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 animate-pulse"
      >
        Loading Your Style Choices...
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-lg text-gray-400 mb-12 text-center max-w-2xl"
      >
        Fetching the latest macro styles for you.
      </motion.p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl w-full mb-12">
        {Array.from({ length: 8 }).map((_, i) => ( // Show 8 skeleton cards
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="flex flex-col items-center justify-center p-4 rounded-xl bg-gray-800 border-2 border-gray-700"
          >
            <Skeleton className="w-16 h-16 rounded-full mb-2 bg-gray-700" />
            <Skeleton className="h-4 w-3/4 rounded bg-gray-700" />
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Skeleton className="px-8 py-3 w-64 h-12 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 animate-pulse" />
      </motion.div>
    </div>
  );
}