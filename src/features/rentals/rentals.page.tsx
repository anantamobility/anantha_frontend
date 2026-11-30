import { useState, type FormEvent } from "react";
import { useDeploymentMutations } from "@/features/deployments/hooks/useDeploymentMutations";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { emptyToNull } from "@/features/shared/utils/formValues";
import { RentalCloseDialog } from "./components/RentalCloseDialog";
import { RentalDetailDialog } from "./components/RentalDetailDialog";
import { RentalFormDialog } from "./components/RentalFormDialog";
import { RentalsTableSection } from "./components/RentalsTableSection";
import { EMPTY_CREATE, type RentalCreateFormState } from "./constants";
import { useRentalDetailQueries } from "./hooks/useRentalDetailQueries";
import { useRentalFormLookups } from "./hooks/useRentalFormLookups";
import { useRentalMutations } from "./hooks/useRentalMutations";
import { useRentalsListQuery } from "./hooks/useRentalsQuery";

export default function RentalsPage() {
  const { canWrite } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<RentalCreateFormState>(EMPTY_CREATE);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [closeId, setCloseId] = useState<string | null>(null);

  const listQuery = useRentalsListQuery(page, 20, search);
  const detailQueries = useRentalDetailQueries(detailId);
  // Why: create form and detail deploy dialogs both need hub/vehicle lists.
  const { clientsQuery, hubsQuery, ridersQuery, vehiclesQuery } =
    useRentalFormLookups(formOpen || !!detailId);
  const {
    createMutation,
    closeMutation,
    generateDuesMutation,
    receiveDepositMutation,
    refundDepositMutation,
  } = useRentalMutations();
  const { deployOutMutation, deployInMutation } = useDeploymentMutations();

  const rentals = listQuery.data?.rentals ?? [];
  const pagination = listQuery.data?.pagination;

  const submitCreate = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      rentalType: form.rentalType,
      b2cMode: form.rentalType === "B2C" ? form.b2cMode : null,
      b2bRiderMgmt: form.rentalType === "B2B" ? form.b2bRiderMgmt : null,
      clientId: form.clientId,
      riderId:
        form.rentalType === "B2C"
          ? form.riderId
          : emptyToNull(form.riderId) || null,
      hubId: form.hubId,
      vehicleId: form.vehicleId,
      startDate: form.startDate,
      expectedEndDate: emptyToNull(form.expectedEndDate),
      collectionPeriod: form.collectionPeriod,
      securityDepositAmount: form.securityDepositAmount.trim() || "0",
      manualPricing: {
        dailyRate: form.dailyRate.trim(),
        weeklyRate: emptyToNull(form.weeklyRate),
        fortnightlyRate: emptyToNull(form.fortnightlyRate),
        monthlyRate: emptyToNull(form.monthlyRate),
        securityDeposit: emptyToNull(form.securityDepositAmount),
      },
      notes: emptyToNull(form.notes),
    };
    try {
      await createMutation.mutateAsync(payload);
      setFormOpen(false);
      setForm(EMPTY_CREATE);
    } catch {
      // onError already notifies; avoid uncaught promise in the console
    }
  };

  return (
    <div>
      <RentalsTableSection
        canWrite={canWrite}
        isLoading={listQuery.isLoading}
        rentals={rentals}
        pagination={pagination}
        page={page}
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onPageChange={setPage}
        onCreateClick={() => {
          setForm(EMPTY_CREATE);
          setFormOpen(true);
        }}
        onOpenDetail={setDetailId}
        onCloseRental={setCloseId}
      />

      <RentalFormDialog
        open={formOpen}
        form={form}
        setForm={setForm}
        clientsQuery={clientsQuery}
        hubsQuery={hubsQuery}
        ridersQuery={ridersQuery}
        vehiclesQuery={vehiclesQuery}
        loading={createMutation.isPending}
        onClose={() => setFormOpen(false)}
        onSubmit={submitCreate}
      />

      <RentalDetailDialog
        detailId={detailId}
        canWrite={canWrite}
        queries={detailQueries}
        hubsQuery={hubsQuery}
        vehiclesQuery={vehiclesQuery}
        generateDuesMutation={generateDuesMutation}
        receiveDepositMutation={receiveDepositMutation}
        refundDepositMutation={refundDepositMutation}
        deployOutMutation={deployOutMutation}
        deployInMutation={deployInMutation}
        onClose={() => setDetailId(null)}
      />

      <RentalCloseDialog
        rentalId={closeId}
        loading={closeMutation.isPending}
        onCancel={() => setCloseId(null)}
        onConfirm={async () => {
          if (!closeId) return;
          await closeMutation.mutateAsync({ id: closeId });
          setCloseId(null);
          if (detailId === closeId) setDetailId(null);
        }}
      />
    </div>
  );
}