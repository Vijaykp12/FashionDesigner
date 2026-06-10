// stores/usePreferenceStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface PreferenceState {
  selectedMacroStyleIds: Set<number>;
  selectedMicroDesignIds: Set<number>;
  addMacroStyle: (id: number) => void;
  removeMacroStyle: (id: number) => void;
  toggleMacroStyle: (id: number) => void;
  setMacroStyles: (ids: number[]) => void; // For initial load or resetting
  addMicroDesign: (id: number) => void;
  removeMicroDesign: (id: number) => void;
  toggleMicroDesign: (id: number) => void;
  setMicroDesigns: (ids: number[]) => void; // For initial load or resetting
  resetSelections: () => void;
}

export const usePreferenceStore = create<PreferenceState>()(
  persist(
    (set, get) => ({
      selectedMacroStyleIds: new Set(),
      selectedMicroDesignIds: new Set(),

      addMacroStyle: (id) => set((state) => ({
        selectedMacroStyleIds: new Set(state.selectedMacroStyleIds).add(id),
      })),
      removeMacroStyle: (id) => set((state) => {
        const newSet = new Set(state.selectedMacroStyleIds);
        newSet.delete(id);
        return { selectedMacroStyleIds: newSet };
      }),
      toggleMacroStyle: (id) => set((state) => {
        const newSet = new Set(state.selectedMacroStyleIds);
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
        return { selectedMacroStyleIds: newSet };
      }),
      setMacroStyles: (ids) => set(() => ({
        selectedMacroStyleIds: new Set(ids),
      })),

      addMicroDesign: (id) => set((state) => ({
        selectedMicroDesignIds: new Set(state.selectedMicroDesignIds).add(id),
      })),
      removeMicroDesign: (id) => set((state) => {
        const newSet = new Set(state.selectedMicroDesignIds);
        newSet.delete(id);
        return { selectedMicroDesignIds: newSet };
      }),
      toggleMicroDesign: (id) => set((state) => {
        const newSet = new Set(state.selectedMicroDesignIds);
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
        return { selectedMicroDesignIds: newSet };
      }),
      setMicroDesigns: (ids) => set(() => ({
        selectedMicroDesignIds: new Set(ids),
      })),

      resetSelections: () => set(() => ({
        selectedMacroStyleIds: new Set(),
        selectedMicroDesignIds: new Set(),
      })),
    }),
    {
      name: 'user-preferences-storage', // unique name
      storage: createJSONStorage(() => localStorage), // Or sessionStorage for temporary state
      partialize: (state) => ({ // Only persist IDs, not functions
        selectedMacroStyleIds: Array.from(state.selectedMacroStyleIds),
        selectedMicroDesignIds: Array.from(state.selectedMicroDesignIds),
      }),
      onRehydrateStorage: (state) => {
        if (state) {
          state.selectedMacroStyleIds = new Set(state.selectedMacroStyleIds);
          state.selectedMicroDesignIds = new Set(state.selectedMicroDesignIds);
        }
      },
    }
  )
);