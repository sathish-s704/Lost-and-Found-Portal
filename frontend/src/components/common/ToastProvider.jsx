import { Toaster } from "react-hot-toast";

function ToastProvider() {
    return (
        <Toaster
            position="top-right"
            toastOptions={{
                duration: 4000,
                className: "font-sans shadow-lg",
                style: {
                    border: "1px solid #e9e7ff",
                    borderRadius: "16px",
                    background: "#ffffff",
                    color: "#19172c"
                },
                success: {
                    iconTheme: {
                        primary: "#6248e8",
                        secondary: "#ffffff"
                    }
                }
            }}
        />
    );
}

export default ToastProvider;
