"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ANOMALY_TYPES, SEVERITIES, TYPE_LABELS, SEVERITY_LABELS, type AnomalyRecord, type AnomalyType, type Severity } from "@/lib/contracts";
import { cn } from "@/lib/utils";

type NewAnomalyModalProps = {
  open: boolean;
  operatorName: string;
  onClose: () => void;
  onCreated: (anomaly: AnomalyRecord) => void;
};

const anomalyTypeOptions = ANOMALY_TYPES.filter((value): value is AnomalyType => value !== "ALL");
const severityOptions = SEVERITIES.filter((value): value is Severity => value !== "ALL");

const initialState = {
  externalOrderId: "",
  customerName: "",
  productName: "",
  productVariant: "",
  supplierName: "",
  orderValue: "",
  type: "SHIPPING_DELAY" as AnomalyType,
  severity: "MEDIUM" as Severity,
  description: ""
};

export function NewAnomalyModal({ open, operatorName, onClose, onCreated }: NewAnomalyModalProps) {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setForm(initialState);
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const updateField = <K extends keyof typeof initialState>(field: K, value: (typeof initialState)[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/anomalies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          externalOrderId: form.externalOrderId,
          customerName: form.customerName,
          productName: form.productName,
          productVariant: form.productVariant || null,
          supplierName: form.supplierName,
          orderValue: form.orderValue ? Number(form.orderValue) : null,
          type: form.type,
          severity: form.severity,
          description: form.description || null,
          author: operatorName
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Unable to create anomaly");
      }

      const created = (await response.json()) as AnomalyRecord;
      onCreated(created);
      onClose();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to create anomaly");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/30 px-6 py-10" onClick={onClose}>
      <div className="surface w-full max-w-3xl overflow-hidden" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-line px-6 py-5">
          <div>
            <div className="subtle-label">New anomaly</div>
            <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.03em]">Flag a new order issue</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-stone-500 hover:text-ink">
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-5 p-6">
          <label className="col-span-1 flex flex-col gap-2">
            <span className="subtle-label">Order ID</span>
            <input
              required
              value={form.externalOrderId}
              onChange={(event) => updateField("externalOrderId", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="LUC-24031"
            />
          </label>
          <label className="col-span-1 flex flex-col gap-2">
            <span className="subtle-label">Customer name</span>
            <input
              required
              value={form.customerName}
              onChange={(event) => updateField("customerName", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="Luca Moretti"
            />
          </label>
          <label className="col-span-1 flex flex-col gap-2">
            <span className="subtle-label">Product name</span>
            <input
              required
              value={form.productName}
              onChange={(event) => updateField("productName", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="Merino base layer"
            />
          </label>
          <label className="col-span-1 flex flex-col gap-2">
            <span className="subtle-label">Product variant</span>
            <input
              value={form.productVariant}
              onChange={(event) => updateField("productVariant", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="Navy / L"
            />
          </label>
          <label className="col-span-1 flex flex-col gap-2">
            <span className="subtle-label">Supplier name</span>
            <input
              required
              value={form.supplierName}
              onChange={(event) => updateField("supplierName", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="广州锦衣坊"
            />
          </label>
          <label className="col-span-1 flex flex-col gap-2">
            <span className="subtle-label">Order value</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.orderValue}
              onChange={(event) => updateField("orderValue", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="58.90"
            />
          </label>
          <div className="col-span-2 flex flex-col gap-2">
            <span className="subtle-label">Anomaly type</span>
            <div className="flex flex-wrap gap-2">
              {anomalyTypeOptions.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateField("type", type)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-[12px] font-medium",
                    form.type === type
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-line bg-panel text-stone-600"
                  )}
                >
                  {TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          </div>
          <div className="col-span-2 flex flex-col gap-2">
            <span className="subtle-label">Severity</span>
            <div className="flex flex-wrap gap-2">
              {severityOptions.map((severity) => (
                <button
                  key={severity}
                  type="button"
                  onClick={() => updateField("severity", severity)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-[12px] font-medium",
                    form.severity === severity
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-line bg-panel text-stone-600"
                  )}
                >
                  {SEVERITY_LABELS[severity]}
                </button>
              ))}
            </div>
          </div>
          <label className="col-span-2 flex flex-col gap-2">
            <span className="subtle-label">Description</span>
            <textarea
              rows={4}
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
              placeholder="Anything the team should know about the issue."
            />
          </label>
          <div className="col-span-2 flex items-center justify-between border-t border-line pt-4">
            <div className="text-[12px] text-stone-500">{error ? error : `Activity entries will be attributed to ${operatorName || "System"}.`}</div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={onClose} className="rounded-full border border-line px-4 py-2 text-[12px] font-medium text-stone-600">
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-stone-900 px-4 py-2 text-[12px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating..." : "Create anomaly"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
