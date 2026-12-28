import { useMemo, useState } from "react";
import type {
  BatteryType,
  CollectionPeriod,
  RateCard,
} from "@/features/shared/entities";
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
  textareaClass,
  type DataTableColumn,
} from "@/features/shared/components/common";
import { formatMoney } from "@/features/shared/utils/money";
import { useRbac } from "@/features/shared/hooks/useRbac";
import {
  emptyToNull,
  isValidBusinessCode,
} from "@/features/shared/utils/formValues";
import {
  BATTERY_TYPES,
  formatBatteryType,
  isBatteryType,
} from "@/features/shared/utils/batteryType";
import {
  COLLECTION_PERIODS,
  formatCollectionPeriod,
  isCollectionPeriod,
} from "@/features/shared/utils/collectionPeriod";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import {
  getRateCard,
  type RateCardPayload,
} from "./api/ratecards.api";
import { useRateCardsListQuery } from "./hooks/useRateCardsQuery";
import { useRateCardMutations } from "./hooks/useRateCardMutations";

type TermField = { key: string; value: string };

const EMPTY = {
  name: "",
  code: "",
  description: "",
  rentalType: "" as "" | "B2C" | "B2B",
  collectionPeriod: "WEEKLY" as CollectionPeriod,
  dailyRate: "250",
  weeklyRate: "1500",
  monthlyRate: "",
  batteryType: "" as "" | BatteryType,
  termsFields: [] as TermField[],
  isActive: true,
};

function termsToFields(terms: unknown): TermField[] {
  if (!terms || typeof terms !== "object" || Array.isArray(terms)) return [];
  return Object.entries(terms as Record<string, unknown>).map(
    ([key, value]) => ({
      key,
      value:
        value == null
          ? ""
          : typeof value === "string"
            ? value
            : JSON.stringify(value),
    }),
  );
}

function fieldsToTerms(fields: TermField[]): Record<string, unknown> | null {
  const entries = fields
    .map((field) => ({
      key: field.key.trim(),
      value: field.value.trim(),
    }))
    .filter((field) => field.key.length > 0);

  if (entries.length === 0) return null;

  const terms: Record<string, unknown> = {};
  for (const entry of entries) {
    if (terms[entry.key] !== undefined) {
      throw new Error(`Duplicate terms field: ${entry.key}`);
    }
    if (entry.value === "") {
      terms[entry.key] = null;
      continue;
    }
    if (entry.value === "true") {
      terms[entry.key] = true;
      continue;
    }
    if (entry.value === "false") {
      terms[entry.key] = false;
      continue;
    }
    if (/^-?\d+(\.\d+)?$/.test(entry.value)) {
      terms[entry.key] = Number(entry.value);
      continue;
    }
    terms[entry.key] = entry.value;
  }
  return terms;
}

