import { cn } from "@/features/shared/utils/cn";
import { REPORT_TYPES, type ReportTypeId } from "../constants";

type ReportTypeTabsProps = {
  value: ReportTypeId;
  onChange: (type: ReportTypeId) => void;
};

export function ReportTypeTabs({ value, onChange }: ReportTypeTabsProps) {
  return (
    <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
      {REPORT_TYPES.map((type) => (
        <button
          key={type.id}
          type="button"
          onClick={() => onChange(type.id)}
          className={cn(
            "rounded-md px-3 py-1.5 text-xs font-medium transition",
            value === type.id
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {type.label}
        </button>
      ))}
    </div>
  );
}
