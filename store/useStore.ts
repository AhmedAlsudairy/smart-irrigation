import { create } from 'zustand'
import type { ChatMessage, PlantHealthReport, WateringPrediction } from '@/lib/types'

interface UIState {
  chatOpen: boolean
  chatMessages: ChatMessage[]
  aiLoading: boolean
  selectedTab: 'dashboard' | 'analytics'
  timeRange: '1h' | '6h' | '24h' | '7d' | '30d'

  // AI generated data
  plantHealth: PlantHealthReport | null
  wateringPrediction: WateringPrediction | null

  // Actions
  toggleChat: () => void
  setChatOpen: (v: boolean) => void
  addMessage: (msg: ChatMessage) => void
  setAiLoading: (v: boolean) => void
  setPlantHealth: (report: PlantHealthReport | null) => void
  setWateringPrediction: (pred: WateringPrediction | null) => void
  setTimeRange: (range: UIState['timeRange']) => void
  setSelectedTab: (tab: UIState['selectedTab']) => void
}

export const useStore = create<UIState>((set) => ({
  chatOpen: false,
  chatMessages: [
    {
      id: 'welcome',
      role: 'assistant',
      content: '👋 Hi! I\'m your AI irrigation assistant. Ask me about your plants, soil moisture, watering schedules, or anything about your irrigation system!',
      timestamp: new Date(),
    },
  ],
  aiLoading: false,
  selectedTab: 'dashboard',
  timeRange: '24h',
  plantHealth: null,
  wateringPrediction: null,

  toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),
  setChatOpen: (v) => set({ chatOpen: v }),
  addMessage: (msg) => set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
  setAiLoading: (v) => set({ aiLoading: v }),
  setPlantHealth: (report) => set({ plantHealth: report }),
  setWateringPrediction: (pred) => set({ wateringPrediction: pred }),
  setTimeRange: (range) => set({ timeRange: range }),
  setSelectedTab: (tab) => set({ selectedTab: tab }),
}))
