import { Outlet } from "react-router-dom";
import { BrandLogo } from "@/features/shared/components/common";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="relative hidden w-[42%] shrink-0 flex-col justify-between bg-sidebar px-10 py-12 text-sidebar-foreground lg:flex">
        <div>
          <BrandLogo variant="full" className="w-52 brightness-110" />
          <p className="mt-4 text-sm text-white/65">Ops Desk</p>
        </div>
        <div className="max-w-sm space-y-3">
          <h1 className="text-page-title text-white">
            Vehicle rental operations
          </h1>
          <p className="text-sm leading-relaxed text-white/70">
            Sign in to manage hubs, fleets, rentals, collections, and pay —
            purpose-built for Ananta Mobility teams.
          </p>
        </div>
        <p className="text-helper text-white/45">Ananta Mobility</p>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-primary/30 to-transparent"
          aria-hidden
        />
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <BrandLogo variant="full" className="w-44" />
            <p className="mt-2 text-helper">Ops Desk</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-page-title text-foreground">Sign in</h2>
              <p className="mt-1 text-helper">
                Use your registered phone number and password.
              </p>
            </div>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
