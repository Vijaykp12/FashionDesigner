// app/onboarding/micro-designs/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MicroDesignCard } from '@/components/onboarding/MicroDesignCard';
import { usePreferenceStore } from '@/stores/usePreferenceStore';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useFirebaseAuth'; // Assuming a custom hook for Firebase user

interface DesignItem {
  id: number;
  name: string;
  image_url: string;
  description: string;
}

export default function MicroDesignSelectionPage() {
  const router = useRouter();
  const { selectedMacroStyleIds, selectedMicroDesignIds, resetSelections } = usePreferenceStore();
  const [designs, setDesigns] = useState<DesignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth(); // Get authenticated user, e.g., Firebase user object

  useEffect(() => {
    if (selectedMacroStyleIds.size === 0) {
      router.replace('/onboarding/macro-styles'); // Redirect if no macro styles selected
      return;
    }

    async function fetchDesigns() {
      try {
        const response = await api.post<DesignItem[]>('/preferences/designs/query', {
          style_ids: Array.from(selectedMacroStyleIds),
        });
        setDesigns(response.data);
      } catch (err) {
        console.error("Failed to fetch micro designs:", err);
        setError("Failed to load designs. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchDesigns();
  }, [selectedMacroStyleIds, router]);

  const handleSubmit = async () => {
    if (selectedMicroDesignIds.size === 0) {
      alert("Please select at least one micro design.");
      return;
    }

    if (!user /* || !user.uid */) { // Check if user is authenticated
        alert("Authentication required to submit preferences.");
        router.push('/login'); // Or appropriate auth page
        return;
    }

    try {
      const payload = {
        macro_style_ids: Array.from(selectedMacroStyleIds),
        micro_design_ids: Array.from(selectedMicroDesignIds),
        // userId: user.uid, // This would typically be passed via JWT in Authorization header
      };
      await api.post('/preferences/submit', payload);
      alert('Preferences submitted successfully!');
      resetSelections(); // Clear store after successful submission
      router.push('/onboarding/complete');
    } catch (err) {
      console.error("Failed to submit preferences:", err);
      setError("Failed to save your preferences. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center justify-center">
        <h1 className="text-4xl font-extrabold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-600 animate-pulse">
          Curating Designs Just For You...
        </h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl w-full">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-[300px] w-full rounded-lg bg-gray-700/50" />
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
        className="text-4xl font-extrabold mb-8 text-center text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-600"
      >
        Refine Your Taste
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="text-lg text-gray-400 mb-12 text-center max-w-2xl"
      >
        Dive deeper into the designs. Select specific pieces that truly catch your eye.
      </motion.p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl w-full mb-12">
        {designs.map((design) => (
          <MicroDesignCard
            key={design.id}
            id={design.id}
            name={design.name}
            imageUrl={design.image_url}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex gap-4"
      >
        <Button
          onClick={() => router.push('/onboarding/macro-styles')}
          variant="outline"
          className="px-8 py-3 text-lg font-semibold rounded-full border-gray-600 text-gray-300 hover:bg-gray-800 hover:text-white transition-all duration-300"
        >
          Back
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={selectedMicroDesignIds.size === 0}
          className="px-8 py-3 text-lg font-semibold rounded-full bg-gradient-to-r from-teal-600 to-blue-500 hover:from-teal-700 hover:to-blue-600 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {selectedMicroDesignIds.size > 0
            ? `Finalize Preferences (${selectedMicroDesignIds.size} selected)`
            : "Select Designs to Finalize"}
        </Button>
      </motion.div>
    </div>
  );
}