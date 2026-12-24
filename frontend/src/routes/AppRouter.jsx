import { Navigate, Route, Routes } from "react-router-dom";
import { FileText, LayoutDashboard, UserRound } from "lucide-react";
import AuthLayout from "../layouts/AuthLayout.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import PublicLayout from "../layouts/PublicLayout.jsx";
import LoginPage from "../pages/auth/LoginPage.jsx";
import RegisterPage from "../pages/auth/RegisterPage.jsx";
import DashboardPage from "../pages/user/DashboardPage.jsx";
import MyReportsPage from "../pages/user/MyReportsPage.jsx";
import ProfilePage from "../pages/user/ProfilePage.jsx";
import ItemsPage from "../pages/public/ItemsPage.jsx";
import ReportItemPage from "../pages/public/ReportItemPage.jsx";
import WelcomePage from "../pages/public/WelcomePage.jsx";

const dashboardNavigation = [
    { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
    { label: "My reports", to: "/my-reports", icon: FileText },
    { label: "My profile", to: "/profile", icon: UserRound }
];

function AppRouter() {
    return (
        <Routes>
            <Route element={<PublicLayout />}>
                <Route index element={<WelcomePage />} />
                <Route path="items" element={<ItemsPage />} />
                <Route path="report-item" element={<ReportItemPage />} />
            </Route>
            <Route element={<AuthLayout />}>
                <Route path="register" element={<RegisterPage />} />
                <Route path="login" element={<LoginPage />} />
            </Route>
            <Route element={<DashboardLayout navigation={dashboardNavigation} />}>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="my-reports" element={<MyReportsPage />} />
                <Route path="profile" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
    );
}

export default AppRouter;
