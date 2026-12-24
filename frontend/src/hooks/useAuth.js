import { useAuthStore } from "../store/authStore.js";

function useAuth() {
    return useAuthStore((state) => ({
        user: state.user,
        status: state.status,
        setUser: state.setUser,
        clearUser: state.clearUser,
        setStatus: state.setStatus
    }));
}

export default useAuth;
