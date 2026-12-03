import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@/features/shared/context/authContext";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { APP_NAV, type NavLeaf } from "@/features/shared/config/routeConfig";
import { BrandLogo } from "@/features/shared/components/common";
import { changePasswordRequest, logoutRequest } from "@/features/auth/api/auth.api";
import { notifyError, notifySuccess } from "@/features/shared/utils/notify";
import { getErrorMessage } from "@/features/shared/api/client";
import { cn } from "@/features/shared/utils/cn";
import {
  EntityFormDialog,
  Field,
  FormActions,
  inputClass,
} from "@/features/shared/components/common";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    "block rounded-md px-2.5 py-1.5 text-sm transition-ui",
    isActive
      ? "bg-primary/90 font-medium text-primary-foreground"
      : "text-sidebar-foreground/80 hover:bg-white/10 hover:text-white",
  );
}

export default function AppLayout() {
  const { user, clearSession } = useAuth();
  const { canAccessModule } = useRbac();
  const location = useLocation();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [oldpassword, setOldpassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const groupPaths = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const entry of APP_NAV) {
      if (entry.type === "group") {
        map.set(
          entry.label,
          entry.children.map((child) => child.path),
        );
      }
    }
    return map;
  }, []);

  const activeGroup = useMemo(() => {
    for (const [label, paths] of groupPaths) {
      if (paths.some((path) => location.pathname.startsWith(path))) return label;
    }
    return null;
  }, [groupPaths, location.pathname]);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => ({
    Database: true,
  }));

  useEffect(() => {
    if (activeGroup) {
      setOpenGroups((prev) => ({ ...prev, [activeGroup]: true }));
    }
  }, [activeGroup]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logoutRequest();
      notifySuccess("Signed out");
    } catch (error) {
      notifyError(getErrorMessage(error, "Logout failed"));
    } finally {
      clearSession();
    }
  };

  const renderLeaf = (item: NavLeaf, indented = false) => (
    <NavLink
      key={item.path}
      to={item.path}
      className={({ isActive }) =>
        cn(navLinkClass({ isActive }), indented && "pl-5")
      }
    >
      {item.label}
    </NavLink>
  );

  const sidebar = (
    <>
      <div className="border-b border-white/10 px-4 py-4">
        <BrandLogo variant="full" className="w-36 brightness-110" />
        <p className="mt-1.5 text-[11px] uppercase tracking-wide text-white/50">
          Ops Desk
        </p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
        {APP_NAV.map((entry) => {
          if (entry.type === "link") {
            if (!canAccessModule(entry.resource)) return null;
            return renderLeaf(entry);
          }

          const visibleChildren = entry.children.filter((child) =>
            canAccessModule(child.resource),
          );
          if (visibleChildren.length === 0) return null;

          const open = openGroups[entry.label] ?? false;

          return (
            <div key={entry.label} className="space-y-0.5">
              <button
                type="button"
                onClick={() =>
                  setOpenGroups((prev) => ({
                    ...prev,
                    [entry.label]: !prev[entry.label],
                  }))
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-semibold uppercase tracking-wide transition-ui",
                  activeGroup === entry.label
                    ? "text-white"
                    : "text-white/55 hover:text-white/80",
                )}
                aria-expanded={open}
              >
                <span>{entry.label}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                    open && "rotate-180",
                  )}
                />
              </button>
              {open ? (
                <div className="space-y-0.5 pb-1">
                  {visibleChildren.map((child) => renderLeaf(child, true))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/10 px-3 py-3 text-xs text-white/70">
        <p className="truncate font-medium text-white">{user?.name}</p>
        <p className="truncate text-white/55">{user?.role}</p>
        <button
          type="button"
          onClick={() => {
            setOldpassword("");
            setNewPassword("");
            setPasswordOpen(true);
          }}
          className="mt-3 w-full rounded-md border border-white/15 px-2 py-1.5 text-left transition-ui hover:bg-white/10"
        >
          Change password
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-1.5 w-full rounded-md border border-white/15 px-2 py-1.5 text-left transition-ui hover:bg-white/10"
        >
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-56 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        {sidebar}
      </aside>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-56 flex-col bg-sidebar text-sidebar-foreground shadow-lg">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-card/80 md:hidden">
          <button
            type="button"
            className="rounded-md border border-border px-2.5 py-1.5 text-sm transition-ui hover:bg-muted"
            onClick={() => setMobileNavOpen(true)}
          >
            Menu
          </button>
          <BrandLogo variant="icon" className="h-7 w-7" />
          <span className="text-sm font-medium text-foreground">Ops Desk</span>
        </header>
        <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      <EntityFormDialog
        open={passwordOpen}
        title="Change password"
        onClose={() => setPasswordOpen(false)}
      >
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setPasswordLoading(true);
            try {
              await changePasswordRequest(oldpassword, newPassword);
              notifySuccess("Password updated — sign in again");
              setPasswordOpen(false);
              clearSession();
            } catch (error) {
              notifyError(getErrorMessage(error, "Failed to change password"));
            } finally {
              setPasswordLoading(false);
            }
          }}
        >
          <Field label="Current password">
            <input
              type="password"
              className={inputClass}
              value={oldpassword}
              onChange={(e) => setOldpassword(e.target.value)}
              required
            />
          </Field>
          <Field label="New password">
            <input
              type="password"
              className={inputClass}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
            />
          </Field>
          <p className="text-helper">
            At least 8 characters with one letter and one digit.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <FormActions
              onCancel={() => setPasswordOpen(false)}
              loading={passwordLoading}
              submitLabel="Update"
            />
          </div>
        </form>
      </EntityFormDialog>
    </div>
  );
}
