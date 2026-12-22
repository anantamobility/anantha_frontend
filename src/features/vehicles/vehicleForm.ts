import type { BatteryType, Vehicle } from "@/features/shared/entities";
import {
  emptyToDate,
  emptyToNull,
  emptyToNumber,
  toDateInput,
} from "@/features/shared/utils/formValues";
import { isBatteryType } from "@/features/shared/utils/batteryType";
import type { VehiclePayload } from "./api/vehicles.api";

export type VehicleFormState = {
  registrationNumber: string;
  make: string;
  model: string;
  year: string;
  color: string;
  vin: string;
  acquiredAt: string;
  isActive: boolean;
  batteryType: "" | BatteryType;
  batteryCapacity: string;
  nominalRange: string;
  chargingOptions: string;
  chargerProvided: "" | "true" | "false";
  batteryNumber: string;
  batteryModelNumber: string;
  batteryBrand: string;
  registrationType: string;
  ownershipType: string;
  dateOfPurchase: string;
  dateOfDelivery: string;
  dateOfRegistration: string;
  dateOfOperation: string;
  warrantyStartDate: string;
  warrantyEndDate: string;
  telematicsExpiryDate: string;
  loanProvider: string;
  emiAmount: string;
  tenurePeriod: string;
  emiDueDate: string;
  insurancePolicyNumber: string;
  insuranceProvider: string;
  insurancePolicyType: string;
  insuranceValidFrom: string;
  insuranceValidTo: string;
  insurancePremiumAmount: string;
  insuranceStatus: string;
  insuranceThirdParty: string;
};

export const EMPTY_VEHICLE_FORM: VehicleFormState = {
  registrationNumber: "",
  make: "",
  model: "",
  year: "",
  color: "",
  vin: "",
  acquiredAt: "",
  isActive: true,
  batteryType: "",
  batteryCapacity: "",
  nominalRange: "",
  chargingOptions: "",
  chargerProvided: "",
  batteryNumber: "",
  batteryModelNumber: "",
  batteryBrand: "",
  registrationType: "",
  ownershipType: "",
  dateOfPurchase: "",
  dateOfDelivery: "",
  dateOfRegistration: "",
  dateOfOperation: "",
  warrantyStartDate: "",
  warrantyEndDate: "",
  telematicsExpiryDate: "",
  loanProvider: "",
  emiAmount: "",
  tenurePeriod: "",
  emiDueDate: "",
  insurancePolicyNumber: "",
  insuranceProvider: "",
  insurancePolicyType: "",
  insuranceValidFrom: "",
  insuranceValidTo: "",
  insurancePremiumAmount: "",
  insuranceStatus: "",
  insuranceThirdParty: "",
};

function asBatteryType(
  value: string | null | undefined,
): "" | BatteryType {
  return value && isBatteryType(value) ? value : "";
}

