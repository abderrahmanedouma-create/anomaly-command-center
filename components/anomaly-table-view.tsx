"use client";

import { useDeferredValue, useEffect, useRef, useState } from "react";
import {
  ANOMALY_STATUSES,
  ANOMALY_TYPES,
  DEFAULT_ASSIGNEES,
  SEVERITIES,
  SEVERITY_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  type AnomalyMetrics,
  type AnomalyRecord,
  type FilterableAnomalyStatus,
  type FilterableAnomalyType,
  type FilterableSeverity,
  type SortOption
} from "@/lib/contracts";
import { SORT_LABELS, SEVERITY_TEXT_STYLES } from "@/lib/presentation";
import { formatCurrency, getNextStatus } from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
import { MetricCard } from "@/components/metric-card";
import { FilterPillGroup } from "@/components/filter-pill-group";
import { SeverityDot, StatusBadge, TypeBadge } from "@/components/anomaly-badges";
import { AnomalyPanel } from "@/components/anomaly-panel";
import { NewAnomalyModal } from "@/components/new-anomaly-modal";
import { useOperatorName } from "@/lib/use-operator-name";

type ApiPayload = {
  data: AnomalyRecord[];
  metrics: AnomalyMetrics;
};

const typeOptions = ANOMALY_TYPES.map((value) => ({
  value,
  label: value === "ALL" ? "All" : TYPE_LABELS[value]
}));

const statusOptions = ANOMALY_STATUSES.map((value) => ({
  value,
  label: value === "ALL" ? "All" : STATUS_LABELS[value]
}));

const severityOptions = SEVERITIES.map((value) => ({
  value,
  label: value === "ALL" ? "All" : SEVERITY_LABELS[value]
}));

type AnomalyTableViewProps = {
  initialPayload: ApiPayload;
};

