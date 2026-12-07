import type { UseQueryResult } from "@tanstack/react-query";
import {
  EntityFormDialog,
  Field,
  FormActions,
  FormSection,
  inputClass,
} from "@/features/shared/components/common";
import { AccountAdminSection } from "@/features/shared/users/AccountAdminSection";
import type { AddressForm } from "@/features/shared/utils/formValues";
import type { StaffMember } from "../api/staff.api";
import type { StaffFormState } from "../constants";

type HubListQuery = Pick<UseQueryResult<{ hubs: { id: string; name: string }[] }>, "data">;

type StaffFormDialogProps = {
  open: boolean;
  editing: StaffMember | null;
  form: StaffFormState;
  onFormChange: React.Dispatch<React.SetStateAction<StaffFormState>>;
  onEditingUserUpdated: (user: NonNullable<StaffMember["user"]>) => void;
  roles: { id: string; name: string }[];
  hubsQuery: HubListQuery;
  loading: boolean;
  onClose: () => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function StaffFormDialog({
  open,
  editing,
  form,
  onFormChange,
  onEditingUserUpdated,
  roles,
  hubsQuery,
  loading,
  onClose,
  onSubmit,
}: StaffFormDialogProps) {
  const setAddress = (patch: Partial<AddressForm>) =>
    onFormChange((prev) => ({ ...prev, address: { ...prev.address, ...patch } }));

  return (
    <EntityFormDialog
      open={open}
      title={editing ? "Edit staff" : "Create staff"}
      onClose={onClose}
    >
      {editing?.user ? (
        <div className="mb-4">
          <AccountAdminSection
            user={editing.user}
            roles={roles}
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
          <div className="grid grid-cols-2 gap-3">
            <Field label="Gender *">
              <select
                className={inputClass}
                value={form.gender}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    gender: e.target.value as StaffFormState["gender"],
                  }))
                }
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </Field>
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
            <Field label="Employee code">
              {editing ? (
                <input
                  className={inputClass}
                  value={editing.employeeCode || form.employeeCode || "—"}
                  disabled
                  readOnly
                />
              ) : (
                <>
                  <input
                    className={inputClass}
                    value={form.employeeCode}
                    onChange={(e) =>
                      onFormChange((p) => ({
                        ...p,
                        employeeCode: e.target.value,
                      }))
                    }
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Optional. Leave blank to auto-generate.
                  </p>
                </>
              )}
            </Field>
            <Field label="Blood group">
              <input
                className={inputClass}
                value={form.bloodGroup}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, bloodGroup: e.target.value }))
                }
              />
            </Field>
          </div>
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
              <Field label="Role *">
                <select
                  className={inputClass}
                  value={form.roleId}
                  onChange={(e) => onFormChange((p) => ({ ...p, roleId: e.target.value }))}
                  required
                >
                  <option value="">Select role</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          ) : null}
        </FormSection>

        <FormSection title="Organization">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Hub">
              <select
                className={inputClass}
                value={form.hubId}
                onChange={(e) => onFormChange((p) => ({ ...p, hubId: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {(hubsQuery.data?.hubs ?? []).map((hub) => (
                  <option key={hub.id} value={hub.id}>
                    {hub.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Employment status">
              <select
                className={inputClass}
                value={form.status}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    status: e.target.value as StaffFormState["status"],
                  }))
                }
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </Field>
            <Field label="Department">
              <input
                className={inputClass}
                value={form.department}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, department: e.target.value }))
                }
              />
            </Field>
            <Field label="Job title">
              <input
                className={inputClass}
                value={form.jobTitle}
                onChange={(e) => onFormChange((p) => ({ ...p, jobTitle: e.target.value }))}
              />
            </Field>
            <Field label="Employment type">
              <select
                className={inputClass}
                value={form.employmentType}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    employmentType: e.target.value as StaffFormState["employmentType"],
                  }))
                }
              >
                <option value="">Unset</option>
                <option value="INTERN">Intern</option>
                <option value="TRAINEE">Trainee</option>
                <option value="FULL_TIME">Full time</option>
                <option value="PART_TIME">Part time</option>
                <option value="CONSULTANT">Consultant</option>
              </select>
            </Field>
            <Field label="Work mode">
              <select
                className={inputClass}
                value={form.workMode}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    workMode: e.target.value as StaffFormState["workMode"],
                  }))
                }
              >
                <option value="">Unset</option>
                <option value="REMOTE">Remote</option>
                <option value="ONSITE">Onsite</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </Field>
            <Field label="Educational qualification">
              <input
                className={inputClass}
                value={form.educationalQualification}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    educationalQualification: e.target.value,
                  }))
                }
              />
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

        <FormSection title="Contacts">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Alternate phone">
              <input
                className={inputClass}
                value={form.alternatePhone}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, alternatePhone: e.target.value }))
                }
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                title="Exactly 10 digits"
              />
            </Field>
            <Field label="Emergency contact name">
              <input
                className={inputClass}
                value={form.emergencyContactName}
                onChange={(e) =>
                  onFormChange((p) => ({
                    ...p,
                    emergencyContactName: e.target.value,
                  }))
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
          </div>
        </FormSection>

        <FormSection title="Employment dates">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Anniversary">
              <input
                type="date"
                className={inputClass}
                value={form.anniversary}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, anniversary: e.target.value }))
                }
              />
            </Field>
            <Field label="Date of joining">
              <input
                type="date"
                className={inputClass}
                value={form.dateOfJoining}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, dateOfJoining: e.target.value }))
                }
              />
            </Field>
            <Field label="Probation end">
              <input
                type="date"
                className={inputClass}
                value={form.probationEndDate}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, probationEndDate: e.target.value }))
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
            <Field label="Date of relieving">
              <input
                type="date"
                className={inputClass}
                value={form.dateOfRelieving}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, dateOfRelieving: e.target.value }))
                }
              />
            </Field>
          </div>
        </FormSection>

        <FormSection title="IDs">
          <div className="grid grid-cols-2 gap-3">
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
            <Field label="Account number">
              <input
                className={inputClass}
                value={form.bankAccountNumber}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, bankAccountNumber: e.target.value }))
                }
                inputMode="numeric"
                maxLength={18}
                pattern="[0-9]{9,18}"
                title="9 to 18 digits"
              />
            </Field>
            <Field label="IFSC">
              <input
                className={inputClass}
                value={form.bankIfsc}
                onChange={(e) => onFormChange((p) => ({ ...p, bankIfsc: e.target.value }))}
                maxLength={11}
                pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}"
                title="e.g. HDFC0001234"
                style={{ textTransform: "uppercase" }}
              />
            </Field>
            <Field label="Account holder">
              <input
                className={inputClass}
                value={form.bankHolderName}
                onChange={(e) =>
                  onFormChange((p) => ({ ...p, bankHolderName: e.target.value }))
                }
              />
            </Field>
          </div>
        </FormSection>

        <div className="flex justify-end gap-2 pt-2">
          <FormActions onCancel={onClose} loading={loading} />
        </div>
      </form>
    </EntityFormDialog>
  );
}