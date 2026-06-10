// app/onboarding/macro-styles/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MacroStyleCard } from '@/components/onboarding/MacroStyleCard';
import { usePreferenceStore } from '@/stores/usePreferenceStore';
import api from '@/lib/api';
import { Button } from '@/components/ui/button'; // shadcn/ui Button
import { Skeleton } from '@/components/ui/skeleton'; // shadcn/ui Skeleton
import { motion } from 'framer-motion';

interface StyleTag {
  id: number;
  name: string;
  icon_url: string;
}

export default function MacroStyleSelectionPage() {
  const router = useRouter();
  const [styles, setStyles] = useState<StyleTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { selectedMacroStyleIds } = usePreferenceStore();

  useEffect(() => {
    async function fetchStyles() {
      try {
        const response = await api.get<StyleTag[]>('/preferences/styles');
        setStyles(response.data);
      } catch (err) {
        console.error("Failed to fetch macro styles:", err);
        setError("Failed to load styles. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchStyles();
  }, []);

  const handleNext = () => {
    if (selectedMacroStyleIds.size > 0) {
      router.push('/onboarding/micro-designs');
    } else {
      alert("Please select at least one macro style.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center justify-center">
        <h1 className="text-4xl font-extrabold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 animate-pulse">
          Curating Your Style...
        </h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-4xl w-full">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl bg-gray-700/50" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-red-400 p-6 flex items-center justify-center">
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-4xl font-extrabold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600"
      >
        What's Your Vibe?
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-lg text-gray-400 mb-12 text-center max-w-2xl"
      >
        Select styles that resonate with you to help us understand your core aesthetic.
      </motion.p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl w-full mb-12">
        {styles.map((style) => (
          <MacroStyleCard
            key={style.id}
            id={style.id}
            name={style.name}
            iconUrl={style.icon_url}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Button
          onClick={handleNext}
          disabled={selectedMacroStyleIds.size === 0}
          className="px-8 py-3 text-lg font-semibold rounded-full bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {selectedMacroStyleIds.size > 0
            ? `Continue (${selectedMacroStyleIds.size} selected)`
            : "Select Styles to Continue"}
        </Button>
      </motion.div>
    </div>
  );
}