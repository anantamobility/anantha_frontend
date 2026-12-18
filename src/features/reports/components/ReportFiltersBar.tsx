import { inputClass } from "@/features/shared/components/common";
import {
  useClientsQuery,
  useHubsQuery,
  useRidersQuery,
} from "@/features/shared/entities";
import {
  PAYMENT_METHODS,
  REPORT_FILTER_FIELDS,
  RESPONSIBLE_PARTIES,
  SERVICE_TYPES,
  STATUS_OPTIONS,
  type ReportFilterKey,
  type ReportTypeId,
} from "../constants";

type ReportFiltersBarProps = {
  type: ReportTypeId;
  filters: Record<ReportFilterKey, string>;
  onChange: (key: ReportFilterKey, value: string) => void;
};

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "All",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  placeholder?: string;
}) {
  return (
    <label className="block min-w-[140px] text-xs">
      <span className="mb-1 block font-medium text-muted-foreground">{label}</span>
      <select
        className={inputClass}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ReportFiltersBar({
  type,
  filters,
  onChange,
}: ReportFiltersBarProps) {
  const fields = REPORT_FILTER_FIELDS[type];
  const hubsQuery = useHubsQuery(undefined, fields.includes("hubId"));
  const clientsQuery = useClientsQuery(undefined, fields.includes("clientId"));
  const ridersQuery = useRidersQuery(undefined, fields.includes("riderId"));

  if (fields.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {fields.includes("status") ? (
        <SelectField
          label="Status"
          value={filters.status}
          onChange={(value) => onChange("status", value)}
          options={(STATUS_OPTIONS[type] ?? []).map((status) => ({
            value: status,
            label: status,
          }))}
        />
      ) : null}

      {fields.includes("payerType") ? (
        <SelectField
          label="Payer"
          value={filters.payerType}
          onChange={(value) => onChange("payerType", value)}
          options={[
            { value: "CLIENT", label: "Client" },
            { value: "RIDER", label: "Rider" },
          ]}
        />
      ) : null}

      {fields.includes("paymentMethod") ? (
        <SelectField
          label="Payment method"
          value={filters.paymentMethod}
          onChange={(value) => onChange("paymentMethod", value)}
          options={PAYMENT_METHODS.map((method) => ({
            value: method,
            label: method,
          }))}
        />
      ) : null}

      {fields.includes("rentalType") ? (
        <SelectField
          label="Rental type"
          value={filters.rentalType}
          onChange={(value) => onChange("rentalType", value)}
          options={[
            { value: "B2C", label: "B2C" },
            { value: "B2B", label: "B2B" },
          ]}
        />
      ) : null}

      {fields.includes("isActive") ? (
        <SelectField
          label="Active"
          value={filters.isActive}
          onChange={(value) => onChange("isActive", value)}
          options={[
            { value: "true", label: "Active" },
            { value: "false", label: "Inactive" },
          ]}
        />
      ) : null}

      {fields.includes("belowMinimum") ? (
        <SelectField
          label="Stock"
          value={filters.belowMinimum}
          onChange={(value) => onChange("belowMinimum", value)}
          options={[
            { value: "true", label: "Below minimum" },
            { value: "false", label: "At/above minimum" },
          ]}
        />
      ) : null}

      {fields.includes("serviceType") ? (
        <SelectField
          label="Service type"
          value={filters.serviceType}
          onChange={(value) => onChange("serviceType", value)}
          options={SERVICE_TYPES.map((serviceType) => ({
            value: serviceType,
            label: serviceType,
          }))}
        />
      ) : null}

      {fields.includes("responsibleParty") ? (
        <SelectField
          label="Responsible"
          value={filters.responsibleParty}
          onChange={(value) => onChange("responsibleParty", value)}
          options={RESPONSIBLE_PARTIES.map((party) => ({
            value: party,
            label: party,
          }))}
        />
      ) : null}

      {fields.includes("hubId") ? (
        <SelectField
          label="Hub"
          value={filters.hubId}
          onChange={(value) => onChange("hubId", value)}
          options={(hubsQuery.data?.hubs ?? []).map((hub) => ({
            value: hub.id,
            label: `${hub.name} (${hub.hubCode})`,
          }))}
        />
      ) : null}

      {fields.includes("clientId") ? (
        <SelectField
          label="Client"
          value={filters.clientId}
          onChange={(value) => onChange("clientId", value)}
          options={(clientsQuery.data?.clients ?? []).map((client) => ({
            value: client.id,
            label: `${client.name} (${client.clientCode})`,
          }))}
        />
      ) : null}

      {fields.includes("riderId") ? (
        <SelectField
          label="Rider"
          value={filters.riderId}
          onChange={(value) => onChange("riderId", value)}
          options={(ridersQuery.data?.riders ?? []).map((rider) => ({
            value: rider.id,
            label: rider.fullName,
          }))}
        />
      ) : null}
    </div>
  );
}
