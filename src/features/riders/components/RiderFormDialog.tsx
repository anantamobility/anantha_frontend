import type { UseQueryResult } from "@tanstack/react-query";
import type { Rider } from "@/features/shared/entities";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import { AccountAdminSection } from "@/features/shared/users/AccountAdminSection";
import type { AddressForm } from "@/features/shared/utils/formValues";
import { formatMoney } from "@/features/shared/utils/money";
import type { RiderFormState } from "../constants";

type HubListQuery = Pick<UseQueryResult<{ hubs: { id: string; name: string }[] }>, "data">;
type ClientListQuery = Pick<
  UseQueryResult<{ clients: { id: string; name: string; clientCode?: string | null }[] }>,
  "data"
>;

type RiderFormDialogProps = {
  open: boolean;
  editing: Rider | null;
  form: RiderFormState;
  onFormChange: React.Dispatch<React.SetStateAction<RiderFormState>>;
  onEditingUserUpdated: (user: NonNullable<Rider["user"]>) => void;
  hubsQuery: HubListQuery;
  clientsQuery: ClientListQuery;
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function RiderFormDialog({
  open,
  editing,
  form,
  onFormChange,
  onEditingUserUpdated,
  hubsQuery,
  clientsQuery,
  loading,
  onClose,
  onSubmit,
}: RiderFormDialogProps) {
  const setAddress = (patch: Partial<AddressForm>) =>
    onFormChange((prev) => ({ ...prev, address: { ...prev.address, ...patch } }));

  return (
    <EntityFormDialog
      open={open}
      title={editing ? "Edit rider" : "Create rider"}
      onClose={onClose}
    >
      {editing?.user ? (
        <div className="mb-4">
          <AccountAdminSection
            user={editing.user}
            roles={[]}
            showRoleChange={false}
            showStatusChange={false}
            onUserUpdated={(next) =>
              onEditingUserUpdated({
                id: next.id,
                email: next.email,
                phoneNumber: next.phoneNumber,
                status: next.status,
                role: next.role,
              })
            }
          />
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={onSubmit}>
        <FormSection title="Identity">
          <Field label="Full name *">
            <input
              className={inputClass}
              value={form.fullName}
              onChange={(e) => onFormChange((p) => ({ ...p, fullName: e.target.value }))}
              required
            />
          </Field>
          {editing ? (
            <Field label="Rider code">
              <input
                className={inputClass}
                value={editing.riderCode || form.riderCode || "—"}
                disabled
                readOnly
              />
            </Field>
          ) : (
            <p className="text-xs text-muted-foreground">
              Rider code is auto-generated on create. Login role is always RIDER.
            </p>
          )}
          {!editing ? (
            <>
              <Field label="Phone *">
                <input
                  className={inputClass}
                  value={form.phoneNumber}
                  onChange={(e) =>
                    onFormChange((p) => ({ ...p, phoneNumber: e.target.value }))
                  }
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Exactly 10 digits"
                  required
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Login password defaults to this phone number until reset.
                </p>
              </Field>
              <Field label="Email">
                <input
                  className={inputClass}
                  value={form.email}
                  onChange={(e) => onFormChange((p) => ({ ...p, email: e.target.value }))}
                />
              </Field>
            </>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date of birth">
              <input
                type="date"
                className={inputClass}
                value={form.dateOfBirth}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, dateOfBirth: e.target.value }))
                }
              />
            </Field>
            <Field label="Gender">
              <select
                className={inputClass}
                value={form.gender}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    gender: e.target.value as RiderFormState["gender"],
                  }))
                }
              >
                <option value="">Unset</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </Field>
          </div>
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

        <FormSection title="Classification">
          <Field label="Rental type">
            <select
              className={inputClass}
              value={form.rentalType}
              onChange={(e) => {
                const rentalType = e.target.value as "B2C" | "B2B";
                onFormChange((p) => ({
                  ...p,
                  rentalType,
                  // Why: B2C riders must not keep a leftover clientId ("" fails UUID Zod).
                  clientId: rentalType === "B2C" ? "" : p.clientId,
                }));
              }}
            >
              <option value="B2C">B2C</option>
              <option value="B2B">B2B</option>
            </select>
          </Field>
          {form.rentalType === "B2C" ? (
            <Field label="B2C mode">
              <select
                className={inputClass}
                value={form.b2cMode}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    b2cMode: e.target.value as RiderFormState["b2cMode"],
                  }))
                }
              >
                <option value="AML_RIDER">AML rider</option>
                <option value="INDIVIDUAL_RIDER">Individual rider</option>
              </select>
            </Field>
          ) : (
            <>
              <Field label="B2B rider management">
                <select
                  className={inputClass}
                  value={form.b2bRiderMgmt}
                  onChange={(e) =>
                    onFormChange((p) => ({
                      ...p,
                      b2bRiderMgmt: e.target.value as RiderFormState["b2bRiderMgmt"],
                    }))
                  }
                >
                  <option value="CLIENT_MANAGED">Client managed</option>
                  <option value="AML_MANAGED">AML managed</option>
                </select>
              </Field>
              <Field label="Client *">
                <select
                  className={inputClass}
                  value={form.clientId}
                  onChange={(e) =>
                    onFormChange((p) => ({ ...p, clientId: e.target.value }))
                  }
                  required
                >
                  <option value="">Select client</option>
                  {(clientsQuery.data?.clients ?? []).map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                      {client.clientCode ? ` (${client.clientCode})` : ""}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
          <Field label="Hub">
            <select
              className={inputClass}
              value={form.hubId}
              onChange={(e) => onFormChange((p) => ({ ...p, hubId: e.target.value }))}
            >
              <option value="">Unassigned</option>
              {(hubsQuery.data?.hubs ?? []).map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Security deposit amount"
            hint="Each rental gets its own deposit for this amount. The server splits it into a kept amount and a refundable amount."
          >
            <p className="text-sm">
              {editing
                ? formatMoney(editing.securityDepositAmount)
                : "Set by the server"}
            </p>
          </Field>
        </FormSection>

        <FormSection title="Emergency & IDs">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Emergency contact name">
              <input
                className={inputClass}
                value={form.emergencyContactName}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, emergencyContactName: e.target.value }))
                }
              />
            </Field>
            <Field label="Emergency contact phone">
              <input
                className={inputClass}
                value={form.emergencyContactPhone}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    emergencyContactPhone: e.target.value,
                  }))
                }
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                title="Exactly 10 digits"
              />
            </Field>
            <Field label="Aadhar">
              <input
                className={inputClass}
                value={form.aadharNumber}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, aadharNumber: e.target.value }))
                }
                inputMode="numeric"
                maxLength={12}
                pattern="[0-9]{12}"
                title="12 digits"
              />
            </Field>
            <Field label="PAN">
              <input
                className={inputClass}
                value={form.panNumber}
                onChange={(e) => onFormChange((p) => ({ ...p, panNumber: e.target.value }))}
                maxLength={10}
                pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]"
                title="e.g. ABCDE1234F"
                style={{ textTransform: "uppercase" }}
              />
            </Field>
            <Field label="License number">
              <input
                className={inputClass}
                value={form.licenseNumber}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, licenseNumber: e.target.value }))
                }
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Compliance dates">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Medical report expiry">
              <input
                type="date"
                className={inputClass}
                value={form.medicalReportExpiryDate}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    medicalReportExpiryDate: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Agreement date">
              <input
                type="date"
                className={inputClass}
                value={form.agreementDate}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, agreementDate: e.target.value }))
                }
              />
            </Field>
            <Field label="PVC valid upto">
              <input
                type="date"
                className={inputClass}
                value={form.policeVerificationValidUpto}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    policeVerificationValidUpto: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="BGV expiry">
              <input
                type="date"
                className={inputClass}
                value={form.backgroundVerificationExpiryDate}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    backgroundVerificationExpiryDate: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Last working day">
              <input
                type="date"
                className={inputClass}
                value={form.dateOfLastWorkingDay}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    dateOfLastWorkingDay: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="Bank">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Bank name">
              <input
                className={inputClass}
                value={form.bankName}
                onChange={(e) => onFormChange((p) => ({ ...p, bankName: e.target.value }))}
              />
            </Field>
            <Field label="Branch">
              <input
                className={inputClass}
                value={form.branch}
                onChange={(e) => onFormChange((p) => ({ ...p, branch: e.target.value }))}
              />
            </Field>
            <Field label="IFSC">
              <input
                className={inputClass}
                value={form.bankIfsc}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, bankIfsc: e.target.value.toUpperCase() }))
                }
                maxLength={11}
                pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}"
                title="e.g. HDFC0001234"
              />
            </Field>
          </div>
          <p className="text-xs text-muted-foreground">
            Account number / IFSC are on the schema but not in the live rider API
            validation yet.
          </p>
        </FormSection>

        <div className="flex justify-end gap-2 pt-2">
          <FormActions onCancel={onClose} loading={loading} />
        </div>
      </form>
    </EntityFormDialog>
  );
}