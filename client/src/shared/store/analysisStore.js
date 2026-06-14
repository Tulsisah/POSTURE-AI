import { create } from "zustand";

export const useAnalysisStore = create((set) => ({
  currentReport: null,
  isAnalyzing: false,
  error: null,

  setReport: (report) => set({ currentReport: report, error: null }),
  setAnalyzing: (status) => set({ isAnalyzing: status }),
  setError: (errorMsg) => set({ error: errorMsg, isAnalyzing: false }),
  clearAnalysis: () =>
    set({ currentReport: null, error: null, isAnalyzing: false }),
}));
