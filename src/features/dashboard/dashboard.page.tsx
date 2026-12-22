import { Link } from "react-router-dom";
import {
  LoadingSkeleton,
  PageHeader,
} from "@/features/shared/components/common";
import { getErrorMessage } from "@/features/shared/api/client";
import { formatMoney } from "@/features/shared/utils/money";
import { DashboardSection } from "./components/DashboardSection";
import { KpiStatCard } from "./components/KpiStatCard";
import { StatusBreakdownCard } from "./components/StatusBreakdownCard";
import { useDashboardQuery } from "./hooks/useDashboardQuery";

const QUICK_LINKS = [
  { label: "Vehicles", path: "/vehicles", hint: "Fleet registry" },
  { label: "Riders", path: "/riders", hint: "Rider roster" },
  { label: "Rentals", path: "/rentals", hint: "Active agreements" },
  { label: "Reports", path: "/reports", hint: "Tabular exports" },
] as const;

export default function DashboardPage() {
  const { snapshot, rentals, isLoading, isError, error } = useDashboardQuery();

  const vehicles = snapshot?.vehicles;
  const riders = snapshot?.riders;
  const collections = snapshot?.collections;
  const activeRentals =
    rentals != null ? rentals.b2b.total + rentals.b2c.total : null;
  const snapshotReady =
    vehicles != null && riders != null && collections != null;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Live fleet, rider, and B2C collection posture."
      />

      {isLoading ? (
        <LoadingSkeleton rows={5} />
      ) : isError || !snapshotReady || rentals == null || activeRentals == null ? (
        <div className="rounded-lg border border-destructive/30 bg-card p-5 text-sm text-destructive">
          {getErrorMessage(error, "Failed to load dashboard")}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiStatCard
              label="Vehicles"
              value={vehicles.total}
              hint="Active fleet units"
              accent="primary"
              style={{ animationDelay: "40ms" }}
            />
            <KpiStatCard
              label="Riders"
              value={riders.total}
              hint="Active rider accounts"
              accent="accent"
              style={{ animationDelay: "100ms" }}
            />
            <KpiStatCard
              label="Collections received"
              value={formatMoney(collections.received)}
              hint="B2C rent collected"
              accent="lime"
              style={{ animationDelay: "160ms" }}
            />
            <KpiStatCard
              label="Active rentals"
              value={activeRentals}
              hint="B2B + B2C currently active"
              accent="primary"
              style={{ animationDelay: "220ms" }}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <DashboardSection
              title="Vehicle status"
              description="Active vehicles by operational status."
              style={{ animationDelay: "240ms" }}
            >
              <StatusBreakdownCard
                total={vehicles.total}
                segments={[
                  {
                    key: "idle",
                    label: "Idle",
                    count: vehicles.idle,
                    colorClass: "bg-muted-foreground/50",
                  },
                  {
                    key: "active",
                    label: "Deployed",
                    count: vehicles.active,
                    colorClass: "bg-primary",
                  },
                  {
                    key: "service",
                    label: "In service",
                    count: vehicles.service,
                    colorClass: "bg-accent",
                  },
                  {
                    key: "damaged",
                    label: "Damaged",
                    count: vehicles.damaged,
                    colorClass: "bg-destructive",
                  },
                ]}
              />
            </DashboardSection>

            <DashboardSection
              title="Rider deployment"
              description="Active riders with or without an active assignment."
              style={{ animationDelay: "300ms" }}
            >
              <StatusBreakdownCard
                total={riders.total}
                segments={[
                  {
                    key: "active",
                    label: "Deployed",
                    count: riders.active,
                    colorClass: "bg-primary",
                  },
                  {
                    key: "idle",
                    label: "Idle",
                    count: riders.idle,
                    colorClass: "bg-muted-foreground/50",
                  },
                ]}
              />
            </DashboardSection>
          </div>

          <DashboardSection
            title="B2C collections"
            description="Generated rent dues only. Received + pending + overdue equals total."
            style={{ animationDelay: "340ms" }}
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-md border border-border bg-muted/30 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Total
                </p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">
                  {formatMoney(collections.total)}
                </p>
              </div>
              <div className="rounded-md border border-border bg-muted/30 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Received
                </p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">
                  {formatMoney(collections.received)}
                </p>
              </div>
              <div className="rounded-md border border-border bg-muted/30 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Pending
                </p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">
                  {formatMoney(collections.pendingRiders)}
                </p>
              </div>
              <div className="rounded-md border border-border bg-muted/30 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Overdue
                </p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">
                  {formatMoney(collections.overdueRiders)}
                </p>
              </div>
            </div>
          </DashboardSection>

          <DashboardSection
            title="Active rentals"
            description="Live agreements split by B2B / B2C management modes."
            style={{ animationDelay: "380ms" }}
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-border bg-muted/30 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">B2B</p>
                  <p className="text-2xl font-semibold tabular-nums">
                    {rentals.b2b.total}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    AML managed · {rentals.b2b.amlManaged}
                  </span>
                  <span className="rounded-md bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                    Client managed · {rentals.b2b.clientManaged}
                  </span>
                </div>
              </div>

              <div className="rounded-md border border-border bg-muted/30 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">B2C</p>
                  <p className="text-2xl font-semibold tabular-nums">
                    {rentals.b2c.total}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                    AML rider · {rentals.b2c.amlRider}
                  </span>
                  <span className="rounded-md bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                    Individual · {rentals.b2c.individualRider}
                  </span>
                </div>
              </div>
            </div>
          </DashboardSection>

          <DashboardSection
            title="Quick links"
            description="Jump into the modules behind these numbers."
            style={{ animationDelay: "420ms" }}
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="rounded-md border border-border bg-card px-4 py-3 transition-ui hover:border-primary/40 hover:bg-muted/50"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {link.label}
                  </p>
                  <p className="mt-0.5 text-helper">{link.hint}</p>
                </Link>
              ))}
            </div>
          </DashboardSection>
        </div>
      )}
    </div>
  );
}
