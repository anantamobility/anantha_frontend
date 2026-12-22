import { useEffect, useState, type FormEvent } from "react";
import { useDeploymentMutations } from "@/features/deployments/hooks/useDeploymentMutations";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { emptyToNull } from "@/features/shared/utils/formValues";
import { notifyError } from "@/features/shared/utils/notify";
import { RentalCloseDialog } from "./components/RentalCloseDialog";
import { RentalDetailDialog } from "./components/RentalDetailDialog";
import { RentalFormDialog } from "./components/RentalFormDialog";
import { RentalsTableSection } from "./components/RentalsTableSection";
import { EMPTY_CREATE, type RentalCreateFormState } from "./constants";
import { useRentalDetailQueries } from "./hooks/useRentalDetailQueries";
import { useRentalFormLookups } from "./hooks/useRentalFormLookups";
import { useRentalMutations } from "./hooks/useRentalMutations";
import {
  useRentalsListQuery,
  useRiderDepositQuery,
} from "./hooks/useRentalsQuery";
import { depositRemaining, moneyNumber } from "./utils";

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
  const { clientsQuery, hubsQuery, ridersQuery, rateCardsQuery } =
    useRentalFormLookups(formOpen);
  const riderDepositQuery = useRiderDepositQuery(
    formOpen && form.riderId ? form.riderId : null,
  );
  const {
    createMutation,
    shortfallMutation,
    closeMutation,
    generateDuesMutation,
    waiverMutation,
    createCollectionMutation,
    receiveDepositMutation,
    refundDepositMutation,
  } = useRentalMutations();
  const { deployOutMutation, deployInMutation } = useDeploymentMutations();

  const rentals = listQuery.data?.rentals ?? [];
  const pagination = listQuery.data?.pagination;
  const remaining =
    riderDepositQuery.data != null
      ? depositRemaining(
          riderDepositQuery.data.deposit.amountRequired,
          riderDepositQuery.data.balance,
        )
      : null;

  useEffect(() => {
    if (!formOpen || remaining == null) return;
    setForm((prev) => {
      if (prev.depositAmount !== "") return prev;
      return { ...prev, depositAmount: remaining.toFixed(2) };
    });
  }, [formOpen, form.riderId, remaining]);

  const submitCreate = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.riderId.trim()) {
      notifyError("Rider is required");
      return;
    }
    const selectedRider = ridersQuery.data?.riders?.find(
      (rider) => rider.id === form.riderId,
    );
    const requiredDeposit = Number(selectedRider?.securityDepositAmount ?? 0);
    if (!Number.isFinite(requiredDeposit) || requiredDeposit <= 0) {
      notifyError(
        "Rider has no security deposit set; set it before creating a rental",
      );
      return;
    }
    if (form.rentalType === "B2B" && !form.clientId.trim()) {
      notifyError("Client is required for B2B rentals");
      return;
    }
    if (remaining == null) {
      notifyError("Load the rider deposit before creating a rental");
      return;
    }

    const receivedNow = moneyNumber(form.depositAmount);
    if (receivedNow < 0) {
      notifyError("Deposit amount cannot be negative");
      return;
    }
    if (receivedNow > remaining) {
      notifyError("Security deposit receipt exceeds the remaining deposit amount");
      return;
    }
    if (receivedNow > 0 && !form.depositPaymentMethod) {
      notifyError("Payment method is required when a deposit amount is received");
      return;
    }

    const payload = {
      rentalType: form.rentalType,
      b2cMode: form.rentalType === "B2C" ? form.b2cMode : null,
      b2bRiderMgmt: form.rentalType === "B2B" ? form.b2bRiderMgmt : null,
      // Why: B2C must not send a client UUID — BE rejects clientId on B2C.
      clientId:
        form.rentalType === "B2B" ? emptyToNull(form.clientId) : null,
      riderId: form.riderId,
      hubId: form.hubId,
      rateCardId: form.rateCardId,
      startDate: form.startDate,
      notes: emptyToNull(form.notes),
      deposit: {
        amount: receivedNow.toFixed(2),
        ...(receivedNow > 0
          ? { paymentMethod: form.depositPaymentMethod }
          : {}),
        payerType:
          form.rentalType === "B2B" ? form.depositPayerType : ("RIDER" as const),
        reference: emptyToNull(form.depositReference),
      },
    };

    try {
      if (receivedNow < remaining) {
        await shortfallMutation.mutateAsync({
          ...payload,
          reason: emptyToNull(form.depositReason) ?? undefined,
        });
        setFormOpen(false);
        setForm(EMPTY_CREATE);
        return;
      }

      const rental = await createMutation.mutateAsync(payload);
      setFormOpen(false);
      setForm(EMPTY_CREATE);
      setDetailId(rental.id);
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
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setForm(EMPTY_CREATE);
        }}
        onSubmit={submitCreate}
        clients={clientsQuery.data?.clients ?? []}
        hubs={hubsQuery.data?.hubs ?? []}
        riders={ridersQuery.data?.riders ?? []}
        rateCards={rateCardsQuery.data?.rateCards ?? []}
        clientsLoading={clientsQuery.isLoading}
        hubsLoading={hubsQuery.isLoading}
        ridersLoading={ridersQuery.isLoading}
        rateCardsLoading={rateCardsQuery.isLoading}
        depositRequired={riderDepositQuery.data?.deposit.amountRequired ?? null}
        depositBalance={riderDepositQuery.data?.balance ?? null}
        depositRemainingAmount={remaining}
        depositLoading={Boolean(form.riderId) && riderDepositQuery.isLoading}
        depositError={Boolean(form.riderId) && riderDepositQuery.isError}
        isPending={createMutation.isPending || shortfallMutation.isPending}
      />

      <RentalDetailDialog
        detailId={detailId}
        canWrite={canWrite}
        queries={detailQueries}
        generateDuesMutation={generateDuesMutation}
        waiverMutation={waiverMutation}
        createCollectionMutation={createCollectionMutation}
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
        onConfirm={async (payload) => {
          if (!closeId) return;
          await closeMutation.mutateAsync({ id: closeId, payload });
          setCloseId(null);
          if (detailId === closeId) setDetailId(null);
        }}
      />
    </div>
  );
}
