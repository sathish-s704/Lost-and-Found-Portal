import { useQuery } from "@tanstack/react-query";
import api from "../services/api.js";

export const currentUserQueryKey = ["auth", "current-user"];
export const myItemsQueryKey = ["items", "my-items"];

async function fetchCurrentUser() {
    const { data } = await api.get("/auth/me", { withCredentials: true });

    if (!data?.success || !data.user) {
        throw new Error(data?.message || "Your profile could not be loaded.");
    }

    return data.user;
}

async function fetchMyItems() {
    const { data } = await api.get("/items/my-items", { withCredentials: true });

    if (!data?.success || !Array.isArray(data.items)) {
        throw new Error(data?.message || "Your reports could not be loaded.");
    }

    return data.items;
}

export function useCurrentUser() {
    return useQuery({
        queryKey: currentUserQueryKey,
        queryFn: fetchCurrentUser,
        retry: false,
        staleTime: 60_000
    });
}

export function useMyItems() {
    return useQuery({
        queryKey: myItemsQueryKey,
        queryFn: fetchMyItems,
        retry: false,
        staleTime: 30_000
    });
}