export default function RateCardsPage() {
  const { canWrite } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RateCard | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const listQuery = useRateCardsListQuery(page, 20, search);
  const { createMutation, updateMutation, deleteMutation, statusMutation } =
    useRateCardMutations();
  const rateCards = listQuery.data?.rateCards ?? [];
  const pagination = listQuery.data?.pagination;

  const openRateCardDetail = async (row: RateCard) => {
    try {
      const detail = await getRateCard(row.id);
      setEditing(detail);
      setForm({
        name: detail.name,
        code: detail.code,
        description: detail.description ?? "",
        rentalType: (detail.rentalType as "B2C" | "B2B") || "",
        collectionPeriod:
          detail.collectionPeriod && isCollectionPeriod(detail.collectionPeriod)
            ? detail.collectionPeriod
            : "WEEKLY",
        dailyRate: String(detail.dailyRate),
        weeklyRate: String(detail.weeklyRate ?? ""),
        monthlyRate: String(detail.monthlyRate ?? ""),
        batteryType: isBatteryType(String(detail.batteryType ?? ""))
          ? (detail.batteryType as BatteryType)
          : "",
        termsFields: termsToFields(detail.terms),
        isActive: detail.isActive,
      });
      setFormOpen(true);
    } catch (error) {
      notifyError(getErrorMessage(error, "Failed to load rate card"));
    }
  };

  const columns = useMemo<DataTableColumn<RateCard>[]>(
    () => [
      { id: "code", header: "Code", cell: (row) => row.code },
      { id: "name", header: "Name", cell: (row) => row.name },
      { id: "type", header: "Type", cell: (row) => row.rentalType || "—" },
      {
        id: "batteryType",
        header: "Battery",
        cell: (row) => formatBatteryType(row.batteryType),
      },
      {
        id: "period",
        header: "Period",
        cell: (row) => formatCollectionPeriod(row.collectionPeriod),
      },
      {
        id: "daily",
        header: "Daily",
        cell: (row) => formatMoney(row.dailyRate),
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => (
          <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
        ),
      },
      {
        id: "actions",
        header: "",
        cell: (row) =>
          canWrite ? (
            <div
              className="flex flex-wrap gap-2"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() =>
                  statusMutation.mutate({
                    id: row.id,
                    payload: { isActive: !row.isActive },
                  })
                }
              >
                {row.isActive ? "Deactivate" : "Activate"}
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
    [canWrite, statusMutation],
  );

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing && form.code.trim() && !isValidBusinessCode(form.code)) {
      notifyError(
        "Code may only contain letters, digits, hyphen, and underscore",
      );
      return;
    }
    if (form.collectionPeriod === "WEEKLY" && !form.weeklyRate.trim()) {
      notifyError("Weekly rate is required for WEEKLY collection period");
      return;
    }
    if (form.collectionPeriod === "MONTHLY" && !form.monthlyRate.trim()) {
      notifyError("Monthly rate is required for MONTHLY collection period");
      return;
    }
    if (!isBatteryType(form.batteryType)) {
      notifyError("Battery type must be SINGLE_BATTERY or DOUBLE_BATTERY");
      return;
    }
    const batteryType = form.batteryType;
    let terms: Record<string, unknown> | null = null;
    try {
      terms = fieldsToTerms(form.termsFields);
    } catch (error) {
      notifyError(
        error instanceof Error ? error.message : "Invalid terms fields",
      );
      return;
    }

    // Explicit allowlist only — never spread form (avoids removed rate fields).
    const payload: RateCardPayload = {
      name: form.name.trim(),
      description: emptyToNull(form.description),
      rentalType: form.rentalType || null,
      collectionPeriod: form.collectionPeriod,
      dailyRate: form.dailyRate.trim(),
      weeklyRate: emptyToNull(form.weeklyRate),
      monthlyRate: emptyToNull(form.monthlyRate),
      batteryType,
      terms,
      ...(editing
        ? {}
        : {
            ...(form.code.trim() ? { code: form.code.trim() } : {}),
            isActive: form.isActive,
          }),
    };
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setFormOpen(false);
      setEditing(null);
      setForm(EMPTY);
    } catch {
      // onError already notifies; keep the dialog open for correction
    }
  };

  return (
    <div>
      <PageHeader
        title="Rate cards"
        description="Commercial pricing templates for rentals."
        actions={
          canWrite ? (
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setEditing(null);
                setForm(EMPTY);
                setFormOpen(true);
              }}
            >
              Add rate card
            </button>
          ) : null
        }
      />
      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search rate cards…"
        />
      </div>
      {listQuery.isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rateCards}
            rowKey={(r) => r.id}
            onRowClick={(row) => void openRateCardDetail(row)}
          />
          <PaginationBar
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            total={pagination?.total ?? 0}
            limit={pagination?.limit ?? 20}
            onPageChange={setPage}
            itemLabel="rate cards"
          />
        </>
      )}

      <EntityFormDialog
        open={formOpen}
        title={editing ? "Edit rate card" : "Create rate card"}
        onClose={() => setFormOpen(false)}
      >
        <form className="space-y-4" onSubmit={onSubmit}>
          <FormSection title="Basics">
            <Field label="Name">
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </Field>
            {!editing ? (
              <Field label="Code (optional)">
                <input
                  className={inputClass}
                  value={form.code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, code: e.target.value }))
                  }
                />
              </Field>
            ) : null}
            <Field label="Description">
              <textarea
                className={textareaClass}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rental type">
                <select
                  className={inputClass}
                  value={form.rentalType}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      rentalType: e.target.value as "" | "B2C" | "B2B",
                    }))
                  }
                >
                  <option value="">Any</option>
                  <option value="B2C">B2C</option>
                  <option value="B2B">B2B</option>
                </select>
              </Field>
              <Field
                label="Collection period"
                hint={
                  form.collectionPeriod === "FIFTEEN_DAYS"
                    ? "Each 15-day period is billed at 15 times the daily rate."
                    : undefined
                }
              >
                <select
                  className={inputClass}
                  value={form.collectionPeriod}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      collectionPeriod: e.target.value as CollectionPeriod,
                    }))
                  }
                  required
                >
                  {COLLECTION_PERIODS.map((period) => (
                    <option key={period} value={period}>
                      {formatCollectionPeriod(period)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Battery type *">
                <select
                  className={inputClass}
                  value={form.batteryType}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      batteryType: e.target.value as "" | BatteryType,
                    }))
                  }
                  required
                >
                  <option value="">Select battery type</option>
                  {BATTERY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {formatBatteryType(type)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </FormSection>

          <FormSection title="Rates">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Daily *">
                <input
                  className={inputClass}
                  value={form.dailyRate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dailyRate: e.target.value }))
                  }
                  required
                />
              </Field>
              <Field label="Weekly">
                <input
                  className={inputClass}
                  value={form.weeklyRate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, weeklyRate: e.target.value }))
                  }
                />
              </Field>
              <Field label="Monthly">
                <input
                  className={inputClass}
                  value={form.monthlyRate}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, monthlyRate: e.target.value }))
                  }
                />
              </Field>
            </div>
          </FormSection>

          <FormSection title="Terms">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Add normal fields. They are saved as JSON on the rate card.
              </p>
              <button
                type="button"
                className="btn-ghost px-1 py-0.5 text-xs"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    termsFields: [...prev.termsFields, { key: "", value: "" }],
                  }))
                }
              >
                Add field
              </button>
            </div>

            {form.termsFields.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No terms fields yet.
              </p>
            ) : (
              <div className="space-y-3">
                {form.termsFields.map((field, index) => (
                  <div
                    key={`term-${index}`}
                    className="grid grid-cols-[1fr_1fr_auto] items-end gap-2"
                  >
                    <Field label="Field name">
                      <input
                        className={inputClass}
                        value={field.key}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            termsFields: prev.termsFields.map((row, i) =>
                              i === index
                                ? { ...row, key: e.target.value }
                                : row,
                            ),
                          }))
                        }
                        placeholder="e.g. graceDays"
                      />
                    </Field>
                    <Field label="Value">
                      <input
                        className={inputClass}
                        value={field.value}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            termsFields: prev.termsFields.map((row, i) =>
                              i === index
                                ? { ...row, value: e.target.value }
                                : row,
                            ),
                          }))
                        }
                        placeholder="e.g. 2"
                      />
                    </Field>
                    <button
                      type="button"
                      className="mb-0.5 h-9 rounded-lg border border-border px-3 text-xs text-destructive"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          termsFields: prev.termsFields.filter(
                            (_row, i) => i !== index,
                          ),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {!editing ? (
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isActive: e.target.checked }))
                  }
                />
                Active
              </label>
            ) : null}
          </FormSection>

          <div className="flex justify-end gap-2 pt-2">
            <FormActions
              onCancel={() => setFormOpen(false)}
              loading={createMutation.isPending || updateMutation.isPending}
            />
          </div>
        </form>
      </EntityFormDialog>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete rate card?"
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