export function AnomalyTableView({ initialPayload }: AnomalyTableViewProps) {
  const [operatorName, setOperatorName] = useOperatorName();
  const [typeFilter, setTypeFilter] = useState<FilterableAnomalyType>("ALL");
  const [statusFilter, setStatusFilter] = useState<FilterableAnomalyStatus>("ALL");
  const [severityFilter, setSeverityFilter] = useState<FilterableSeverity>("ALL");
  const [sort, setSort] = useState<SortOption>("days_overdue");
  const [search, setSearch] = useState("");
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>(initialPayload.data);
  const [metrics, setMetrics] = useState<AnomalyMetrics>(initialPayload.metrics);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const deferredSearch = useDeferredValue(search);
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
        const params = new URLSearchParams();
        if (typeFilter !== "ALL") {
          params.set("type", typeFilter);
        }
        if (statusFilter !== "ALL") {
          params.set("status", statusFilter);
        }
        if (severityFilter !== "ALL") {
          params.set("severity", severityFilter);
        }
        if (deferredSearch.trim()) {
          params.set("search", deferredSearch.trim());
        }
        params.set("sort", sort);

        const response = await fetch(`/api/anomalies?${params.toString()}`);
        if (!response.ok) {
          throw new Error("Unable to load anomalies");
        }

        const payload = (await response.json()) as ApiPayload;
        if (!cancelled) {
          setAnomalies(payload.data);
          setMetrics(payload.metrics);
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
  }, [typeFilter, statusFilter, severityFilter, deferredSearch, sort, reloadKey]);

  const selectedAnomaly = anomalies.find((item) => item.id === selectedId) ?? null;
  const assigneeOptions = Array.from(
    new Set([...DEFAULT_ASSIGNEES, ...anomalies.map((item) => item.assignedTo).filter((value): value is string => Boolean(value))])
  );

  const mutateAnomaly = async (anomalyId: string, payload: Record<string, unknown>) => {
    const response = await fetch(`/api/anomalies/${anomalyId}`, {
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
    setAnomalies((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    setReloadKey((value) => value + 1);
    return updated;
  };

  const handleCreated = (created: AnomalyRecord) => {
    setSelectedId(created.id);
    setReloadKey((value) => value + 1);
  };

  return (
    <AppShell
      operatorName={operatorName}
      onOperatorNameChange={setOperatorName}
      toolbar={
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-full bg-stone-900 px-4 py-2 text-[12px] font-medium text-white"
        >
          + New anomaly
        </button>
      }
    >
      <div className="space-y-6">
        <section className="grid grid-cols-4 gap-4">
          <MetricCard label="Total active" value={metrics.totalActive.toString()} />
          <MetricCard label="Critical count" value={metrics.criticalCount.toString()} tone="critical" />
          <MetricCard label="Revenue at risk" value={formatCurrency(metrics.revenueAtRisk)} />
          <MetricCard label="Unassigned count" value={metrics.unassignedCount.toString()} />
        </section>

        <section className="surface space-y-4 p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <FilterPillGroup title="Type" value={typeFilter} options={typeOptions} onChange={setTypeFilter} />
              <FilterPillGroup title="Status" value={statusFilter} options={statusOptions} onChange={setStatusFilter} />
              <FilterPillGroup title="Severity" value={severityFilter} options={severityOptions} onChange={setSeverityFilter} />
            </div>
            <div className="grid w-[420px] grid-cols-[160px_1fr] gap-3">
              <label className="flex flex-col gap-2">
                <span className="subtle-label">Sort</span>
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortOption)}
                  className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
                >
                  {Object.entries(SORT_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2">
                <span className="subtle-label">Search</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="rounded-xl border border-line bg-panel px-3 py-2.5 text-[13px]"
                  placeholder="Order ID, customer, product, supplier"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-line bg-stone-50 px-4 py-2">
            <div className="subtle-label">{anomalies.length} anomalies shown</div>
            {loading && anomalies.length > 0 && <div className="text-[12px] text-stone-500">Refreshing...</div>}
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[1666px]">
              <div className="grid grid-cols-[56px_140px_160px_240px_170px_170px_120px_150px_130px_110px_150px] border-b border-line bg-stone-50 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-stone-500">
                <div>Severity</div>
                <div>Order ID</div>
                <div>Customer</div>
                <div>Product</div>
                <div>Supplier</div>
                <div>Type</div>
                <div>Days overdue</div>
                <div>Status</div>
                <div>Assigned</div>
                <div>Order value</div>
                <div className="text-right">Actions</div>
              </div>

              <div className="max-h-[calc(100vh-350px)] overflow-y-auto">
                {loading && anomalies.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13px] text-stone-500">Loading anomalies...</div>
                ) : error && anomalies.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13px] text-red-600">{error}</div>
                ) : anomalies.length === 0 ? (
                  <div className="px-6 py-12 text-center text-[13px] text-stone-500">No anomalies match the current filters.</div>
                ) : (
                  anomalies.map((anomaly) => (
                    <div
                      key={anomaly.id}
                      onClick={() => setSelectedId(anomaly.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedId(anomaly.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className="grid w-full cursor-pointer grid-cols-[56px_140px_160px_240px_170px_170px_120px_150px_130px_110px_150px] items-center border-b border-line px-4 py-3 text-left transition-colors hover:bg-stone-50"
                    >
                      <div>
                        <SeverityDot severity={anomaly.severity} />
                      </div>
                      <div className="font-semibold text-ink">{anomaly.order.externalOrderId}</div>
                      <div className="truncate text-stone-700">{anomaly.order.customerName}</div>
                      <div className="truncate text-stone-700">
                        <div className="truncate font-medium text-ink">{anomaly.order.productName}</div>
                        <div className="truncate text-[12px] text-stone-500">{anomaly.order.productVariant || "Standard"}</div>
                      </div>
                      <div className="truncate text-stone-700">{anomaly.order.supplierName}</div>
                      <div>
                        <TypeBadge type={anomaly.type} />
                      </div>
                      <div className={SEVERITY_TEXT_STYLES[anomaly.severity]}>{anomaly.daysOverdue} days</div>
                      <div>
                        <StatusBadge status={anomaly.status} />
                      </div>
                      <div className="truncate text-stone-700">{anomaly.assignedTo || "Unassigned"}</div>
                      <div className="text-[12px] font-medium text-stone-700">{formatCurrency(anomaly.order.orderValue)}</div>
                      <div
                        className="flex items-center justify-end gap-2"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={anomaly.status === "RESOLVED"}
                          onClick={() =>
                            void mutateAnomaly(anomaly.id, { status: getNextStatus(anomaly.status) }).catch((mutationError) =>
                              setError(mutationError instanceof Error ? mutationError.message : "Unable to update anomaly")
                            )
                          }
                          className="rounded-full border border-line px-3 py-1.5 text-[11px] font-medium text-stone-600 disabled:opacity-50"
                        >
                          Advance
                        </button>
                        <select
                          value={anomaly.assignedTo ?? ""}
                          onChange={(event) =>
                            void mutateAnomaly(anomaly.id, { assignedTo: event.target.value || null }).catch((mutationError) =>
                              setError(mutationError instanceof Error ? mutationError.message : "Unable to update anomaly")
                            )
                          }
                          className="rounded-full border border-line bg-panel px-3 py-1.5 text-[11px] text-stone-600"
                        >
                          <option value="">Unassigned</option>
                          {assigneeOptions.map((name) => (
                            <option key={name} value={name}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <NewAnomalyModal open={isModalOpen} operatorName={operatorName} onClose={() => setIsModalOpen(false)} onCreated={handleCreated} />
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
