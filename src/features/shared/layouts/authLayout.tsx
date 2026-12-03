import { Outlet } from "react-router-dom";
import { BrandLogo } from "@/features/shared/components/common";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <BrandLogo variant="full" className="w-48" />
        </div>
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-page-title text-foreground">Sign in</h1>
            <p className="mt-1 text-helper">
              Use your registered phone number and password.
            </p>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
