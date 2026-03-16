"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_ASSIGNEES,
  RESOLUTION_LABELS,
  RESOLUTION_TYPES,
  SEVERITY_LABELS,
  type ActivityRecord,
  type AnomalyRecord,
  type ResolutionType
} from "@/lib/contracts";
import { StatusBadge, SeverityDot, SeverityText, TypeBadge } from "@/components/anomaly-badges";
import { formatCurrency, formatDateTime, getEscalatedSeverity, getNextStatus } from "@/lib/utils";

type AnomalyPanelProps = {
  anomaly: AnomalyRecord | null;
  operatorName: string;
  assigneeOptions: string[];
  onClose: () => void;
  onChanged: (anomaly: AnomalyRecord) => void;
};

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-stone-50 px-3 py-3">
      <div className="subtle-label">{label}</div>
      <div className="mt-1 text-[13px] font-medium text-ink">{value}</div>
    </div>
  );
}

export function AnomalyPanel({
  anomaly,
  operatorName,
  assigneeOptions,
  onClose,
  onChanged
}: AnomalyPanelProps) {
  const [activity, setActivity] = useState<ActivityRecord[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [resolutionType, setResolutionType] = useState<ResolutionType>("RESHIPPED");
  const [resolutionNotes, setResolutionNotes] = useState("");

  useEffect(() => {
    setActionError(null);
    setNote("");
    setResolutionNotes("");
    setResolutionType("RESHIPPED");
  }, [anomaly?.id]);

  useEffect(() => {
    if (!anomaly) {
      setActivity([]);
      return;
    }

    let cancelled = false;
    const loadActivity = async () => {
      setLoadingActivity(true);
      try {
        const response = await fetch(`/api/anomalies/${anomaly.id}/activity`);
        if (!response.ok) {
          throw new Error("Unable to load activity");
        }

        const items = (await response.json()) as ActivityRecord[];
        if (!cancelled) {
          setActivity(items);
        }
      } catch (error) {
        if (!cancelled) {
          setActionError(error instanceof Error ? error.message : "Unable to load activity");
        }
      } finally {
        if (!cancelled) {
          setLoadingActivity(false);
        }
      }
    };

    void loadActivity();

    return () => {
      cancelled = true;
    };
  }, [anomaly]);

  if (!anomaly) {
    return null;
  }

  const mergedAssignees = Array.from(
    new Set([...DEFAULT_ASSIGNEES, ...assigneeOptions, anomaly.assignedTo].filter((value): value is string => Boolean(value)))
  );

  const nextStatus = getNextStatus(anomaly.status);
  const escalatedSeverity = getEscalatedSeverity(anomaly.severity);
  const resolutionOptions = RESOLUTION_TYPES.map((value) => ({ value, label: RESOLUTION_LABELS[value] }));

  const loadActivity = async () => {
    const response = await fetch(`/api/anomalies/${anomaly.id}/activity`);
    if (!response.ok) {
      throw new Error("Unable to load activity");
    }

    setActivity((await response.json()) as ActivityRecord[]);
  };

  const patchAnomaly = async (payload: Record<string, unknown>) => {
    setSaving(true);
    setActionError(null);

    try {
      const response = await fetch(`/api/anomalies/${anomaly.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...payload,
          author: operatorName
        })
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Unable to update anomaly");
      }

      const updated = (await response.json()) as AnomalyRecord;
      onChanged(updated);
      await loadActivity();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update anomaly");
    } finally {
      setSaving(false);
    }
  };

  const handleResolve = async () => {
    setSaving(true);
    setActionError(null);

    try {
      const response = await fetch(`/api/anomalies/${anomaly.id}/resolve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          resolutionType,
          notes: resolutionNotes || null,
          author: operatorName
        })
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Unable to resolve anomaly");
      }

      const updated = (await response.json()) as AnomalyRecord;
      onChanged(updated);
      setResolving(false);
      setResolutionNotes("");
      await loadActivity();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to resolve anomaly");
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!note.trim()) {
      return;
    }

    setSaving(true);
    setActionError(null);

    try {
      const response = await fetch(`/api/anomalies/${anomaly.id}/activity`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          content: note.trim(),
          author: operatorName
        })
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || "Unable to add note");
      }

      setNote("");
      await loadActivity();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to add note");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-stone-950/20" onClick={onClose}>
      <aside
        className="absolute right-0 top-0 h-full w-[560px] overflow-y-auto border-l border-line bg-panel shadow-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 border-b border-line bg-panel/95 px-6 py-5 backdrop-blur">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="subtle-label">Order {anomaly.order.externalOrderId}</div>
              <h2 className="mt-1 text-[21px] font-semibold tracking-[-0.03em]">{anomaly.order.productName}</h2>
              <div className="mt-3 flex items-center gap-3">
                <StatusBadge status={anomaly.status} />
                <span className="inline-flex items-center gap-2 text-[12px] text-stone-600">
                  <SeverityDot severity={anomaly.severity} />
                  <SeverityText severity={anomaly.severity} />
                </span>
              </div>
            </div>
            <button type="button" onClick={onClose} className="rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-stone-500 hover:text-ink">
              Close
            </button>
          </div>
        </div>

        <div className="space-y-6 px-6 py-6">
          <section className="space-y-3">
            <div className="subtle-label">Actions</div>
            <div className="grid grid-cols-[1fr_170px] gap-3">
              <button
                type="button"
                disabled={saving || anomaly.status === "RESOLVED"}
                onClick={() => void patchAnomaly({ status: nextStatus })}
                className="rounded-xl bg-stone-900 px-4 py-2.5 text-left text-[12px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {anomaly.status === "RESOLVED" ? "Already resolved" : `Advance to ${nextStatus.replaceAll("_", " ").toLowerCase()}`}
              </button>
              <button
                type="button"
                disabled={saving || anomaly.severity === "CRITICAL"}
                onClick={() => void patchAnomaly({ severity: escalatedSeverity })}
                className="rounded-xl border border-line px-4 py-2.5 text-[12px] font-medium text-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Escalate severity
              </button>
              <label className="col-span-2 flex flex-col gap-2">
                <span className="subtle-label">Assign to</span>
                <select
                  value={anomaly.assignedTo ?? ""}
                  onChange={(event) => void patchAnomaly({ assignedTo: event.target.value || null })}
                  className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
                >
                  <option value="">Unassigned</option>
                  {mergedAssignees.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="surface space-y-4 p-4">
            <div className="flex items-center justify-between">
              <div className="subtle-label">Resolution</div>
              {!resolving && anomaly.status !== "RESOLVED" && (
                <button
                  type="button"
                  onClick={() => setResolving(true)}
                  className="rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-stone-600"
                >
                  Resolve
                </button>
              )}
            </div>
            {anomaly.resolutionType ? (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[12px] text-emerald-800">
                {RESOLUTION_LABELS[anomaly.resolutionType]}
                {anomaly.resolutionNotes ? ` — ${anomaly.resolutionNotes}` : ""}
              </div>
            ) : (
              <div className="text-[12px] text-stone-500">No resolution recorded yet.</div>
            )}
            {resolving && (
              <div className="space-y-3 rounded-xl border border-line bg-stone-50 p-4">
                <label className="flex flex-col gap-2">
                  <span className="subtle-label">Resolution type</span>
                  <select
                    value={resolutionType}
                    onChange={(event) => setResolutionType(event.target.value as ResolutionType)}
                    className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
                  >
                    {resolutionOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-2">
                  <span className="subtle-label">Notes</span>
                  <textarea
                    rows={3}
                    value={resolutionNotes}
                    onChange={(event) => setResolutionNotes(event.target.value)}
                    className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
                    placeholder="What closed out this anomaly?"
                  />
                </label>
                <div className="flex items-center justify-end gap-3">
                  <button type="button" onClick={() => setResolving(false)} className="rounded-full border border-line px-3 py-1.5 text-[12px] font-medium text-stone-600">
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleResolve()}
                    className="rounded-full bg-stone-900 px-3 py-1.5 text-[12px] font-medium text-white disabled:opacity-60"
                  >
                    Confirm resolution
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="subtle-label">Anomaly info</div>
            <div className="grid grid-cols-2 gap-3">
              <DetailField label="Severity" value={SEVERITY_LABELS[anomaly.severity]} />
              <div className="rounded-xl border border-line bg-stone-50 px-3 py-3">
                <div className="subtle-label">Issue type</div>
                <div className="mt-1">
                  <TypeBadge type={anomaly.type} />
                </div>
              </div>
              <DetailField label="Assigned to" value={anomaly.assignedTo || "Unassigned"} />
              <DetailField label="Opened" value={formatDateTime(anomaly.createdAt)} />
            </div>
            <div className="rounded-xl border border-line bg-stone-50 px-4 py-3">
              <div className="subtle-label">Description</div>
              <p className="mt-2 leading-6 text-stone-700">{anomaly.description || "No description was provided."}</p>
            </div>
          </section>

          <section className="space-y-3">
            <div className="subtle-label">Order details</div>
            <div className="grid grid-cols-2 gap-3">
              <DetailField label="Customer" value={anomaly.order.customerName} />
              <DetailField label="Supplier" value={anomaly.order.supplierName} />
              <DetailField
                label="Product"
                value={`${anomaly.order.productName}${anomaly.order.productVariant ? ` / ${anomaly.order.productVariant}` : ""}`}
              />
              <DetailField label="Value" value={formatCurrency(anomaly.order.orderValue)} />
              <DetailField label="Waybill" value={anomaly.order.waybillNumber || "Pending"} />
              <DetailField label="Order date" value={formatDateTime(anomaly.order.orderDate)} />
              <DetailField label="Email" value={anomaly.order.customerEmail || "—"} />
              <DetailField label="Address" value={anomaly.order.shippingAddress || "—"} />
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="subtle-label">Activity timeline</div>
              {loadingActivity && <span className="text-[12px] text-stone-500">Loading...</span>}
            </div>
            <div className="space-y-3">
              {activity.length > 0 ? (
                activity.map((entry) => (
                  <div key={entry.id} className="rounded-xl border border-line bg-stone-50 px-4 py-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="font-medium text-ink">{entry.content}</div>
                      <div className="text-[11px] text-stone-400">{formatDateTime(entry.createdAt)}</div>
                    </div>
                    <div className="mt-2 text-[12px] text-stone-500">{entry.author}</div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[12px] text-stone-500">
                  No activity yet.
                </div>
              )}
            </div>
            <div className="rounded-xl border border-line bg-stone-50 p-4">
              <div className="subtle-label">Add note</div>
              <textarea
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                className="mt-3 w-full rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
                placeholder="Share what happened next..."
              />
              <div className="mt-3 flex items-center justify-between">
                <div className="text-[12px] text-stone-500">{actionError || `Posting as ${operatorName || "System"}.`}</div>
                <button
                  type="button"
                  disabled={saving || !note.trim()}
                  onClick={() => void addNote()}
                  className="rounded-full bg-stone-900 px-3 py-1.5 text-[12px] font-medium text-white disabled:opacity-50"
                >
                  Add note
                </button>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
