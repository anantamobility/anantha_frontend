import { emptyToNull } from "@/features/shared/utils/formValues";
import type {
  Battery,
  BatteryCreatePayload,
  BatteryUpdatePayload,
} from "./api/batteries.api";

export type BatteryFormState = {
  batteryNumber: string;
  brand: string;
  modelNumber: string;
  isActive: boolean;
};

export const EMPTY_BATTERY_FORM: BatteryFormState = {
  batteryNumber: "",
  brand: "",
  modelNumber: "",
  isActive: true,
};

export function batteryToForm(battery: Battery): BatteryFormState {
  return {
    batteryNumber: battery.batteryNumber,
    brand: battery.brand ?? "",
    modelNumber: battery.modelNumber ?? "",
    isActive: battery.isActive,
  };
}

export function batteryFormToCreatePayload(
  form: BatteryFormState,
): BatteryCreatePayload {
  return {
    batteryNumber: form.batteryNumber.trim(),
    brand: emptyToNull(form.brand),
    modelNumber: emptyToNull(form.modelNumber),
    isActive: form.isActive,
  };
}

export function batteryFormToUpdatePayload(
  form: BatteryFormState,
): BatteryUpdatePayload {
  return {
    brand: emptyToNull(form.brand),
    modelNumber: emptyToNull(form.modelNumber),
    isActive: form.isActive,
  };
}
