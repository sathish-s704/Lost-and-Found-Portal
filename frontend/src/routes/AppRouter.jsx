import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout.jsx";
import WelcomePage from "../pages/public/WelcomePage.jsx";

function AppRouter() {
    return (
        <Routes>
            <Route element={<PublicLayout />}>
                <Route index element={<WelcomePage />} />
                <Route path="*" element={<Navigate replace to="/" />} />
            </Route>
        </Routes>
    );
}

export default AppRouter;
