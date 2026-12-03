import { Loader2, X } from "lucide-react";
import { inputClass } from "@/features/shared/components/common";

type RoleNameModalProps = {
  open: boolean;
  title: string;
  submitLabel: string;
  submittingLabel: string;
  roleName: string;
  submitting: boolean;
  onRoleNameChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export default function RoleNameModal({
  open,
  title,
  submitLabel,
  submittingLabel,
  roleName,
  submitting,
  onRoleNameChange,
  onClose,
  onSubmit,
}: RoleNameModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-t-lg border border-border bg-card p-5 shadow-lg sm:rounded-lg">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-section text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground transition-ui hover:bg-muted hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-5">
          <label className="mb-1.5 block text-label text-foreground">
            Role Name
          </label>
          <input
            type="text"
            value={roleName}
            onChange={(e) => onRoleNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSubmit();
            }}
            placeholder="e.g., Supervisor, Analyst"
            className={inputClass}
            autoFocus
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn-secondary disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={submitting}
            className="btn-primary gap-2 disabled:opacity-50"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
            {submitting ? submittingLabel : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
