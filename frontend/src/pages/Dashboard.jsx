import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import { Building2, Wallet, Users, MapPinned, Sparkles } from "lucide-react";
import AppLayout from "../components/AppLayout";
import KPICard from "../components/KPICard";
import RippleGauge from "../components/RippleGauge";
import SynthDataBadge from "../components/SynthDataBadge";
import api from "../lib/api";

const PIE_COLORS = ["#0F6E6E", "#3FB3AB", "#E8A33D", "#C1443B", "#5A8F6B", "#2C3958"];

function inr(n) {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.dashboardSummary().then(setData).catch(() =>
      setError("Could not reach the API. Make sure the backend is running (see README).")
    );
  }, []);

  if (error) {
    return (
      <AppLayout title="Dashboard" subtitle="Ministry of MSME - Tamil Nadu">
        <div className="text-kumkum-400 bg-kumkum-500/10 border border-kumkum-500/20 rounded-xl p-5 font-body text-sm">
          {error}
        </div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout title="Dashboard" subtitle="Ministry of MSME - Tamil Nadu">
        <div className="text-white/40 font-body text-sm">Loading dashboard...</div>
      </AppLayout>
    );
  }

  const sectorData = Object.entries(data.sector_counts).map(([name, value]) => ({ name, value }));
  const districtData = Object.entries(data.district_counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  const trendData = data.recent_simulations
    .slice()
    .reverse()
    .map((s, i) => ({ name: s.name?.slice(0, 12) || `Scheme ${i + 1}`, score: s.policy_score || 0 }));

  return (
    <AppLayout title="Dashboard" subtitle="Ministry of MSME - Tamil Nadu">
      <div className="flex items-center justify-between mb-6">
        <SynthDataBadge />
        <Link
          to="/schemes/new"
          className="text-sm font-body bg-verdigris-500 hover:bg-verdigris-400 text-white rounded-lg px-4 py-2 transition-colors focus-ring"
        >
          + New Scheme
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard label="Total MSMEs" value={data.total_msmes.toLocaleString("en-IN")} icon={Building2} accent="verdigris" sub="In sample dataset" />
        <KPICard label="Women-owned" value={data.women_owned_msmes.toLocaleString("en-IN")} icon={Users} accent="marigold" sub={`${Math.round(100*data.women_owned_msmes/data.total_msmes)}% of total`} />
        <KPICard label="Budget Used" value={inr(data.total_budget_used)} icon={Wallet} accent="sage" sub={`of ${inr(data.total_budget_allocated)} allocated`} />
        <KPICard label="Districts Covered" value={`${data.districts_present}/${data.total_districts}`} icon={MapPinned} accent="kumkum" sub="Districts with MSME data" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="lg:col-span-2 bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel">
          <h3 className="font-display text-sm font-semibold text-white/80 mb-4">MSMEs by District (Top 8)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={districtData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#212C48" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#8b94ab", fontSize: 11 }} axisLine={{ stroke: "#212C48" }} tickLine={false} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fill: "#8b94ab", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#172037", border: "1px solid #2C3958", borderRadius: 8, fontSize: 12 }} labelStyle={{ color: "#fff" }} />
              <Bar dataKey="value" fill="#0F6E6E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel flex flex-col items-center">
          <h3 className="font-display text-sm font-semibold text-white/80 mb-2 self-start">Avg. Policy Health</h3>
          <div className="flex-1 flex items-center justify-center">
            <RippleGauge score={data.avg_policy_score} />
          </div>
          <p className="text-xs text-white/35 font-body text-center">
            Average across {data.schemes_created} simulated scheme{data.schemes_created !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel">
          <h3 className="font-display text-sm font-semibold text-white/80 mb-4">Sector Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={sectorData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                {sectorData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#172037", border: "1px solid #2C3958", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel">
          <h3 className="font-display text-sm font-semibold text-white/80 mb-4">Policy Score Trend (recent schemes)</h3>
          {trendData.length === 0 ? (
            <EmptyState message="Run your first simulation from Scheme Builder to see trend data here." />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#212C48" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#8b94ab", fontSize: 11 }} axisLine={{ stroke: "#212C48" }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "#8b94ab", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#172037", border: "1px solid #2C3958", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="score" stroke="#E8A33D" strokeWidth={2.5} dot={{ r: 4, fill: "#E8A33D" }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel">
        <h3 className="font-display text-sm font-semibold text-white/80 mb-4">Recent Simulations</h3>
        {data.recent_simulations.length === 0 ? (
          <EmptyState message="No simulations yet. Create a scheme and click Run Simulation to populate this." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead>
                <tr className="text-left text-white/40 text-xs uppercase tracking-wide border-b border-white/5">
                  <th className="pb-2 pr-4">Scheme</th>
                  <th className="pb-2 pr-4">Funded MSMEs</th>
                  <th className="pb-2 pr-4">Budget Used</th>
                  <th className="pb-2 pr-4">Policy Score</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_simulations.map((s) => (
                  <tr key={s.scheme_id} className="border-b border-white/5 last:border-0">
                    <td className="py-2.5 pr-4 text-white/85">{s.name}</td>
                    <td className="py-2.5 pr-4 text-white/60">{s.funded_msmes}</td>
                    <td className="py-2.5 pr-4 text-white/60">{inr(s.budget_used || 0)}</td>
                    <td className="py-2.5 pr-4">
                      <span className="text-marigold-400 font-mono">{s.policy_score}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <Sparkles size={22} className="text-white/20 mb-2" />
      <p className="text-sm text-white/35 font-body max-w-xs">{message}</p>
    </div>
  );
}
