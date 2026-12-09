import { useState } from "react";
import type { Rider } from "@/features/shared/entities";
import { useClientsQuery, useHubsQuery } from "@/features/shared/entities";
import { ConfirmDialog } from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import {
  addressFromUnknown,
  addressPayload,
  emptyToDate,
  emptyToNull,
  isExactAadhaar,
  isExactTenDigitPhone,
  isValidPan,
  isValidPinCode,
  optionalFormatError,
  toDateInput,
} from "@/features/shared/utils/formValues";
import { getRider, type RiderStatusPayload } from "./api/riders.api";
import { RiderDocsDialog } from "./components/RiderDocsDialog";
import { RiderFormDialog } from "./components/RiderFormDialog";
import { RiderImportDialog } from "./components/RiderImportDialog";
import { RiderStatusDialog } from "./components/RiderStatusDialog";
import { RidersTableSection } from "./components/RidersTableSection";
import {
  EMPTY_RIDER_FORM,
  INITIAL_RIDER_STATUS_FORM,
  type RiderFormState,
} from "./constants";
import { useRidersListQuery } from "./hooks/useRidersQuery";
import { useRiderMutations } from "./hooks/useRiderMutations";

export default function RidersPage() {
  const { canManageMasterData } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<Rider | null>(null);
  const [form, setForm] = useState<RiderFormState>(EMPTY_RIDER_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<Rider | null>(null);
  const [statusForm, setStatusForm] = useState(INITIAL_RIDER_STATUS_FORM);
  const [docsTarget, setDocsTarget] = useState<Rider | null>(null);

  const listQuery = useRidersListQuery(page, 20, search);
  const hubsQuery = useHubsQuery();
  const clientsQuery = useClientsQuery(undefined, form.rentalType === "B2B");
  const {
    createMutation,
    updateMutation,
    deleteMutation,
    statusMutation,
    uploadDocumentMutation,
    deleteDocumentMutation,
  } = useRiderMutations();
  const riders = listQuery.data?.riders ?? [];
  const pagination = listQuery.data?.pagination;

  const riderToForm = (detail: Rider): RiderFormState => ({
    fullName: detail.fullName,
    riderCode: detail.riderCode ?? "",
    phoneNumber: detail.user?.phoneNumber ?? "",
    email: detail.user?.email ?? "",
    dateOfBirth: toDateInput(detail.dateOfBirth),
    gender: (detail.gender as RiderFormState["gender"]) || "",
    emergencyContactName: detail.emergencyContactName ?? "",
    emergencyContactPhone: detail.emergencyContactPhone ?? "",
    aadharNumber: detail.aadharNumber ?? "",
    panNumber: detail.panNumber ?? "",
    licenseNumber: detail.licenseNumber ?? "",
    medicalReportExpiryDate: toDateInput(detail.medicalReportExpiryDate),
    agreementDate: toDateInput(detail.agreementDate),
    policeVerificationValidUpto: toDateInput(detail.policeVerificationValidUpto),
    backgroundVerificationExpiryDate: toDateInput(
      detail.backgroundVerificationExpiryDate,
    ),
    dateOfLastWorkingDay: toDateInput(detail.dateOfLastWorkingDay),
    bankName: detail.bankName ?? "",
    branch: detail.branch ?? "",
    securityDepositAmount:
      detail.securityDepositAmount == null
        ? ""
        : String(detail.securityDepositAmount),
    rentalType: (detail.rentalType as "B2C" | "B2B") || "B2C",
    b2cMode: (detail.b2cMode as RiderFormState["b2cMode"]) || "AML_RIDER",
    b2bRiderMgmt:
      (detail.b2bRiderMgmt as RiderFormState["b2bRiderMgmt"]) || "CLIENT_MANAGED",
    clientId: detail.clientId ?? "",
    hubId: detail.hubId ?? "",
    address: addressFromUnknown(detail.address),
  });

  // Why: riderCode is server-generated; create/update schemas are .strict() and reject it.
  const profilePayload = () => ({
    fullName: form.fullName.trim(),
    dateOfBirth: emptyToDate(form.dateOfBirth),
    gender: form.gender || null,
    address: addressPayload(form.address),
    emergencyContactName: emptyToNull(form.emergencyContactName),
    emergencyContactPhone: emptyToNull(form.emergencyContactPhone),
    aadharNumber: emptyToNull(form.aadharNumber),
    panNumber: emptyToNull(form.panNumber),
    licenseNumber: emptyToNull(form.licenseNumber),
    medicalReportExpiryDate: emptyToDate(form.medicalReportExpiryDate),
    agreementDate: emptyToDate(form.agreementDate),
    policeVerificationValidUpto: emptyToDate(form.policeVerificationValidUpto),
    backgroundVerificationExpiryDate: emptyToDate(
      form.backgroundVerificationExpiryDate,
    ),
    dateOfLastWorkingDay: emptyToDate(form.dateOfLastWorkingDay),
    bankName: emptyToNull(form.bankName),
    branch: emptyToNull(form.branch),
    securityDepositAmount: emptyToNull(form.securityDepositAmount),
    rentalType: form.rentalType,
    b2cMode: form.rentalType === "B2C" ? form.b2cMode : null,
    b2bRiderMgmt: form.rentalType === "B2B" ? form.b2bRiderMgmt : null,
    clientId:
      form.rentalType === "B2B" ? emptyToNull(form.clientId) : null,
    hubId: emptyToNull(form.hubId),
  });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing && !isExactTenDigitPhone(form.phoneNumber)) {
      notifyError("Phone number must be exactly 10 digits");
      return;
    }
    if (
      form.emergencyContactPhone.trim() &&
      !isExactTenDigitPhone(form.emergencyContactPhone)
    ) {
      notifyError("Emergency contact phone must be exactly 10 digits");
      return;
    }
    for (const err of [
      optionalFormatError("Aadhaar", form.aadharNumber, isExactAadhaar),
      optionalFormatError("PAN", form.panNumber, isValidPan),
      optionalFormatError("PIN code", form.address.postalCode, isValidPinCode),
    ]) {
      if (err) {
        notifyError(err);
        return;
      }
    }
    if (editing) {
      await updateMutation.mutateAsync({
        id: editing.id,
        payload: profilePayload(),
      });
    } else {
      await createMutation.mutateAsync({
        ...profilePayload(),
        phoneNumber: form.phoneNumber.trim(),
        email: emptyToNull(form.email),
      });
    }
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_RIDER_FORM);
  };

  return (
    <div>
      <RidersTableSection
        canManageMasterData={canManageMasterData}
        isLoading={listQuery.isLoading}
        riders={riders}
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
          setForm(EMPTY_RIDER_FORM);
          setFormOpen(true);
        }}
        onEdit={async (row) => {
          try {
            const detail = await getRider(row.id);
            setEditing(detail);
            setForm(riderToForm(detail));
            setFormOpen(true);
          } catch (error) {
            notifyError(getErrorMessage(error, "Failed to load rider"));
          }
        }}
        onStatus={(row) => {
          setStatusTarget(row);
          setStatusForm({
            status: row.status as RiderStatusPayload["status"],
            reason: "",
          });
        }}
        onDocs={(row) => setDocsTarget(row)}
        onDelete={setDeleteId}
      />

      <RiderFormDialog
        open={formOpen}
        editing={editing}
        form={form}
        onFormChange={setForm}
        onEditingUserUpdated={(user) =>
          setEditing((prev) => (prev ? { ...prev, user } : prev))
        }
        hubsQuery={hubsQuery}
        clientsQuery={clientsQuery}
        loading={createMutation.isPending || updateMutation.isPending}
        onClose={() => setFormOpen(false)}
        onSubmit={onSubmit}
      />

      <RiderStatusDialog
        target={statusTarget}
        statusForm={statusForm}
        onStatusFormChange={setStatusForm}
        loading={statusMutation.isPending}
        onClose={() => setStatusTarget(null)}
        onSubmit={async (event) => {
          event.preventDefault();
          if (!statusTarget) return;
          await statusMutation.mutateAsync({
            id: statusTarget.id,
            payload: {
              status: statusForm.status,
              reason: statusForm.reason.trim() || undefined,
            },
          });
          setStatusTarget(null);
        }}
      />

      <RiderDocsDialog
        target={docsTarget}
        onClose={() => setDocsTarget(null)}
        uploadDocumentMutation={uploadDocumentMutation}
        deleteDocumentMutation={deleteDocumentMutation}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete rider?"
        destructive
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
        }}
      />

      <RiderImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </div>
  );
}