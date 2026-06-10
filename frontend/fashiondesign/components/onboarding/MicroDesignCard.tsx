// components/onboarding/MicroDesignCard.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { usePreferenceStore } from '@/stores/usePreferenceStore';
import Image from 'next/image';

interface MicroDesignCardProps {
  id: number;
  name: string;
  imageUrl: string;
}

export function MicroDesignCard({ id, name, imageUrl }: MicroDesignCardProps) {
  const { selectedMicroDesignIds, toggleMicroDesign } = usePreferenceStore();
  const isSelected = selectedMicroDesignIds.has(id);

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.03, zIndex: 10 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => toggleMicroDesign(id)}
      className={cn(
        "relative rounded-lg overflow-hidden cursor-pointer group transition-all duration-200 ease-in-out",
        "bg-gray-800 border-2 border-transparent",
        isSelected && "border-purple-500 shadow-xl"
      )}
      style={{
        boxShadow: isSelected
          ? "0 0 10px rgba(168, 85, 247, 0.7), 0 0 20px rgba(168, 85, 247, 0.4)"
          : "none",
      }}
    >
      <div className="relative w-full h-full pb-[150%]"> {/* Aspect ratio for cards (e.g., 2:3) */}
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-110"
          priority // Prioritize loading for initial designs
        />
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-t from-black/70 to-transparent p-4 flex items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300",
            isSelected && "opacity-100 bg-black/50" // Keep overlay visible when selected
          )}
        >
          <p className="text-white text-sm font-medium truncate">{name}</p>
        </div>
      </div>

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