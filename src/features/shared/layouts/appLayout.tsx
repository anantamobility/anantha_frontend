import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ChevronDown, PanelLeft } from "lucide-react";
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
import { ErrorBoundary } from "@/features/shared/layouts/errorBoundary";
import {
  PageChromeActionsSlot,
  PageChromeProvider,
  usePageChrome,
} from "@/features/shared/layouts/pageChrome";

const SIDEBAR_STORAGE_KEY = "ananta.ops.sidebarOpen";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return cn(
    "block rounded-md px-2.5 py-1.5 text-sm transition-ui",
    isActive
      ? "bg-primary/90 font-medium text-primary-foreground"
      : "text-sidebar-foreground/80 hover:bg-white/10 hover:text-white",
  );
}

function readSidebarOpen(): boolean {
  try {
    const raw = localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export default function AppLayout() {
  return (
    <PageChromeProvider>
      <AppLayoutInner />
    </PageChromeProvider>
  );
}

function AppLayoutInner() {
  const { user, clearSession } = useAuth();
  const { canAccessModule } = useRbac();
  const { title: pageTitle } = usePageChrome();
  const location = useLocation();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [oldpassword, setOldpassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(readSidebarOpen);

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
    Operations: true,
  }));

  useEffect(() => {
    if (activeGroup) {
      setOpenGroups((prev) => ({ ...prev, [activeGroup]: true }));
    }
  }, [activeGroup]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarOpen));
    } catch {
      // ignore quota / private mode
    }
  }, [sidebarOpen]);

  const toggleSidebar = () => setSidebarOpen((open) => !open);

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
      onClick={() => {
        // On small screens, closing after navigate keeps the overlay out of the way.
        if (window.matchMedia("(max-width: 767px)").matches) {
          setSidebarOpen(false);
        }
      }}
    >
      {item.label}
    </NavLink>
  );

  const sidebarBody = (
    <>
      <div className="shrink-0 border-b border-white/10 px-4 py-4">
        <BrandLogo variant="full" className="w-36 brightness-110" />
      </div>
      <nav className="scrollbar-none min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain px-2 py-3">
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
      <div className="shrink-0 border-t border-white/10 px-3 py-3 text-xs text-white/70">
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
    <div className="flex h-svh overflow-hidden bg-background">
      {/* Desktop: collapsible fixed-height sidebar with own scroll */}
      <aside
        id="ops-sidebar"
        className={cn(
          "hidden h-full shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out md:flex",
          sidebarOpen ? "w-56" : "w-0 overflow-hidden",
        )}
        aria-hidden={!sidebarOpen}
      >
        <div className="flex h-full w-56 flex-col">{sidebarBody}</div>
      </aside>

      {/* Mobile: overlay drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-56 flex-col bg-sidebar text-sidebar-foreground shadow-lg">
            {sidebarBody}
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-3 py-2.5 sm:px-4">
          <button
            type="button"
            className={cn(
              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-ui",
              "hover:bg-muted hover:text-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            )}
            onClick={toggleSidebar}
            aria-expanded={sidebarOpen}
            aria-controls="ops-sidebar"
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            <PanelLeft
              className={cn(
                "h-4 w-4 transition-transform duration-200",
                !sidebarOpen && "opacity-70",
              )}
              aria-hidden
            />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-page-title text-foreground">
            {pageTitle ?? "\u00a0"}
          </h1>
          <PageChromeActionsSlot className="flex shrink-0 items-center" />
        </header>

        {/* Page content scrolls independently of the sidebar */}
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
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
