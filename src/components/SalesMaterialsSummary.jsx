import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { salesPortfolio } from "../api/client.js";
import PageHeaderBanner from "./PageHeaderBanner.jsx";
import { ErrorBanner, PageEmptyState, PageLoadingSkeleton } from "./PageStates.jsx";
import { ICONS } from "./icons.jsx";
import Field from "./ui/Field.jsx";
import Select from "./ui/Select.jsx";

// Sales sees materials used on its own dispatches, without supplier, cost or stock-control data.
// The portfolio endpoint makes the client-scope decision on every request.
export default function SalesMaterialsSummary() {
  const [dispatches, setDispatches] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    salesPortfolio.dispatches().then((items) => {
      if (!active) return;
      const visible = Array.isArray(items) ? items : [];
      setDispatches(visible);
      setSelectedId(visible[0]?.id || "");
    }).catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedId) { setMaterials([]); return; }
    let active = true;
    setMaterialsLoading(true);
    setError("");
    salesPortfolio.materials(selectedId).then((result) => {
      if (active) setMaterials(Array.isArray(result?.materials) ? result.materials : []);
    }).catch((err) => { if (active) { setMaterials([]); setError(err.message); } })
      .finally(() => { if (active) setMaterialsLoading(false); });
    return () => { active = false; };
  }, [selectedId]);

  return <main className="min-w-0 space-y-5" data-evidence="sales-materials-summary">
    <PageHeaderBanner eyebrow="Sales portfolio" title="Materials used" subtitle="Review materials recorded on your assigned client work. Stock balances, supplier details and internal costs are controlled by Operations." iconPath={ICONS.inventory} />
    {error && <ErrorBanner message={error} />}
    {loading ? <PageLoadingSkeleton label="Loading assigned work" /> : dispatches.length === 0
      ? <PageEmptyState iconPath={ICONS.inventory} title="No assigned accounts or dispatches" subtitle="Ask an Admin or Management user to assign you to a client or quote. Materials appear after work is dispatched for that portfolio." />
      : <section className="border-y border-orac-border-default bg-orac-surface px-5 py-5" aria-label="Portfolio materials">
        <Field id="sales-materials-dispatch" label="Dispatch" className="max-w-xl">
        <Select id="sales-materials-dispatch" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
          {dispatches.map((item) => <option key={item.id} value={item.id}>{item.dispatch_number || item.id} · {item.status || "Status unavailable"}</option>)}
        </Select>
        </Field>
        <div className="mt-4 text-ux-secondary"><Link className="font-semibold text-orac-blue underline" to={`/job-cards/${encodeURIComponent(selectedId)}`}>Open job card</Link></div>
        {materialsLoading ? <p className="mt-5 text-ux-secondary text-orac-text-muted">Loading materials...</p> : materials.length === 0
          ? <p className="mt-5 text-ux-secondary text-orac-text-secondary">No materials have been recorded for this dispatch.</p>
          : <ul className="mt-5 divide-y divide-orac-border-default">{materials.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3 text-ux-secondary"><span className="font-medium text-orac-text-primary">{item.description}</span><span className="text-orac-text-secondary">{item.quantity} · {item.fulfilment_status}</span></li>)}</ul>}
      </section>}
  </main>;
}
