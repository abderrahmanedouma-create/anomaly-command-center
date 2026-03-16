"use client";

import { useEffect, useRef, useState } from "react";
import {
  ANOMALY_STATUSES,
  DEFAULT_ASSIGNEES,
  SEVERITY_PRIORITY,
  STATUS_LABELS,
  type AnomalyRecord,
  type AnomalyStatus
} from "@/lib/contracts";
import { STATUS_COLUMN_STYLES } from "@/lib/presentation";
import { formatCurrency } from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
import { AnomalyPanel } from "@/components/anomaly-panel";
import { SeverityDot } from "@/components/anomaly-badges";
import { useOperatorName } from "@/lib/use-operator-name";

const boardStatuses = ANOMALY_STATUSES.filter((value): value is AnomalyStatus => value !== "ALL");

type KanbanBoardViewProps = {
  initialData: AnomalyRecord[];
  initialError?: string | null;
};

export function KanbanBoardView({ initialData, initialError = null }: KanbanBoardViewProps) {
  const [operatorName, setOperatorName] = useOperatorName();
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>(initialData);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [reloadKey, setReloadKey] = useState(0);
  const skippedInitialFetch = useRef(false);

  useEffect(() => {
    if (!skippedInitialFetch.current) {
      skippedInitialFetch.current = true;
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/anomalies?sort=days_overdue");
        if (!response.ok) {
          throw new Error("Unable to load anomalies");
        }

        const payload = (await response.json()) as { data: AnomalyRecord[] };
        if (!cancelled) {
          setAnomalies(payload.data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load anomalies");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const selectedAnomaly = anomalies.find((item) => item.id === selectedId) ?? null;
  const assigneeOptions = Array.from(
    new Set([...DEFAULT_ASSIGNEES, ...anomalies.map((item) => item.assignedTo).filter((value): value is string => Boolean(value))])
  );

  const updateStatus = async (anomalyId: string, status: AnomalyStatus) => {
    const response = await fetch(`/api/anomalies/${anomalyId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        status,
        author: operatorName
      })
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error || "Unable to update anomaly");
    }

    const updated = (await response.json()) as AnomalyRecord;
    setAnomalies((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setReloadKey((value) => value + 1);
  };

  return (
    <AppShell operatorName={operatorName} onOperatorNameChange={setOperatorName}>
      <div className="mb-5 flex items-end justify-between">
        <div>
          <div className="subtle-label">Visual workflow</div>
          <h2 className="mt-1 text-[22px] font-semibold tracking-[-0.03em]">Kanban board</h2>
        </div>
        <div className="text-right text-[12px] text-stone-500">
          <div>Drag cards between columns to update anomaly status.</div>
          {loading && anomalies.length > 0 && <div className="mt-1">Refreshing...</div>}
        </div>
      </div>

      {loading && anomalies.length === 0 ? (
        <div className="surface px-6 py-12 text-center text-[13px] text-stone-500">Loading board...</div>
      ) : error && anomalies.length === 0 ? (
        <div className="surface px-6 py-12 text-center text-[13px] text-red-600">{error}</div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1480px] grid-cols-5 gap-4">
          {boardStatuses.map((status) => {
            const items = anomalies
              .filter((item) => item.status === status)
              .sort((left, right) => {
                const severityDiff = SEVERITY_PRIORITY[right.severity] - SEVERITY_PRIORITY[left.severity];
                if (severityDiff !== 0) {
                  return severityDiff;
                }

                return right.daysOverdue - left.daysOverdue;
              });

            return (
              <section
                key={status}
                className="surface flex min-h-[calc(100vh-220px)] flex-col bg-panel"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const anomalyId = event.dataTransfer.getData("text/plain") || draggingId;
                  setDraggingId(null);
                  if (!anomalyId) {
                    return;
                  }

                  const current = anomalies.find((item) => item.id === anomalyId);
                  if (!current || current.status === status) {
                    return;
                  }

                  void updateStatus(anomalyId, status).catch((updateError) =>
                    setError(updateError instanceof Error ? updateError.message : "Unable to update anomaly")
                  );
                }}
              >
                <div className={`flex items-center justify-between rounded-t-xl border-b px-4 py-3 ${STATUS_COLUMN_STYLES[status]}`}>
                  <div className="font-semibold">{STATUS_LABELS[status]}</div>
                  <div className="rounded-full bg-panel/90 px-2.5 py-1 text-[11px] font-semibold text-ink">{items.length}</div>
                </div>
                <div className="flex-1 space-y-3 p-3">
                  {items.length > 0 ? (
                    items.map((anomaly) => (
                      <button
                        key={anomaly.id}
                        type="button"
                        draggable
                        onDragStart={(event) => {
                          setDraggingId(anomaly.id);
                          event.dataTransfer.setData("text/plain", anomaly.id);
                        }}
                        onDragEnd={() => setDraggingId(null)}
                        onClick={() => setSelectedId(anomaly.id)}
                        className="w-full rounded-xl border border-line bg-panel p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-stone-300"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="font-semibold text-ink">{anomaly.order.externalOrderId}</div>
                          <SeverityDot severity={anomaly.severity} />
                        </div>
                        <div className="mt-2 truncate text-[12px] font-medium text-stone-700">{anomaly.order.customerName}</div>
                        <div className="mt-2 truncate text-[12px] text-stone-600">{anomaly.order.productName}</div>
                        <div className="mt-1 truncate text-[12px] text-stone-500">{anomaly.order.supplierName}</div>
                        <div className="mt-4 flex items-center justify-between text-[12px] text-stone-500">
                          <span>{anomaly.daysOverdue} days</span>
                          <span>{anomaly.assignedTo || "Unassigned"}</span>
                        </div>
                        <div className="mt-3 text-[12px] font-medium text-stone-700">{formatCurrency(anomaly.order.orderValue)}</div>
                      </button>
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-[12px] text-stone-500">
                      No anomalies in this column.
                    </div>
                  )}
                </div>
              </section>
            );
          })}
          </div>
        </div>
      )}

      <AnomalyPanel
        anomaly={selectedAnomaly}
        operatorName={operatorName}
        assigneeOptions={assigneeOptions}
        onClose={() => setSelectedId(null)}
        onChanged={(updated) => {
          setAnomalies((current) => current.map((item) => (item.id === updated.id ? updated : item)));
          setReloadKey((value) => value + 1);
        }}
      />
    </AppShell>
  );
}
