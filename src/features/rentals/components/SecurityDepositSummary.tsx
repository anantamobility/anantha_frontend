import { StatusBadge } from "@/features/shared/components/common";
import { formatMoney } from "@/features/shared/utils/money";
import type { RentalDepositView } from "../api/rentals.api";
import { depositRemaining, depositStatusHelp } from "../utils";

type SecurityDepositSummaryProps = {
  view: RentalDepositView;
};

function SummaryItem({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-md border border-border/70 bg-card px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function SecurityDepositSummary({ view }: SecurityDepositSummaryProps) {
  const remaining = depositRemaining(
    view.deposit.amountRequired,
    view.balance,
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={view.deposit.status || "PENDING"} />
        <p className="text-sm text-muted-foreground">
          {depositStatusHelp(view.deposit.status, view)}
        </p>
      </div>

      <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
        <p className="font-medium">How this deposit works</p>
        <p className="mt-1 text-muted-foreground">
          The rider must place {formatMoney(view.deposit.amountRequired)}. Of
          that, {formatMoney(view.deposit.nonRefundableAmount)} stays with the
          company. {formatMoney(view.deposit.refundableAmount)} can be refunded
          later.
          Collected money fills the kept amount first.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <SummaryItem
          label="Required"
          value={formatMoney(view.deposit.amountRequired)}
          hint="Total the rider must place for this deposit."
        />
        <SummaryItem
          label="Held now"
          value={formatMoney(view.balance)}
          hint="What the company currently holds for this rental."
        />
        <SummaryItem
          label="Still to collect"
          value={formatMoney(remaining)}
          hint="Amount needed to reach the required total."
        />
        <SummaryItem
          label="Can refund now"
          value={formatMoney(view.refundable)}
          hint="Only this amount can be refunded or deducted."
        />
        <SummaryItem
          label="Kept now"
          value={formatMoney(view.nonRefundable)}
          hint="Held money that cannot be refunded."
        />
        <SummaryItem
          label="Target split"
          value={`${formatMoney(view.deposit.nonRefundableAmount)} kept · ${formatMoney(view.deposit.refundableAmount)} refundable`}
          hint="The planned split once the full required amount is held."
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Total received {formatMoney(view.totalCredits)}. Total refunded or
        deducted {formatMoney(view.totalDebits)}.
      </p>
    </div>
  );
}
