import { useAuthStore } from "../store/authStore.js";

function useAuth() {
    const user = useAuthStore((state) => state.user);
    const status = useAuthStore((state) => state.status);
    const setUser = useAuthStore((state) => state.setUser);
    const clearUser = useAuthStore((state) => state.clearUser);
    const setStatus = useAuthStore((state) => state.setStatus);

    return { user, status, setUser, clearUser, setStatus };
}

export default useAuth;
