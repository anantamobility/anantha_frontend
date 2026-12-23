export type NavLeaf = {
  label: string;
  path: string;
  resource: string;
};

export type NavGroup = {
  label: string;
  children: NavLeaf[];
};

export type NavEntry =
  | ({ type: "link" } & NavLeaf)
  | ({ type: "group" } & NavGroup);

export const APP_NAV: NavEntry[] = [
  {
    type: "group",
    label: "Operations",
    children: [
      { label: "Dashboard", path: "/dashboard", resource: "dashboard" },
      { label: "Rentals", path: "/rentals", resource: "rental" },
      { label: "Approvals", path: "/approvals", resource: "approval" },
      { label: "Ledger", path: "/ledger", resource: "ledgerEntry" },
      { label: "Reports", path: "/reports", resource: "report" },
    ],
  },
  {
    type: "link",
    label: "Roles and permissions",
    path: "/roles",
    resource: "role",
  },
  {
    type: "link",
    label: "Audit logs",
    path: "/audit-logs",
    resource: "auditLog",
  },
  {
    type: "group",
    label: "Database",
    children: [
      { label: "Hubs", path: "/hubs", resource: "hub" },
      { label: "Vehicles", path: "/vehicles", resource: "vehicle" },
      { label: "Batteries", path: "/batteries", resource: "battery" },
      { label: "Riders", path: "/riders", resource: "rider" },
      { label: "Clients", path: "/clients", resource: "client" },
      { label: "Rate Cards", path: "/ratecards", resource: "ratecard" },
      { label: "Staff", path: "/staff", resource: "staff" },
    ],
  },
];
