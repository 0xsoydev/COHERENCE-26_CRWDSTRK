import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AlertsState {
  // Timestamp of when the user last opened/dismissed the bell
  lastSeenAt: number;
  // Set of match IDs the user has explicitly dismissed
  dismissedIds: string[];
  markAllSeen: () => void;
  dismissAlert: (id: string) => void;
}

export const useAlertsStore = create<AlertsState>()(
  persist(
    (set) => ({
      lastSeenAt: 0,
      dismissedIds: [],
      markAllSeen: () => set({ lastSeenAt: Date.now() }),
      dismissAlert: (id: string) =>
        set((state) => ({
          dismissedIds: [...state.dismissedIds, id],
        })),
    }),
    {
      name: "trialiq-alerts",
    }
  )
);
