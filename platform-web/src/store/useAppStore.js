import { create } from 'zustand';

const useAppStore = create((set) => ({
  user: null,
  currentProject: null,
  collapsed: false,

  setUser: (user) => set({ user }),
  setCurrentProject: (project) => set({ currentProject: project }),
  toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
}));

export default useAppStore;
