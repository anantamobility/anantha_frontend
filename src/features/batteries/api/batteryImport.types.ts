export type BatteryImportRow = Record<string, string | boolean | null>;

export type BatteryImportValidateRowResult = {
  rowIndex: number;
  ok: boolean;
  errors: string[];
};

export type BatteryImportValidateResponse = {
  summary: {
    total: number;
    valid: number;
    invalid: number;
  };
  results: BatteryImportValidateRowResult[];
};

export type BatteryImportCommitRowResult = {
  rowIndex: number;
  ok: boolean;
  id?: string;
  batteryNumber?: string;
  errors?: string[];
};

export type BatteryImportCommitResponse = {
  summary: {
    total: number;
    created: number;
    failed: number;
  };
  results: BatteryImportCommitRowResult[];
};