export function vehicleToForm(vehicle: Vehicle): VehicleFormState {
  return {
    registrationNumber: vehicle.registrationNumber,
    make: vehicle.make ?? "",
    model: vehicle.model ?? "",
    year: vehicle.year != null ? String(vehicle.year) : "",
    color: vehicle.color ?? "",
    vin: vehicle.vin ?? "",
    acquiredAt: toDateInput(vehicle.acquiredAt),
    isActive: vehicle.isActive,
    batteryType: asBatteryType(vehicle.batteryType),
    batteryCapacity:
      vehicle.batteryCapacity != null ? String(vehicle.batteryCapacity) : "",
    nominalRange: vehicle.nominalRange != null ? String(vehicle.nominalRange) : "",
    chargingOptions: vehicle.chargingOptions ?? "",
    chargerProvided:
      vehicle.chargerProvided == null
        ? ""
        : vehicle.chargerProvided
          ? "true"
          : "false",
    batteryNumber: vehicle.batteryNumber ?? "",
    batteryModelNumber: vehicle.batteryModelNumber ?? "",
    batteryBrand: vehicle.batteryBrand ?? "",
    registrationType: vehicle.registrationType ?? "",
    ownershipType: vehicle.ownershipType ?? "",
    dateOfPurchase: toDateInput(vehicle.dateOfPurchase),
    dateOfDelivery: toDateInput(vehicle.dateOfDelivery),
    dateOfRegistration: toDateInput(vehicle.dateOfRegistration),
    dateOfOperation: toDateInput(vehicle.dateOfOperation),
    warrantyStartDate: toDateInput(vehicle.warrantyStartDate),
    warrantyEndDate: toDateInput(vehicle.warrantyEndDate),
    telematicsExpiryDate: toDateInput(vehicle.telematicsExpiryDate),
    loanProvider: vehicle.loanProvider ?? "",
    emiAmount: vehicle.emiAmount != null ? String(vehicle.emiAmount) : "",
    tenurePeriod: vehicle.tenurePeriod != null ? String(vehicle.tenurePeriod) : "",
    emiDueDate: toDateInput(vehicle.emiDueDate),
    insurancePolicyNumber: vehicle.insurancePolicyNumber ?? "",
    insuranceProvider: vehicle.insuranceProvider ?? "",
    insurancePolicyType: vehicle.insurancePolicyType ?? "",
    insuranceValidFrom: toDateInput(vehicle.insuranceValidFrom),
    insuranceValidTo: toDateInput(vehicle.insuranceValidTo),
    insurancePremiumAmount:
      vehicle.insurancePremiumAmount != null
        ? String(vehicle.insurancePremiumAmount)
        : "",
    insuranceStatus: vehicle.insuranceStatus ?? "",
    insuranceThirdParty: vehicle.insuranceThirdParty ?? "",
  };
}

export function vehicleFormToPayload(form: VehicleFormState): VehiclePayload {
  if (!isBatteryType(form.batteryType)) {
    throw new Error("batteryType is required");
  }

  return {
    registrationNumber: form.registrationNumber
      .replace(/[\s-]/g, "")
      .toUpperCase(),
    make: emptyToNull(form.make),
    model: emptyToNull(form.model),
    year: emptyToNumber(form.year),
    color: emptyToNull(form.color),
    vin: emptyToNull(form.vin),
    acquiredAt: emptyToDate(form.acquiredAt),
    isActive: form.isActive,
    batteryType: form.batteryType,
    batteryCapacity: emptyToNumber(form.batteryCapacity),
    nominalRange: emptyToNumber(form.nominalRange),
    chargingOptions: emptyToNull(form.chargingOptions),
    chargerProvided:
      form.chargerProvided === ""
        ? null
        : form.chargerProvided === "true",
    batteryNumber: emptyToNull(form.batteryNumber),
    batteryModelNumber: emptyToNull(form.batteryModelNumber),
    batteryBrand: emptyToNull(form.batteryBrand),
    registrationType: emptyToNull(form.registrationType),
    ownershipType: emptyToNull(form.ownershipType),
    dateOfPurchase: emptyToDate(form.dateOfPurchase),
    dateOfDelivery: emptyToDate(form.dateOfDelivery),
    dateOfRegistration: emptyToDate(form.dateOfRegistration),
    dateOfOperation: emptyToDate(form.dateOfOperation),
    warrantyStartDate: emptyToDate(form.warrantyStartDate),
    warrantyEndDate: emptyToDate(form.warrantyEndDate),
    telematicsExpiryDate: emptyToDate(form.telematicsExpiryDate),
    loanProvider: emptyToNull(form.loanProvider),
    emiAmount: emptyToNumber(form.emiAmount),
    tenurePeriod: emptyToNumber(form.tenurePeriod),
    emiDueDate: emptyToDate(form.emiDueDate),
    insurancePolicyNumber: emptyToNull(form.insurancePolicyNumber),
    insuranceProvider: emptyToNull(form.insuranceProvider),
    insurancePolicyType: emptyToNull(form.insurancePolicyType),
    insuranceValidFrom: emptyToDate(form.insuranceValidFrom),
    insuranceValidTo: emptyToDate(form.insuranceValidTo),
    insurancePremiumAmount: emptyToNumber(form.insurancePremiumAmount),
    insuranceStatus: emptyToNull(form.insuranceStatus),
    insuranceThirdParty: emptyToNull(form.insuranceThirdParty),
  };
}
