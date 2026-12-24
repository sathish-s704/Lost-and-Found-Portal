import { create } from "zustand";

export const useAuthStore = create((set) => ({
    user: null,
    status: "unknown",
    setUser: (user) => set({
        user,
        status: user ? "authenticated" : "unauthenticated"
    }),
    clearUser: () => set({
        user: null,
        status: "unauthenticated"
    }),
    setStatus: (status) => set({ status })
}));
