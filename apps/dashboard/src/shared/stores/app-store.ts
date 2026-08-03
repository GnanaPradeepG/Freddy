import { create } from 'zustand';

interface AppStore {
  ready: boolean;
  setReady: (ready: boolean) => void;
}

/** Minimal app shell store — extended in future milestones. */
export const useAppStore = create<AppStore>((set) => ({
  ready: true,
  setReady: (ready) => set({ ready }),
}));
