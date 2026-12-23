/**
 * Route graph guardrails (CWV):
 * - Do NOT statically import protected feature pages here — use lazy(() => import("…page")).
 * - Do NOT add top-level `import "xlsx"` / papaparse — keep dynamic import() inside import/*.
 * - Login + layouts stay eager (critical path).
 */
import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "@/features/auth";
import AppLayout from "@/features/shared/layouts/appLayout";
import AuthLayout from "@/features/shared/layouts/authLayout";
import ProtectedRoute from "@/features/shared/routes/protectedRoute";
import PublicRoute from "@/features/shared/routes/publicRoute";
import { RouteFallback } from "@/features/shared/routes/routeLazy";

// Why: Vite emits per-route chunks; login stays in the critical path (web.dev LCP / Vite dynamic import).
const HubsPage = lazy(() => import("@/features/hubs/hubs.page"));
const VehiclesPage = lazy(() => import("@/features/vehicles/vehicles.page"));
const BatteriesPage = lazy(() => import("@/features/batteries/batteries.page"));
const RidersPage = lazy(() => import("@/features/riders/riders.page"));
const ClientsPage = lazy(() => import("@/features/clients/clients.page"));
const RateCardsPage = lazy(() => import("@/features/ratecards/ratecards.page"));
const StaffPage = lazy(() => import("@/features/staff/staff.page"));
const RentalsPage = lazy(() => import("@/features/rentals/rentals.page"));
const ApprovalsPage = lazy(() => import("@/features/approvals/approvals.page"));
const LedgerPage = lazy(() => import("@/features/ledger/ledger.page"));
const ReportsPage = lazy(() => import("@/features/reports/reports.page"));
const DashboardPage = lazy(() => import("@/features/dashboard/dashboard.page"));
const RolesPage = lazy(() => import("@/features/pbac/roles.page"));
const AuditLogsPage = lazy(() => import("@/features/audit-logs/auditLogs.page"));

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <LazyPage>
                <DashboardPage />
              </LazyPage>
            }
          />
          <Route
            path="/hubs"
            element={
              <LazyPage>
                <HubsPage />
              </LazyPage>
            }
          />
          <Route
            path="/vehicles"
            element={
              <LazyPage>
                <VehiclesPage />
              </LazyPage>
            }
          />
          <Route
            path="/batteries"
            element={
              <LazyPage>
                <BatteriesPage />
              </LazyPage>
            }
          />
          <Route
            path="/riders"
            element={
              <LazyPage>
                <RidersPage />
              </LazyPage>
            }
          />
          <Route
            path="/clients"
            element={
              <LazyPage>
                <ClientsPage />
              </LazyPage>
            }
          />
          <Route
            path="/ratecards"
            element={
              <LazyPage>
                <RateCardsPage />
              </LazyPage>
            }
          />
          <Route
            path="/staff"
            element={
              <LazyPage>
                <StaffPage />
              </LazyPage>
            }
          />
          <Route
            path="/rentals"
            element={
              <LazyPage>
                <RentalsPage />
              </LazyPage>
            }
          />
          <Route
            path="/approvals"
            element={
              <LazyPage>
                <ApprovalsPage />
              </LazyPage>
            }
          />
          <Route
            path="/collections"
            element={<Navigate to="/rentals" replace />}
          />
          <Route
            path="/ledger"
            element={
              <LazyPage>
                <LedgerPage />
              </LazyPage>
            }
          />
          <Route
            path="/reports"
            element={
              <LazyPage>
                <ReportsPage />
              </LazyPage>
            }
          />
          <Route
            path="/pay-statements"
            element={<Navigate to="/rentals" replace />}
          />
          <Route
            path="/roles"
            element={
              <LazyPage>
                <RolesPage />
              </LazyPage>
            }
          />
          <Route
            path="/audit-logs"
            element={
              <LazyPage>
                <AuditLogsPage />
              </LazyPage>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
