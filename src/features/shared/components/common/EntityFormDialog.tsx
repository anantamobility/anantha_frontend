import type { ReactNode } from "react";

type EntityFormDialogProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
};

export function EntityFormDialog({
  open,
  title,
  children,
  onClose,
  footer,
}: EntityFormDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="entity-dialog-title"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-lg border border-border bg-card p-5 shadow-lg sm:rounded-lg"
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <h2
            id="entity-dialog-title"
            className="text-section text-foreground sm:text-base"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-sm text-muted-foreground transition-ui hover:bg-muted hover:text-foreground"
          >
            Close
          </button>
        </div>
        {children}
        {footer ? (
          <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
