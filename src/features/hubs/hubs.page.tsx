import { useMemo, useState } from "react";
import type { Hub } from "@/features/shared/entities";
import {
  ConfirmDialog,
  DataTable,
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  LoadingSkeleton,
  PageHeader,
  PaginationBar,
  SearchBar,
  StatusBadge,
  inputClass,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import {
  EMPTY_ADDRESS,
  INDIAN_STATES,
  addressFromUnknown,
  addressPayload,
  emptyToNull,
  isExactTenDigitPhone,
  isValidPinCode,
  optionalFormatError,
  type AddressForm,
} from "@/features/shared/utils/formValues";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import { getHub } from "./api/hubs.api";
import { HubAssignVehiclesDialog } from "./components/HubAssignVehiclesDialog";
import { useHubsListQuery } from "./hooks/useHubsQuery";
import { useHubMutations } from "./hooks/useHubMutations";

const EMPTY_FORM = {
  name: "",
  city: "",
  state: "Karnataka",
  contactPhone: "",
  contactEmail: "",
  isActive: true,
  address: { ...EMPTY_ADDRESS },
};

// Why: the backend state list spells this territory without the last "and".
const DNHDD_LABEL = "Dadra and Nagar Haveli and Daman and Diu";
const DNHDD_API = "Dadra and Nagar Haveli and Daman Diu";

function hubStateLabel(state: string) {
  return state.trim().toLowerCase() === DNHDD_API.toLowerCase() ? DNHDD_LABEL : state;
}

export default function HubsPage() {
  const { canManageMasterData } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Hub | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [assignHub, setAssignHub] = useState<Hub | null>(null);

  const listQuery = useHubsListQuery(page, 20, search);
  const { createMutation, updateMutation, deleteMutation, assignMutation } =
    useHubMutations();

  const hubs = listQuery.data?.hubs ?? [];
  const pagination = listQuery.data?.pagination;

  const setAddress = (patch: Partial<AddressForm>) =>
    setForm((prev) => ({ ...prev, address: { ...prev.address, ...patch } }));

  const openHubDetail = async (row: Hub) => {
    try {
      const detail = await getHub(row.id);
      setEditing(detail);
      setForm({
        name: detail.name,
        city: detail.city,
        state: hubStateLabel(detail.state),
        contactPhone: detail.contactPhone ?? "",
        contactEmail: detail.contactEmail ?? "",
        isActive: detail.isActive,
        address: addressFromUnknown(detail.address),
      });
      setFormOpen(true);
    } catch (error) {
      notifyError(getErrorMessage(error, "Failed to load hub"));
    }
  };

  const columns = useMemo<DataTableColumn<Hub>[]>(
    () => [
      { id: "name", header: "Name", cell: (row) => row.name },
      { id: "code", header: "Code", cell: (row) => row.hubCode },
      {
        id: "location",
        header: "Location",
        cell: (row) => `${row.city}, ${hubStateLabel(row.state)}`,
      },
      {
        id: "contact",
        header: "Contact",
        cell: (row) => row.contactPhone || row.contactEmail || "—",
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
      },
      {
        id: "actions",
        header: "",
        cell: (row) =>
          canManageMasterData ? (
            <div
              className="flex flex-wrap gap-2"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() => setAssignHub(row)}
              >
                Assign vehicles
              </button>
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteId(row.id)}
              >
                Delete
              </button>
            </div>
          ) : null,
      },
    ],
    [canManageMasterData],
  );

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.contactPhone.trim() && !isExactTenDigitPhone(form.contactPhone)) {
      notifyError("Phone number must be exactly 10 digits");
      return;
    }
    const pinError = optionalFormatError(
      "PIN code",
      form.address.postalCode,
      isValidPinCode,
    );
    if (pinError) {
      notifyError(pinError);
      return;
    }
    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      state: form.state === DNHDD_LABEL ? DNHDD_API : form.state.trim(),
      address: addressPayload(form.address),
      contactPhone: emptyToNull(form.contactPhone),
      contactEmail: emptyToNull(form.contactEmail),
      isActive: form.isActive,
    };
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  return (
    <div>
      <PageHeader
        title="Hubs"
        description="Operating locations for fleet and staff. Assign unassigned vehicles from a hub."
        actions={
          canManageMasterData ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setEditing(null);
                setForm(EMPTY_FORM);
                setFormOpen(true);
              }}
            >
              Add hub
            </button>
          ) : null
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search hubs…"
        />
      </div>

      {listQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={hubs}
            rowKey={(row) => row.id}
            onRowClick={(row) => void openHubDetail(row)}
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={setPage}
            itemLabel="hubs"
          />
        </>
      )}

      <EntityFormDialog
        open={formOpen}
        title={editing ? "Edit hub" : "Create hub"}
        onClose={() => setFormOpen(false)}
      >
        <form className="space-y-4" onSubmit={onSubmit}>
          <FormSection title="Identity">
            <Field label="Name">
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="City">
                <input
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                  required
                />
              </Field>
              <Field label="State">
                <select
                  className={inputClass}
                  value={form.state}
                  onChange={(e) => setForm((prev) => ({ ...prev, state: e.target.value }))}
                  required
                >
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {editing ? (
              <p className="text-xs text-muted-foreground">
                Hub code: <span className="font-medium">{editing.hubCode}</span>
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Hub code is generated from city and state on create.
              </p>
            )}
          </FormSection>

          <FormSection title="Address">
            <Field label="Line 1">
              <input
                className={inputClass}
                value={form.address.line1}
                onChange={(e) => setAddress({ line1: e.target.value })}
              />
            </Field>
            <Field label="Line 2">
              <input
                className={inputClass}
                value={form.address.line2}
                onChange={(e) => setAddress({ line2: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="City">
                <input
                  className={inputClass}
                  value={form.address.city}
                  onChange={(e) => setAddress({ city: e.target.value })}
                />
              </Field>
              <Field label="State">
                <input
                  className={inputClass}
                  value={form.address.state}
                  onChange={(e) => setAddress({ state: e.target.value })}
                />
              </Field>
              <Field label="Postal code">
                <input
                  className={inputClass}
                  value={form.address.postalCode}
                  onChange={(e) => setAddress({ postalCode: e.target.value })}
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[1-9][0-9]{5}"
                  title="6-digit PIN (not starting with 0)"
                />
              </Field>
              <Field label="Country">
                <input
                  className={inputClass}
                  value={form.address.country}
                  onChange={(e) => setAddress({ country: e.target.value })}
                />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Contact">
            <Field label="Phone">
              <input
                className={inputClass}
                value={form.contactPhone}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, contactPhone: e.target.value }))
                }
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                title="Exactly 10 digits"
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                value={form.contactEmail}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, contactEmail: e.target.value }))
                }
              />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                }
              />
              Active
            </label>
          </FormSection>

          <div className="flex justify-end gap-2 pt-2">
            <FormActions
              onCancel={() => setFormOpen(false)}
              loading={createMutation.isPending || updateMutation.isPending}
            />
          </div>
        </form>
      </EntityFormDialog>

      <HubAssignVehiclesDialog
        hub={assignHub}
        loading={assignMutation.isPending}
        onClose={() => setAssignHub(null)}
        onAssign={async (vehicleIds) => {
          if (!assignHub) return;
          await assignMutation.mutateAsync({
            hubId: assignHub.id,
            vehicleIds,
          });
          setAssignHub(null);
        }}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete hub?"
        description="This removes the hub if it has no dependencies."
        destructive
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
      />
    </div>
  );
}
