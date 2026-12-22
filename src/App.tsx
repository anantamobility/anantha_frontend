import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider } from "@/features/shared/context/authContext";
import { ErrorBoundary } from "@/features/shared/layouts/errorBoundary";
import AppRoutes from "@/features/shared/routes/appRoutes";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      // Why: match shared/entities; avoid refetch-on-remount thrash (TanStack Query important defaults).
      staleTime: 60_000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
          <ToastContainer position="top-right" autoClose={3200} theme="colored" />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
