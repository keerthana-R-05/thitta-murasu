import { useEffect, useState } from "react";
import { Sparkles, PlayCircle, Save, Wand2, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import AppLayout from "../components/AppLayout";
import RippleGauge from "../components/RippleGauge";
import SynthDataBadge from "../components/SynthDataBadge";
import api from "../lib/api";

const DEFAULT_FORM = {
  name: "",
  description: "",
  sector: "All Sectors",
  district: "All Districts",
  enterprise_type: "All Types",
  turnover_limit_lakh: 100,
  investment_limit_lakh: 50,
  women_owned_only: false,
  startup_support_only: false,
  subsidy_amount: 50000,
  max_budget: 10000000,
  duration_months: 12,
  priority_category: "General",
};

const REC_ICON = {
  no_eligible_msmes: AlertTriangle,
  increase_budget: AlertTriangle,
  women_participation: AlertTriangle,
  district_gap: AlertTriangle,
  reduce_subsidy: Info,
  raise_turnover_limit: Info,
  balanced: CheckCircle2,
};

function inr(n) {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(2)} Cr`;
  if (n >= 1_00_000) return `₹${(n / 1_00_000).toFixed(2)} L`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export default function SchemeBuilder() {
  const [reference, setReference] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [nlPrompt, setNlPrompt] = useState("");
  const [nlLoading, setNlLoading] = useState(false);
  const [nlNote, setNlNote] = useState("");
  const [savedScheme, setSavedScheme] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [simLoading, setSimLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    api.reference().then(setReference).catch(() => {});
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleNlSubmit(e) {
    e.preventDefault();
    if (!nlPrompt.trim()) return;
    setNlLoading(true);
    setNlNote("");
    try {
      const { extracted, note } = await api.parseNlScheme(nlPrompt);
      setForm((f) => ({
        ...f,
        district: extracted.district,
        sector: extracted.sector,
        women_owned_only: extracted.women_owned_only,
        subsidy_amount: extracted.subsidy_amount,
        max_budget: extracted.max_budget,
        name: f.name || `${extracted.sector} scheme - ${extracted.district}`,
      }));
      setNlNote(note);
    } catch {
      setNlNote("Could not parse that description - please fill the form manually below.");
    } finally {
      setNlLoading(false);
    }
  }

  async function handleSave() {
    setErrorMsg("");
    setSaveLoading(true);
    try {
      const scheme = await api.createScheme(form);
      setSavedScheme(scheme);
      setSimResult(null);
    } catch (err) {
      setErrorMsg(err?.response?.data?.detail?.[0]?.msg || "Could not save the scheme. Check required fields.");
    } finally {
      setSaveLoading(false);
    }
  }

  async function handleSimulate() {
    setErrorMsg("");
    setSimLoading(true);
    try {
      let scheme = savedScheme;
      if (!scheme) {
        scheme = await api.createScheme(form);
        setSavedScheme(scheme);
      }
      const result = await api.simulateScheme(scheme.id);
      setSimResult(result);
    } catch (err) {
      setErrorMsg("Simulation failed. Check the API connection and required fields.");
    } finally {
      setSimLoading(false);
    }
  }

  return (
    <AppLayout title="Scheme Builder" subtitle="Design and simulate an MSME subsidy scheme">
      <div className="flex justify-end mb-6">
        <SynthDataBadge />
      </div>

      {/* Natural language creator */}
      <form onSubmit={handleNlSubmit} className="bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Wand2 size={16} className="text-marigold-400" />
          <h3 className="font-display text-sm font-semibold text-white/85">Describe the scheme in plain language</h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={nlPrompt}
            onChange={(e) => setNlPrompt(e.target.value)}
            placeholder="e.g. Create a subsidy scheme for women-owned textile MSMEs in Coimbatore with ₹50,000 subsidy and ₹10 crore budget."
            className="flex-1 bg-ink-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-body text-sm focus-ring focus:border-verdigris-400/50 outline-none"
          />
          <button
            type="submit"
            disabled={nlLoading}
            className="shrink-0 bg-marigold-500 hover:bg-marigold-400 disabled:opacity-60 text-ink-950 font-body font-medium text-sm rounded-lg px-4 py-2.5 transition-colors focus-ring flex items-center gap-2 justify-center"
          >
            <Sparkles size={15} />
            {nlLoading ? "Reading..." : "Auto-fill form"}
          </button>
        </div>
        {nlNote && <p className="text-xs text-white/40 font-body mt-3">{nlNote}</p>}
      </form>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Form */}
        <div className="xl:col-span-3 bg-ink-800 border border-white/5 rounded-2xl p-6 shadow-panel">
          <h3 className="font-display text-sm font-semibold text-white/85 mb-5">Scheme Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Scheme Name" span2>
              <input className={inputCls} value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Women Textile Subsidy 2026" />
            </Field>

            <Field label="Description" span2>
              <textarea className={inputCls} rows={2} value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Short internal description" />
            </Field>

            <Field label="Sector">
              <select className={inputCls} value={form.sector} onChange={(e) => update("sector", e.target.value)}>
                {(reference?.sectors || ["All Sectors"]).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>

            <Field label="District">
              <select className={inputCls} value={form.district} onChange={(e) => update("district", e.target.value)}>
                {(reference?.districts || ["All Districts"]).map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>

            <Field label="Enterprise Type">
              <select className={inputCls} value={form.enterprise_type} onChange={(e) => update("enterprise_type", e.target.value)}>
                {(reference?.enterprise_types || ["All Types"]).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>

            <Field label="Priority Category">
              <select className={inputCls} value={form.priority_category} onChange={(e) => update("priority_category", e.target.value)}>
                {["General", "Women-led", "SC/ST", "Rural", "Export-oriented"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>

            <Field label="Turnover Limit (₹ lakh)">
              <input type="number" className={inputCls} value={form.turnover_limit_lakh} onChange={(e) => update("turnover_limit_lakh", Number(e.target.value))} />
            </Field>

            <Field label="Investment Limit (₹ lakh)">
              <input type="number" className={inputCls} value={form.investment_limit_lakh} onChange={(e) => update("investment_limit_lakh", Number(e.target.value))} />
            </Field>

            <Field label="Subsidy Amount (₹)">
              <input type="number" className={inputCls} value={form.subsidy_amount} onChange={(e) => update("subsidy_amount", Number(e.target.value))} />
            </Field>

            <Field label="Maximum Budget (₹)">
              <input type="number" className={inputCls} value={form.max_budget} onChange={(e) => update("max_budget", Number(e.target.value))} />
            </Field>

            <Field label="Duration (months)">
              <input type="number" className={inputCls} value={form.duration_months} onChange={(e) => update("duration_months", Number(e.target.value))} />
            </Field>

            <div className="flex items-center gap-5 sm:col-span-2 pt-1">
              <Checkbox label="Women-owned only" checked={form.women_owned_only} onChange={(v) => update("women_owned_only", v)} />
              <Checkbox label="Startup support only" checked={form.startup_support_only} onChange={(v) => update("startup_support_only", v)} />
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 text-sm text-kumkum-400 bg-kumkum-500/10 border border-kumkum-500/20 rounded-lg px-3 py-2 font-body">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={saveLoading || !form.name}
              className="flex-1 flex items-center justify-center gap-2 bg-ink-700 hover:bg-ink-600 disabled:opacity-50 text-white font-body text-sm font-medium rounded-lg py-2.5 transition-colors focus-ring"
            >
              <Save size={16} /> {saveLoading ? "Saving..." : "Save Scheme"}
            </button>
            <button
              onClick={handleSimulate}
              disabled={simLoading || !form.name}
              className="flex-1 flex items-center justify-center gap-2 bg-verdigris-500 hover:bg-verdigris-400 disabled:opacity-50 text-white font-body text-sm font-medium rounded-lg py-2.5 transition-colors focus-ring"
            >
              <PlayCircle size={16} /> {simLoading ? "Simulating..." : "Run Simulation"}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="xl:col-span-2 flex flex-col gap-5">
          {!simResult ? (
            <div className="bg-ink-800 border border-white/5 rounded-2xl p-8 shadow-panel flex flex-col items-center justify-center text-center h-full min-h-[320px]">
              <Sparkles size={26} className="text-white/20 mb-3" />
              <p className="text-sm text-white/40 font-body max-w-xs">
                Fill in the scheme details and click <span className="text-white/70">Run Simulation</span> to
                estimate impact against the sample MSME dataset.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-ink-800 border border-white/5 rounded-2xl p-6 shadow-panel flex items-center gap-6">
                <RippleGauge score={simResult.policy_score} size={130} />
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 flex-1">
                  <Stat label="Eligible MSMEs" value={simResult.eligible_msmes} />
                  <Stat label="Funded MSMEs" value={simResult.funded_msmes} />
                  <Stat label="Budget Used" value={inr(simResult.budget_used)} />
                  <Stat label="Budget Remaining" value={inr(simResult.budget_remaining)} />
                  <Stat label="Employment Generated" value={simResult.employment_generated} />
                  <Stat label="Women Participation" value={`${simResult.women_participation_pct}%`} />
                  <Stat label="Districts Covered" value={`${simResult.districts_covered}`} />
                  <Stat label="Avg. Subsidy" value={inr(simResult.average_subsidy)} />
                </div>
              </div>

              <div className="bg-ink-800 border border-white/5 rounded-2xl p-5 shadow-panel">
                <h3 className="font-display text-sm font-semibold text-white/85 mb-3">AI Recommendations</h3>
                <div className="space-y-3">
                  {simResult.recommendations.map((rec, i) => {
                    const Icon = REC_ICON[rec.type] || Info;
                    const tone =
                      rec.type === "balanced" ? "text-sage-500 bg-sage-500/10 border-sage-500/20"
                      : rec.type === "no_eligible_msmes" ? "text-kumkum-400 bg-kumkum-500/10 border-kumkum-500/20"
                      : rec.type === "reduce_subsidy" || rec.type === "raise_turnover_limit" ? "text-verdigris-300 bg-verdigris-500/10 border-verdigris-500/20"
                      : "text-marigold-400 bg-marigold-500/10 border-marigold-500/20";
                    return (
                      <div key={i} className={`border rounded-xl p-3.5 ${tone}`}>
                        <div className="flex items-start gap-2.5">
                          <Icon size={16} className="mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-body font-medium text-white/90">{rec.message}</p>
                            <p className="text-xs font-body text-white/50 mt-1">{rec.reason}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

const inputCls =
  "w-full bg-ink-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-body text-sm focus-ring focus:border-verdigris-400/50 outline-none";

function Field({ label, children, span2 }) {
  return (
    <div className={span2 ? "sm:col-span-2" : ""}>
      <label className="block text-xs uppercase tracking-wide text-white/45 font-body mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Checkbox({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm font-body text-white/70 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded accent-verdigris-500"
      />
      {label}
    </label>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-white/40 font-body">{label}</div>
      <div className="font-mono text-base text-white/90 mt-0.5">{value}</div>
    </div>
  );
}
