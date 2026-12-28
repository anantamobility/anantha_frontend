import { useState } from "react";
import { useHubsQuery } from "@/features/shared/entities";
import { ConfirmDialog } from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { useRolesQuery } from "@/features/pbac/hooks/useRolesQuery";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import {
  addressFromUnknown,
  addressPayload,
  emptyToDate,
  emptyToNull,
  isExactAadhaar,
  isExactTenDigitPhone,
  isValidBankAccount,
  isValidIfsc,
  isValidPan,
  isValidPinCode,
  optionalFormatError,
  toDateInput,
} from "@/features/shared/utils/formValues";
import { getStaff, type StaffMember } from "./api/staff.api";
import { StaffFormDialog } from "./components/StaffFormDialog";
import { StaffImportDialog } from "./components/StaffImportDialog";
import { StaffTableSection } from "./components/StaffTableSection";
import { EMPTY_STAFF_FORM, type StaffFormState } from "./constants";
import { useStaffListQuery } from "./hooks/useStaffQuery";
import { useStaffMutations } from "./hooks/useStaffMutations";

export default function StaffPage() {
  const { canManageMasterData } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [form, setForm] = useState<StaffFormState>(EMPTY_STAFF_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const listQuery = useStaffListQuery(page, 20, search);
  const hubsQuery = useHubsQuery();
  const rolesQuery = useRolesQuery(canManageMasterData);
  const { createMutation, updateMutation, deleteMutation } = useStaffMutations();

  const staff = listQuery.data?.staff ?? [];
  const pagination = listQuery.data?.pagination;
  const roles = rolesQuery.data?.roles ?? [];

  const staffToForm = (detail: StaffMember): StaffFormState => ({
    fullName: detail.fullName,
    gender: (detail.gender as StaffFormState["gender"]) || "MALE",
    dateOfBirth: toDateInput(detail.dateOfBirth),
    phoneNumber: detail.user?.phoneNumber ?? "",
    email: detail.user?.email ?? "",
    roleId: detail.user?.role?.id ?? "",
    hubId: detail.hubId ?? "",
    department: detail.department ?? "",
    employeeCode: detail.employeeCode ?? "",
    jobTitle: detail.jobTitle ?? "",
    status: (detail.status as StaffFormState["status"]) || "ACTIVE",
    alternatePhone: detail.alternatePhone ?? "",
    emergencyContactName: detail.emergencyContactName ?? "",
    emergencyContactPhone: detail.emergencyContactPhone ?? "",
    bloodGroup: detail.bloodGroup ?? "",
    employmentType: (detail.employmentType as StaffFormState["employmentType"]) || "",
    workMode: (detail.workMode as StaffFormState["workMode"]) || "",
    educationalQualification: detail.educationalQualification ?? "",
    anniversary: toDateInput(detail.anniversary),
    dateOfJoining: toDateInput(detail.dateOfJoining),
    probationEndDate: toDateInput(detail.probationEndDate),
    dateOfLastWorkingDay: toDateInput(detail.dateOfLastWorkingDay),
    dateOfRelieving: toDateInput(detail.dateOfRelieving),
    aadharNumber: detail.aadharNumber ?? "",
    panNumber: detail.panNumber ?? "",
    bankName: detail.bankName ?? "",
    branch: detail.branch ?? "",
    bankAccountNumber: detail.bankAccountNumber ?? "",
    bankIfsc: detail.bankIfsc ?? "",
    bankHolderName: detail.bankHolderName ?? "",
    address: addressFromUnknown(detail.address),
  });

  const profilePayload = () => ({
    fullName: form.fullName.trim(),
    gender: form.gender,
    dateOfBirth: emptyToDate(form.dateOfBirth),
    department: emptyToNull(form.department),
    hubId: form.hubId || null,
    jobTitle: emptyToNull(form.jobTitle),
    // Why: staff can hold statuses (e.g. ONBOARDING) the update schema rejects.
    status: ["ACTIVE", "INACTIVE", "SUSPENDED"].includes(form.status)
      ? form.status
      : undefined,
    alternatePhone: emptyToNull(form.alternatePhone),
    address: addressPayload(form.address),
    emergencyContactName: emptyToNull(form.emergencyContactName),
    emergencyContactPhone: emptyToNull(form.emergencyContactPhone),
    bloodGroup: emptyToNull(form.bloodGroup),
    employmentType: form.employmentType || null,
    workMode: form.workMode || null,
    educationalQualification: emptyToNull(form.educationalQualification),
    anniversary: emptyToDate(form.anniversary),
    dateOfJoining: emptyToDate(form.dateOfJoining),
    probationEndDate: emptyToDate(form.probationEndDate),
    dateOfLastWorkingDay: emptyToDate(form.dateOfLastWorkingDay),
    dateOfRelieving: emptyToDate(form.dateOfRelieving),
    aadharNumber: emptyToNull(form.aadharNumber),
    panNumber: emptyToNull(form.panNumber),
    bankName: emptyToNull(form.bankName),
    branch: emptyToNull(form.branch),
    bankAccountNumber: emptyToNull(form.bankAccountNumber),
    bankIfsc: emptyToNull(form.bankIfsc),
    bankHolderName: emptyToNull(form.bankHolderName),
  });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing && !isExactTenDigitPhone(form.phoneNumber)) {
      notifyError("Phone number must be exactly 10 digits");
      return;
    }
    for (const [label, value] of [
      ["Alternate phone", form.alternatePhone],
      ["Emergency contact phone", form.emergencyContactPhone],
    ] as const) {
      if (value.trim() && !isExactTenDigitPhone(value)) {
        notifyError(`${label} must be exactly 10 digits`);
        return;
      }
    }
    for (const err of [
      optionalFormatError("Aadhaar", form.aadharNumber, isExactAadhaar),
      optionalFormatError("PAN", form.panNumber, isValidPan),
      optionalFormatError("IFSC", form.bankIfsc, isValidIfsc),
      optionalFormatError(
        "bank account number",
        form.bankAccountNumber,
        isValidBankAccount,
      ),
      optionalFormatError("PIN code", form.address.postalCode, isValidPinCode),
    ]) {
      if (err) {
        notifyError(err);
        return;
      }
    }
    if (editing) {
      // Why: omit employeeCode on PATCH so clearing the field cannot null a generated code.
      await updateMutation.mutateAsync({
        id: editing.id,
        payload: profilePayload(),
      });
    } else {
      await createMutation.mutateAsync({
        ...profilePayload(),
        // Optional override; blank → backend generateEmployeeId.
        employeeCode: emptyToNull(form.employeeCode),
        phoneNumber: form.phoneNumber.trim(),
        email: emptyToNull(form.email),
        roleId: form.roleId || undefined,
      });
    }
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_STAFF_FORM);
  };

  return (
    <div>
      <StaffTableSection
        canManageMasterData={canManageMasterData}
        isLoading={listQuery.isLoading}
        staff={staff}
        pagination={pagination}
        page={page}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onPageChange={setPage}
        onImportClick={() => setImportOpen(true)}
        onAddClick={() => {
          setEditing(null);
          setForm(EMPTY_STAFF_FORM);
          setFormOpen(true);
        }}
        onEdit={async (row) => {
          try {
            const detail = await getStaff(row.id);
            setEditing(detail);
            setForm(staffToForm(detail));
            setFormOpen(true);
          } catch (error) {
            notifyError(getErrorMessage(error, "Failed to load staff"));
          }
        }}
        onDelete={setDeleteId}
      />

      <StaffFormDialog
        open={formOpen}
        editing={editing}
        form={form}
        onFormChange={setForm}
        onEditingUserUpdated={(user) =>
          setEditing((prev) => (prev ? { ...prev, user } : prev))
        }
        roles={roles}
        hubsQuery={hubsQuery}
        loading={createMutation.isPending || updateMutation.isPending}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete staff?"
        destructive
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
      />

      <StaffImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}