
import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
	createBrowserRouter,
	Navigate,
	Outlet,
	RouterProvider,
} from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { HabitProvider } from "@/contexts/HabitContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import FullPageLoader from "@/components/FullPageLoader";
import RouteProgress from "@/components/RouteProgress";

const LoginPage = lazy(() => import("./pages/Login"));
const SignupPage = lazy(() => import("./pages/Signup"));
const IndexPage = lazy(() => import("./pages/Index"));
const HabitDetailPage = lazy(() => import("./pages/HabitDetail"));
const SettingsPage = lazy(() => import("./pages/Settings"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const NotFoundPage = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function PageFallback() {
	return <FullPageLoader label="Loading page..." />;
}

function AppLayout() {
	return (
		<>
			<RouteProgress />
			<Outlet />
		</>
	);
}

function wrapWithSuspense(node: React.ReactNode) {
	return <Suspense fallback={<PageFallback />}>{node}</Suspense>;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
	const { user, loading } = useAuth();
	if (loading) return <FullPageLoader label="Checking session..." />;
	if (!user) return <Navigate to="/login" replace />;
	return <>{children}</>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
	const { user, loading } = useAuth();
	if (loading) return <FullPageLoader label="Checking session..." />;
	if (user) return <Navigate to="/" replace />;
	return <>{children}</>;
}

const routes = [
	{
		element: <AppLayout />,
		children: [
			{
				path: "/login",
				element: wrapWithSuspense(<AuthRoute><LoginPage /></AuthRoute>),
			},
			{
				path: "/signup",
				element: wrapWithSuspense(<AuthRoute><SignupPage /></AuthRoute>),
			},
			{
				path: "/",
				element: wrapWithSuspense(<ProtectedRoute><IndexPage /></ProtectedRoute>),
			},
			{
				path: "/habit/:id",
				element: wrapWithSuspense(<ProtectedRoute><HabitDetailPage /></ProtectedRoute>),
			},
			{
				path: "/settings",
				element: wrapWithSuspense(<ProtectedRoute><SettingsPage /></ProtectedRoute>),
			},
			{
				path: "/profile",
				element: wrapWithSuspense(<ProtectedRoute><ProfilePage /></ProtectedRoute>),
			},
			{
				path: "*",
				element: wrapWithSuspense(<NotFoundPage />),
			},
		],
	},
];

const router = createBrowserRouter(routes, {
	future: {
		v7_relativeSplatPath: true,
		v7_startTransition: true,
	},
});

function warmupRouteChunks() {
	const preload = () => {
		void import("./pages/Index");
		void import("./pages/HabitDetail");
		void import("./pages/Profile");
		void import("./pages/Settings");
	};

	window.setTimeout(preload, 350);
}

warmupRouteChunks();

createRoot(document.getElementById("root")!).render(
	<QueryClientProvider client={queryClient}>
		<ThemeProvider>
			<AuthProvider>
				<HabitProvider>
					<TooltipProvider>
						<Toaster />
						<Sonner />
						<RouterProvider router={router} fallbackElement={<PageFallback />} />
					</TooltipProvider>
				</HabitProvider>
			</AuthProvider>
		</ThemeProvider>
	</QueryClientProvider>
);
