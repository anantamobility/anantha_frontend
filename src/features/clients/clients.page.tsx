import { useState } from "react";
import type { Client, ClientContract } from "@/features/shared/entities";
import { useHubsQuery } from "@/features/shared/entities";
import { ConfirmDialog } from "@/features/shared/components/common";
import { useRbac } from "@/features/shared/hooks/useRbac";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import {
  emptyToNull,
  isExactTenDigitPhone,
  isValidBusinessCode,
} from "@/features/shared/utils/formValues";
import { getClient } from "./api/clients.api";
import { useClientsListQuery } from "./hooks/useClientsQuery";
import { useClientMutations } from "./hooks/useClientMutations";
import { useClientDetail } from "./hooks/useClientDetail";
import { EMPTY_CLIENT, EMPTY_CONTRACT, type ClientFormState } from "./constants";
import { ClientsTableSection } from "./components/ClientsTableSection";
import { ClientFormDialog } from "./components/ClientFormDialog";
import { ClientDetailPanel } from "./components/ClientDetailPanel";
import {
  buildContractPayload,
  ClientContractFormDialog,
  contractToForm,
} from "./components/ClientContractFormDialog";

export default function ClientsPage() {
  const { canWrite } = useRbac();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [form, setForm] = useState<ClientFormState>(EMPTY_CLIENT);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [contractOpen, setContractOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<ClientContract | null>(
    null,
  );
  const [contractForm, setContractForm] = useState(EMPTY_CONTRACT);

  const listQuery = useClientsListQuery(page, 20, search);
  const hubsQuery = useHubsQuery();
  const {
    createMutation,
    updateMutation,
    deleteMutation,
    statusMutation,
    createContractMutation,
    updateContractMutation,
  } = useClientMutations();

  const {
    detailOpen,
    detail,
    detailLoading,
    detailDues,
    detailCollections,
    financeLoading,
    openDetail,
    reloadDetail,
    closeDetail,
  } = useClientDetail();

  const hubs = hubsQuery.data?.hubs ?? [];

  const openEditClient = async (row: Client) => {
    try {
      const client = await getClient(row.id);
      setEditing(client);
      setForm({
        clientCode: client.clientCode ?? "",
        name: client.name,
        companyName: client.companyName ?? "",
        contactPerson: client.contactPerson ?? "",
        email: client.email ?? "",
        phoneNumber: client.phoneNumber ?? "",
        isActive: client.isActive,
      });
      setFormOpen(true);
    } catch (error) {
      notifyError(getErrorMessage(error, "Failed to load client"));
    }
  };

  const closeClientForm = () => {
    setFormOpen(false);
    setEditing(null);
    setForm(EMPTY_CLIENT);
  };

  const submitClient = async () => {
    if (form.phoneNumber.trim() && !isExactTenDigitPhone(form.phoneNumber)) {
      notifyError("Phone number must be exactly 10 digits");
      return;
    }
    if (
      !editing &&
      form.clientCode.trim() &&
      !isValidBusinessCode(form.clientCode)
    ) {
      notifyError(
        "Client code may only contain letters, digits, hyphen, and underscore",
      );
      return;
    }
    const payload = {
      name: form.name.trim(),
      companyName: emptyToNull(form.companyName),
      contactPerson: emptyToNull(form.contactPerson),
      email: emptyToNull(form.email),
      phoneNumber: emptyToNull(form.phoneNumber),
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, payload });
      } else {
        await createMutation.mutateAsync({
          ...payload,
          clientCode: form.clientCode.trim() || undefined,
          isActive: form.isActive,
        });
      }
      const editedId = editing?.id;
      setFormOpen(false);
      setEditing(null);
      setForm(EMPTY_CLIENT);
      if (editedId && detail?.id === editedId) {
        await reloadDetail(editedId);
      }
    } catch {
      // mutation notifies
    }
  };

  const closeContractForm = () => {
    setContractOpen(false);
    setEditingContract(null);
    setContractForm(EMPTY_CONTRACT);
  };

  const submitContract = async () => {
    if (!detail) return;
    const payload = buildContractPayload(contractForm);
    if (!payload.vehicleModels.length) {
      notifyError("Add at least one vehicle model");
      return;
    }
    if (!Number.isFinite(payload.vehicleCount) || payload.vehicleCount < 1) {
      notifyError("Vehicle count must be greater than 0");
      return;
    }

    try {
      if (editingContract) {
        const { contractNumber: _ignored, ...updatePayload } = payload;
        await updateContractMutation.mutateAsync({
          clientId: detail.id,
          contractId: editingContract.id,
          payload: updatePayload,
        });
      } else {
        await createContractMutation.mutateAsync({
          clientId: detail.id,
          payload,
        });
      }
      setContractOpen(false);
      setEditingContract(null);
      setContractForm(EMPTY_CONTRACT);
      await reloadDetail(detail.id);
    } catch {
      // mutation notifies
    }
  };

  return (
    <div>
      <ClientsTableSection
        canWrite={canWrite}
        page={page}
        onPageChange={setPage}
        search={search}
        onSearchChange={setSearch}
        listQuery={listQuery}
        onAddClient={() => {
          setEditing(null);
          setForm(EMPTY_CLIENT);
          setFormOpen(true);
        }}
        onOpenDetail={openDetail}
        onEditClient={openEditClient}
        onDeleteRequest={setDeleteId}
        statusMutation={statusMutation}
      />

      <ClientFormDialog
        open={formOpen}
        editing={editing}
        form={form}
        setForm={setForm}
        onClose={closeClientForm}
        onSubmit={submitClient}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <ClientDetailPanel
        open={detailOpen}
        onClose={closeDetail}
        detailLoading={detailLoading}
        detail={detail}
        canWrite={canWrite}
        detailDues={detailDues}
        detailCollections={detailCollections}
        financeLoading={financeLoading}
        onAddContract={() => {
          setEditingContract(null);
          setContractForm(EMPTY_CONTRACT);
          setContractOpen(true);
        }}
        onEditContract={(contract) => {
          setEditingContract(contract);
          setContractForm(contractToForm(contract));
          setContractOpen(true);
        }}
      />

      <ClientContractFormDialog
        open={contractOpen}
        editingContract={editingContract}
        contractForm={contractForm}
        setContractForm={setContractForm}
        hubs={hubs}
        onClose={closeContractForm}
        onSubmit={submitContract}
        loading={
          createContractMutation.isPending || updateContractMutation.isPending
        }
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete client?"
        destructive
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteMutation.mutateAsync(deleteId);
          setDeleteId(null);
          if (detail?.id === deleteId) {
            closeDetail();
          }
        }}
      />
    </div>
  );
}