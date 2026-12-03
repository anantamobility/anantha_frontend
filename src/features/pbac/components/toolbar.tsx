import { Loader2, Pencil, Plus, Save } from "lucide-react";

type ToolbarProps = {
  saving: boolean;
  canWrite: boolean;
  renameDisabled?: boolean;
  onAddRole: () => void;
  onRenameRole: () => void;
  onSave: () => void;
};

export default function Toolbar({
  saving,
  canWrite,
  renameDisabled = false,
  onAddRole,
  onRenameRole,
  onSave,
}: ToolbarProps) {
  if (!canWrite) return null;

  return (
    <div className="mb-6 flex justify-end gap-2 max-md:flex-col max-md:items-stretch">
      <button type="button" onClick={onAddRole} className="btn-secondary gap-2">
        <Plus size={16} />
        Add Role
      </button>
      <button
        type="button"
        onClick={onRenameRole}
        disabled={renameDisabled}
        className="btn-secondary gap-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Pencil size={16} />
        Rename
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="btn-primary gap-2 disabled:opacity-50"
      >
        {saving ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Save size={16} />
        )}
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
