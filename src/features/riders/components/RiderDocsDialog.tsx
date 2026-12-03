import { useEffect, useState } from "react";
import {
  EntityFormDialog,
  Field,
  FormActions,
  LoadingSkeleton,
  inputClass,
} from "@/features/shared/components/common";
import type { Rider } from "@/features/shared/entities";
import { getErrorMessage } from "@/features/shared/api/client";
import { notifyError } from "@/features/shared/utils/notify";
import {
  downloadRiderDocument,
  listRiderDocuments,
  type RiderDocument,
} from "../api/riders.api";
import { DOCUMENT_TYPES, EMPTY_RIDER_DOC_FORM, type RiderDocFormState } from "../constants";

type RiderDocsDialogProps = {
  target: Rider | null;
  onClose: () => void;
  uploadDocumentMutation: {
    isPending: boolean;
    mutateAsync: (args: {
      riderId: string;
      file: File;
      meta: {
        documentType: string;
        title: string;
        issueDate?: string | null;
        expiryDate?: string | null;
        notes?: string;
      };
    }) => Promise<unknown>;
  };
  deleteDocumentMutation: {
    mutateAsync: (args: { riderId: string; documentId: string }) => Promise<unknown>;
  };
};

export function RiderDocsDialog({
  target,
  onClose,
  uploadDocumentMutation,
  deleteDocumentMutation,
}: RiderDocsDialogProps) {
  const [documents, setDocuments] = useState<RiderDocument[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docForm, setDocForm] = useState<RiderDocFormState>(EMPTY_RIDER_DOC_FORM);

  useEffect(() => {
    if (!target) {
      setDocuments([]);
      setDocForm(EMPTY_RIDER_DOC_FORM);
      return;
    }
    let cancelled = false;
    setDocsLoading(true);
    listRiderDocuments(target.id, { page: 1, limit: 50 })
      .then((result) => {
        if (!cancelled) setDocuments(result.documents);
      })
      .catch((error) => notifyError(getErrorMessage(error, "Failed to load documents")))
      .finally(() => {
        if (!cancelled) setDocsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [target]);

  const refreshDocuments = async (riderId: string) => {
    const result = await listRiderDocuments(riderId, { page: 1, limit: 50 });
    setDocuments(result.documents);
  };

  return (
    <EntityFormDialog
      open={!!target}
      title={target ? `Documents — ${target.fullName}` : "Documents"}
      onClose={onClose}
    >
      <div className="space-y-4">
        {docsLoading ? (
          <LoadingSkeleton rows={3} />
        ) : documents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents yet.</p>
        ) : (
          <ul className="space-y-2">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between gap-2 btn-secondary"
              >
                <div>
                  <p className="font-medium">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">{doc.documentType}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-ghost px-1 py-0.5 text-xs"
                    onClick={() =>
                      downloadRiderDocument(
                        target!.id,
                        doc.id,
                        doc.title || "document",
                      ).catch((error) =>
                        notifyError(getErrorMessage(error, "Download failed")),
                      )
                    }
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    className="btn-ghost px-1 py-0.5 text-xs text-destructive hover:bg-destructive/10"
                    onClick={async () => {
                      await deleteDocumentMutation.mutateAsync({
                        riderId: target!.id,
                        documentId: doc.id,
                      });
                      await refreshDocuments(target!.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <form
          className="space-y-3 border-t border-border pt-3"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!target || !docForm.file) return;
            await uploadDocumentMutation.mutateAsync({
              riderId: target.id,
              file: docForm.file,
              meta: {
                documentType: docForm.documentType,
                title: docForm.title.trim(),
                issueDate: docForm.issueDate || null,
                expiryDate: docForm.expiryDate || null,
                notes: docForm.notes.trim() || undefined,
              },
            });
            await refreshDocuments(target.id);
            setDocForm(EMPTY_RIDER_DOC_FORM);
          }}
        >
          <p className="text-sm font-medium">Upload document</p>
          <Field label="Type">
            <select
              className={inputClass}
              value={docForm.documentType}
              onChange={(e) =>
                setDocForm((p) => ({ ...p, documentType: e.target.value }))
              }
            >
              {DOCUMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Title">
            <input
              className={inputClass}
              value={docForm.title}
              onChange={(e) => setDocForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </Field>
          <Field label="File">
            <input
              type="file"
              className="w-full text-sm"
              onChange={(e) =>
                setDocForm((p) => ({ ...p, file: e.target.files?.[0] ?? null }))
              }
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Issue date">
              <input
                type="date"
                className={inputClass}
                value={docForm.issueDate}
                onChange={(e) =>
                  setDocForm((p) => ({ ...p, issueDate: e.target.value }))
                }
              />
            </Field>
            <Field label="Expiry date">
              <input
                type="date"
                className={inputClass}
                value={docForm.expiryDate}
                onChange={(e) =>
                  setDocForm((p) => ({ ...p, expiryDate: e.target.value }))
                }
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <FormActions
              onCancel={onClose}
              loading={uploadDocumentMutation.isPending}
              submitLabel="Upload"
            />
          </div>
        </form>
      </div>
    </EntityFormDialog>
  );
}