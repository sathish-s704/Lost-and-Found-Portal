import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import ToastProvider from "./components/common/ToastProvider.jsx";
import { queryClient } from "./services/queryClient.js";
import "./index.css";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <App />
                <ToastProvider />
            </BrowserRouter>
        </QueryClientProvider>
    </StrictMode>
);
