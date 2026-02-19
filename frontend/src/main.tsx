
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import {
	createBrowserRouter,
	Navigate,
	RouterProvider,
} from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import HabitDetail from "./pages/HabitDetail";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { HabitProvider } from "@/contexts/HabitContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
	const { user, loading } = useAuth();
	if (loading) return <div className="min-h-screen bg-background" />;
	if (!user) return <Navigate to="/login" replace />;
	return <>{children}</>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
	const { user, loading } = useAuth();
	if (loading) return <div className="min-h-screen bg-background" />;
	if (user) return <Navigate to="/" replace />;
	return <>{children}</>;
}

const routes = [
	{
		path: "/login",
		element: <AuthRoute><Login /></AuthRoute>,
	},
	{
		path: "/signup",
		element: <AuthRoute><Signup /></AuthRoute>,
	},
	{
		path: "/",
		element: <ProtectedRoute><Index /></ProtectedRoute>,
	},
	{
		path: "/habit/:id",
		element: <ProtectedRoute><HabitDetail /></ProtectedRoute>,
	},
	{
		path: "/settings",
		element: <ProtectedRoute><Settings /></ProtectedRoute>,
	},
	{
		path: "/profile",
		element: <ProtectedRoute><Profile /></ProtectedRoute>,
	},
	{
		path: "*",
		element: <NotFound />,
	},
];

const router = createBrowserRouter(routes, {
	future: {
		v7_relativeSplatPath: true,
	},
});

createRoot(document.getElementById("root")!).render(
	<QueryClientProvider client={new QueryClient()}>
		<ThemeProvider>
			<AuthProvider>
				<HabitProvider>
					<TooltipProvider>
						<Toaster />
						<Sonner />
						<RouterProvider router={router} />
					</TooltipProvider>
				</HabitProvider>
			</AuthProvider>
		</ThemeProvider>
	</QueryClientProvider>
);
