import { useRef, useState } from "react";
import { EntityFormDialog } from "@/features/shared/components/common";
import { getErrorMessage } from "@/features/shared/api/client";
import { importSchemaErrorResult } from "@/features/shared/utils/importRows";
import { notifyError } from "@/features/shared/utils/notify";
import type {
  BatteryImportCommitResponse,
  BatteryImportRow,
  BatteryImportValidateResponse,
} from "../api/batteryImport.types";
import {
  downloadBatteryImportTemplateCsv,
  downloadBatteryImportTemplateXlsx,
} from "../import/downloadBatteryImportTemplate";
import {
  getBatteryImportAcceptTypes,
  parseBatteryImportFile,
} from "../import/parseBatteryImportFile";
import { BATTERY_IMPORT_COLUMNS } from "../import/batteryImportColumns";
import { useBatteryImportMutations } from "../hooks/useBatteryImportMutations";

type BatteryImportDialogProps = {
  open: boolean;
  onClose: () => void;
};

function resetFileInput(input: HTMLInputElement | null) {
  if (input) input.value = "";
}

export function BatteryImportDialog({ open, onClose }: BatteryImportDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { validateMutation, importMutation } = useBatteryImportMutations();

  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<BatteryImportRow[]>([]);
  const [validateResult, setValidateResult] =
    useState<BatteryImportValidateResponse | null>(null);
  const [importResult, setImportResult] =
    useState<BatteryImportCommitResponse | null>(null);
  const [parsing, setParsing] = useState(false);

  const busy =
    parsing || validateMutation.isPending || importMutation.isPending;

  const resetState = () => {
    setFileName(null);
    setRows([]);
    setValidateResult(null);
    setImportResult(null);
    setParsing(false);
    resetFileInput(fileInputRef.current);
  };

  const handleClose = () => {
    if (busy) return;
    resetState();
    onClose();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setParsing(true);
    setImportResult(null);
    setValidateResult(null);

    try {
      const parsed = await parseBatteryImportFile(file);
      if (parsed.length === 0) {
        throw new Error("No data rows found in the file.");
      }
      if (parsed.length > 500) {
        throw new Error("Import is limited to 500 rows per file.");
      }

      setFileName(file.name);
      setRows(parsed);

      try {
        setValidateResult(await validateMutation.mutateAsync(parsed));
      } catch (error) {
        const schemaResult = importSchemaErrorResult(
          getErrorMessage(error, ""),
          BATTERY_IMPORT_COLUMNS,
          parsed.length,
        );
        if (!schemaResult) throw error;
        setValidateResult(schemaResult);
      }
    } catch (error) {
      setFileName(null);
      setRows([]);
      setValidateResult(null);
      notifyError(getErrorMessage(error, "Failed to read import file"));
      resetFileInput(fileInputRef.current);
    } finally {
      setParsing(false);
    }
  };

  const handleImport = async () => {
    if (rows.length === 0 || !validateResult || validateResult.summary.valid < 1) {
      return;
    }

    try {
      const result = await importMutation.mutateAsync(rows);
      setImportResult(result);
    } catch {
      // mutation onError notifies
    }
  };

  const failedValidateRows =
    validateResult?.results.filter((row) => !row.ok) ?? [];
  const failedImportRows =
    importResult?.results.filter((row) => !row.ok) ?? [];

  return (
    <EntityFormDialog
      open={open}
      title="Import batteries"
      onClose={handleClose}
      footer={
        <>
          <button
            type="button"
            className="btn-secondary"
            onClick={handleClose}
            disabled={busy}
          >
            Close
          </button>
          <button
            type="button"
            className="btn-primary disabled:opacity-50"
            onClick={handleImport}
            disabled={
              busy ||
              !validateResult ||
              validateResult.summary.valid < 1 ||
              Boolean(importResult)
            }
          >
            {importMutation.isPending
              ? "Importing…"
              : validateResult
                ? `Import ${validateResult.summary.valid} valid`
                : "Import"}
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <p className="text-muted-foreground">
          Create-only import. Required:{" "}
          <span className="font-medium text-foreground">Battery Number</span>.
          Imported batteries start uninstalled and can be installed on a
          vehicle afterwards. Max 500 rows.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={downloadBatteryImportTemplateCsv}
            disabled={busy}
          >
            Template CSV
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              void downloadBatteryImportTemplateXlsx();
            }}
            disabled={busy}
          >
            Template Excel
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Upload file
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept={getBatteryImportAcceptTypes()}
            onChange={handleFileChange}
            disabled={busy}
            className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5"
          />
          {fileName ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Selected: {fileName}
              {parsing || validateMutation.isPending
                ? " — validating…"
                : null}
            </p>
          ) : null}
        </div>

        {validateResult ? (
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="font-medium text-foreground">Validation</p>
            <p className="mt-1 text-muted-foreground">
              {validateResult.summary.valid} valid /{" "}
              {validateResult.summary.invalid} invalid of{" "}
              {validateResult.summary.total} rows
            </p>
            {failedValidateRows.length > 0 ? (
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-red-600">
                {failedValidateRows.map((row) => (
                  <li key={`v-${row.rowIndex}`}>
                    Row {row.rowIndex + 1}: {row.errors.join("; ")}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-green-700">
                All rows look ready to import.
              </p>
            )}
          </div>
        ) : null}

        {importResult ? (
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="font-medium text-foreground">Import result</p>
            <p className="mt-1 text-muted-foreground">
              {importResult.summary.created} created /{" "}
              {importResult.summary.failed} failed of{" "}
              {importResult.summary.total} rows
            </p>

            {failedImportRows.length > 0 ? (
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-red-600">
                {failedImportRows.map((row) => (
                  <li key={`i-${row.rowIndex}`}>
                    Row {row.rowIndex + 1}:{" "}
                    {(row.errors ?? []).join("; ") || "Failed"}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </EntityFormDialog>
  );
}
