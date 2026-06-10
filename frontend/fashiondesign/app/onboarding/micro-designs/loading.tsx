// app/onboarding/micro-designs/loading.tsx
"use client";

import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';

export default function MicroDesignsLoading() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center justify-center">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-4xl font-extrabold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-600 animate-pulse"
      >
        Curating Designs Just For You...
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-lg text-gray-400 mb-12 text-center max-w-2xl"
      >
        Based on your macro styles, we're fetching exciting designs.
      </motion.p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl w-full mb-12">
        {Array.from({ length: 12 }).map((_, i) => ( // Show 12 skeleton cards
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: i * 0.03 }}
            className="rounded-lg overflow-hidden bg-gray-800 border-2 border-gray-700 relative pb-[150%]" // Matches aspect ratio
          >
            <Skeleton className="absolute inset-0 w-full h-full bg-gray-700" />
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent">
              <Skeleton className="h-4 w-3/4 rounded bg-gray-600" />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex gap-4"
      >
        <Skeleton className="px-8 py-3 w-32 h-12 rounded-full bg-gray-700 animate-pulse" />
        <Skeleton className="px-8 py-3 w-64 h-12 rounded-full bg-gradient-to-r from-teal-600 to-blue-500 animate-pulse" />
      </motion.div>
    </div>
  );
}