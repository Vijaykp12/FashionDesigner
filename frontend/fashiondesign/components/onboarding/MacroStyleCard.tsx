// components/onboarding/MacroStyleCard.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils'; // shadcn/ui utility for class merging
import { usePreferenceStore } from '../../stores/usePreferenceStore';
import Image from 'next/image';

interface MacroStyleCardProps {
  id: number;
  name: string;
  iconUrl: string;
}

export function MacroStyleCard({ id, name, iconUrl }: MacroStyleCardProps) {
  const { selectedMacroStyleIds, toggleMacroStyle } = usePreferenceStore();
  const isSelected = selectedMacroStyleIds.has(id);

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => toggleMacroStyle(id)}
      className={cn(
        "relative flex flex-col items-center justify-center p-4 rounded-xl cursor-pointer transition-all duration-200 ease-in-out",
        "bg-gray-800 border-2 border-transparent text-gray-200",
        isSelected && "border-purple-500 shadow-lg"
      )}
      style={{
        boxShadow: isSelected
          ? "0 0 15px rgba(168, 85, 247, 0.7), 0 0 30px rgba(168, 85, 247, 0.4)"
          : "none",
      }}
    >
      <motion.div
        className={cn(
          "relative w-16 h-16 mb-2 rounded-full overflow-hidden flex items-center justify-center",
          "bg-gradient-to-br from-purple-600 to-pink-500", // Default gradient background
          isSelected ? "ring-4 ring-purple-400 ring-offset-2 ring-offset-gray-800" : ""
        )}
        initial={false}
        animate={{
          scale: isSelected ? 1.1 : 1,
          rotate: isSelected ? 5 : 0,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        {/* Using next/image for optimized image loading */}
        <Image
          src={iconUrl}
          alt={name}
          width={48}
          height={48}
          className="filter invert dark:invert-0" // Adjust for icon visibility on gradient
        />
      </motion.div>
      <p className="text-sm font-semibold text-center mt-2">{name}</p>
      {isSelected && (
        <motion.div
          className="absolute top-2 right-2 p-1 bg-purple-500 rounded-full text-white flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </motion.div>
      )}
    </motion.div>
  );
}