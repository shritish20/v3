import { create } from 'zustand';
import type { Greeks, SystemStatus, RegimeMandate } from '../types';

interface TerminalStore {
  // WebSocket state
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
  
  // Real-time data
  greeks: Greeks;
  setGreeks: (greeks: Greeks) => void;
  
  systemStatus: SystemStatus | null;
  setSystemStatus: (status: SystemStatus) => void;
  
  regimeMandate: RegimeMandate | null;
  setRegimeMandate: (mandate: RegimeMandate) => void;
  
  // UI state
  activeTab: 'analytics' | 'monitor' | 'journal' | 'system';
  setActiveTab: (tab: 'analytics' | 'monitor' | 'journal' | 'system') => void;
  
  // Notifications
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    timestamp: string;
  }>;
  addNotification: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
  removeNotification: (id: string) => void;
}

export const useTerminalStore = create<TerminalStore>((set) => ({
  // WebSocket state
  isConnected: false,
  setConnected: (connected) => set({ isConnected: connected }),
  
  // Real-time data
  greeks: {
    delta: 0,
    theta: 0,
    gamma: 0,
    vega: 0,
    theta_vega_ratio: 0,
    timestamp: new Date().toISOString(),
  },
  setGreeks: (greeks) => set({ greeks }),
  
  systemStatus: null,
  setSystemStatus: (status) => set({ systemStatus: status }),
  
  regimeMandate: null,
  setRegimeMandate: (mandate) => set({ regimeMandate: mandate }),
  
  // UI state
  activeTab: 'analytics',
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  // Notifications
  notifications: [],
  addNotification: (type, message) =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        {
          id: Math.random().toString(36).substring(7),
          type,
          message,
          timestamp: new Date().toISOString(),
        },
      ],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
