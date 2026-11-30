import { ConfirmDialog } from "@/features/shared/components/common";

type RentalCloseDialogProps = {
  rentalId: string | null;
  loading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function RentalCloseDialog({
  rentalId,
  loading,
  onCancel,
  onConfirm,
}: RentalCloseDialogProps) {
  return (
    <ConfirmDialog
      open={!!rentalId}
      title="Close rental?"
      description="Closes an ACTIVE rental. Deploy the vehicle in first if one is still assigned."
      loading={loading}
      destructive
      confirmLabel="Close rental"
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}