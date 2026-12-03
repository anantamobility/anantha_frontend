type FormActionsProps = {
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  destructive?: boolean;
};

export function FormActions({
  onCancel,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  loading = false,
  disabled = false,
  destructive = false,
}: FormActionsProps) {
  return (
    <>
      <button
        type="button"
        onClick={onCancel}
        disabled={loading}
        className="btn-secondary disabled:opacity-60"
      >
        {cancelLabel}
      </button>
      <button
        type="submit"
        disabled={loading || disabled}
        className={
          destructive
            ? "btn-destructive disabled:opacity-60"
            : "btn-primary disabled:opacity-60"
        }
      >
        {loading ? "Saving…" : submitLabel}
      </button>
    </>
  );
}
