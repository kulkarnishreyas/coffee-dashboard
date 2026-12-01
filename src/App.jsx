import { useEffect, useState } from "react";
import BarChart from "./BarChart.jsx";
import { SAMPLE } from "./sampleData.js";
import "./App.css";

// Injected at build time by the pipeline (see deploy.yml). Locally it's undefined.
const COMMIT = import.meta.env.VITE_COMMIT_SHA?.slice(0, 7) ?? "local";

const money = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

async function fetchStats() {
  try {
    const res = await fetch("/api/stats");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    // On your laptop (`npm run dev`) there is no Lambda -> use sample data.
    return SAMPLE;
  }
}

export default function App() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchStats().then((data) => {
      if (!cancelled) setStats(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!stats) return <p className="loading">Loading dashboard…</p>;

  const { kpis, daily, recent } = stats;

  return (
    <div className="page">
      <header className="top">
        <div>
          <h1>☕ Nope! There Coffee — Sales Dashboard</h1>
          <p className="muted">
            Data source: <strong>{stats.source}</strong> · updated{" "}
            {new Date(stats.generatedAt).toLocaleTimeString()}
          </p>
        </div>
        <button onClick={() => fetchStats().then(setStats)}>↻ Refresh</button>
      </header>

      <section className="kpis">
        <Kpi label="Revenue (7 days)" value={money(kpis.revenue)} />
        <Kpi label="Orders (7 days)" value={kpis.orders.toLocaleString()} />
        <Kpi label="Avg. order value" value={money(kpis.avgOrder)} />
        <Kpi label="Best seller" value={kpis.topItem} />
      </section>

      <section className="card">
        <BarChart
          title="Orders per day"
          data={daily}
          labelKey="day"
          valueKey="orders"
          unit="orders"
        />
      </section>

      <section className="card">
        <h2>Recent orders</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Item</th>
              <th>Size</th>
              <th>Time</th>
              <th className="num">Total</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.item}</td>
                <td>{o.size}</td>
                <td>{o.time}</td>
                <td className="num">{money(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer className="muted">Build: {COMMIT}</footer>
    </div>
  );
}

function Kpi({ label, value }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
    </div>
  );
}
