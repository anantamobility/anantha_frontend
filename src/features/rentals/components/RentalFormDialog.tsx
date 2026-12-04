import type { FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Client, Hub, RateCard, Rider, Vehicle } from "@/features/shared/entities";
import { formatMoney } from "@/features/shared/utils/money";
import type { RentalCreateFormState } from "../constants";

type Props = {
  open: boolean;
  form: RentalCreateFormState;
  setForm: React.Dispatch<React.SetStateAction<RentalCreateFormState>>;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FormEvent) => void;
  clients: Client[];
  hubs: Hub[];
  riders: Rider[];
  vehicles: Vehicle[];
  rateCards: RateCard[];
  clientsLoading: boolean;
  hubsLoading: boolean;
  ridersLoading: boolean;
  vehiclesLoading: boolean;
  rateCardsLoading: boolean;
  isPending: boolean;
};

function classificationLabel(form: RentalCreateFormState) {
  if (form.rentalType === "B2C") {
    return `B2C · ${form.b2cMode === "INDIVIDUAL_RIDER" ? "Individual" : "AML rider"}`;
  }
  return `B2B · ${form.b2bRiderMgmt === "AML_MANAGED" ? "AML managed" : "Client managed"}`;
}

export function RentalFormDialog({
  open,
  form,
  setForm,
  onOpenChange,
  onSubmit,
  clients,
  hubs,
  riders,
  vehicles,
  rateCards,
  clientsLoading,
  hubsLoading,
  ridersLoading,
  vehiclesLoading,
  rateCardsLoading,
  isPending,
}: Props) {
  const selectedRider = riders.find((r) => r.id === form.riderId) ?? null;
  const selectedClient =
    clients.find((c) => c.id === form.clientId) ?? null;
  const selectedRateCard =
    rateCards.find((c) => c.id === form.rateCardId) ?? null;

  const riderLocked = Boolean(selectedRider);
  const needsRider = form.rentalType === "B2C";

  const idleVehicles = vehicles.filter((v) => v.status === "IDLE");
  const matchingRateCards = rateCards.filter(
    (c) =>
      c.isActive !== false &&
      (!form.rentalType || c.rentalType === form.rentalType),
  );

  function applyRider(riderId: string) {
    if (!riderId) {
      setForm((prev) => ({
        ...prev,
        riderId: "",
      }));
      return;
    }
    const rider = riders.find((r) => r.id === riderId);
    if (!rider) {
      setForm((prev) => ({ ...prev, riderId }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      riderId: rider.id,
      rentalType: rider.rentalType,
      b2cMode:
        rider.rentalType === "B2C"
          ? (rider.b2cMode ?? "AML_RIDER")
          : prev.b2cMode,
      b2bRiderMgmt:
        rider.rentalType === "B2B"
          ? (rider.b2bRiderMgmt ?? "CLIENT_MANAGED")
          : prev.b2bRiderMgmt,
      clientId: rider.clientId ?? prev.clientId,
      // Why: rate card must match rental type; clear when type changes.
      rateCardId:
        prev.rateCardId &&
        rateCards.find((c) => c.id === prev.rateCardId)?.rentalType ===
          rider.rentalType
          ? prev.rateCardId
          : "",
    }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create rental</DialogTitle>
          <DialogDescription>
            Pick rider (or B2B without rider), hub, idle vehicle, and rate card.
            Period, rates, and deposit come from the rate card.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4 py-2">
          <div className="space-y-2">
            <Label>Rider</Label>
            <Select
              value={form.riderId || undefined}
              onValueChange={applyRider}
              disabled={ridersLoading}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    ridersLoading
                      ? "Loading riders…"
                      : needsRider
                        ? "Select rider"
                        : "Optional — or leave empty for B2B"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {riders.map((rider) => (
                  <SelectItem key={rider.id} value={rider.id}>
                    {rider.fullName}
                    {rider.user?.phoneNumber
                      ? ` · ${rider.user.phoneNumber}`
                      : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.riderId ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-auto px-0 text-xs text-muted-foreground"
                onClick={() => applyRider("")}
              >
                Clear rider
              </Button>
            ) : null}
          </div>

          {riderLocked ? (
            <div className="space-y-2 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <p className="font-medium">{classificationLabel(form)}</p>
              <p className="text-muted-foreground">
                Client:{" "}
                {selectedClient?.name ?? (form.clientId || "—")}
              </p>
              <p className="text-xs text-muted-foreground">
                Classification comes from the rider. Change it on Riders, not
                here.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Rental type</Label>
                <Select
                  value={form.rentalType}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      rentalType: value as "B2C" | "B2B",
                      rateCardId: "",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="B2C">B2C</SelectItem>
                    <SelectItem value="B2B">B2B</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.rentalType === "B2C" ? (
                <div className="space-y-2">
                  <Label>B2C mode</Label>
                  <Select
                    value={form.b2cMode}
                    onValueChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        b2cMode: value as "AML_RIDER" | "INDIVIDUAL_RIDER",
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AML_RIDER">AML rider</SelectItem>
                      <SelectItem value="INDIVIDUAL_RIDER">
                        Individual rider
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>B2B rider management</Label>
                  <Select
                    value={form.b2bRiderMgmt}
                    onValueChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        b2bRiderMgmt: value as
                          | "CLIENT_MANAGED"
                          | "AML_MANAGED",
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CLIENT_MANAGED">
                        Client managed
                      </SelectItem>
                      <SelectItem value="AML_MANAGED">AML managed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label>Client</Label>
                <Select
                  value={form.clientId || undefined}
                  onValueChange={(value) =>
                    setForm((prev) => ({ ...prev, clientId: value }))
                  }
                  disabled={clientsLoading}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        clientsLoading ? "Loading clients…" : "Select client"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label>Hub</Label>
            <Select
              value={form.hubId || undefined}
              onValueChange={(value) =>
                setForm((prev) => ({ ...prev, hubId: value }))
              }
              disabled={hubsLoading}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={hubsLoading ? "Loading hubs…" : "Select hub"}
                />
              </SelectTrigger>
              <SelectContent>
                {hubs.map((hub) => (
                  <SelectItem key={hub.id} value={hub.id}>
                    {hub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Vehicle (IDLE)</Label>
            <Select
              value={form.vehicleId || undefined}
              onValueChange={(value) =>
                setForm((prev) => ({ ...prev, vehicleId: value }))
              }
              disabled={vehiclesLoading}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    vehiclesLoading
                      ? "Loading vehicles…"
                      : idleVehicles.length
                        ? "Select idle vehicle"
                        : "No idle vehicles"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {idleVehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.registrationNumber}
                    {vehicle.model ? ` · ${vehicle.model}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Assigned on create. Deploy-out is for later reassignment from
              detail.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Rate card</Label>
            <Select
              value={form.rateCardId || undefined}
              onValueChange={(value) =>
                setForm((prev) => ({ ...prev, rateCardId: value }))
              }
              disabled={rateCardsLoading || !form.rentalType}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    rateCardsLoading
                      ? "Loading rate cards…"
                      : matchingRateCards.length
                        ? "Select rate card"
                        : "No matching rate cards"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {matchingRateCards.map((card) => (
                  <SelectItem key={card.id} value={card.id}>
                    {card.name} · {card.collectionPeriod ?? "WEEKLY"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedRateCard ? (
              <div className="rounded-md border px-3 py-2 text-xs text-muted-foreground">
                <p>
                  Period: {selectedRateCard.collectionPeriod ?? "WEEKLY"} ·
                  Deposit: {formatMoney(selectedRateCard.securityDeposit)}
                </p>
                <p>
                  Daily {formatMoney(selectedRateCard.dailyRate)} · Weekly{" "}
                  {formatMoney(selectedRateCard.weeklyRate)} · Monthly{" "}
                  {formatMoney(selectedRateCard.monthlyRate)}
                </p>
              </div>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="rental-start">Start date</Label>
            <Input
              id="rental-start"
              type="date"
              value={form.startDate}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  startDate: event.target.value,
                }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rental-notes">Notes</Label>
            <Input
              id="rental-notes"
              value={form.notes}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, notes: event.target.value }))
              }
              placeholder="Optional"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating…" : "Create rental"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
