import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";

const DEMO_ROLES = [
  { role: "Administrator", username: "admin", password: "admin123" },
  { role: "State Officer", username: "state", password: "state123" },
  { role: "District Officer", username: "district", password: "district123" },
  { role: "Analyst", username: "analyst", password: "analyst123" },
];

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(username, password);
      login(data);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          "Could not sign in. Check the API is running at " + (import.meta.env.VITE_API_BASE || "http://localhost:8000")
      );
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(cred) {
    setUsername(cred.username);
    setPassword(cred.password);
  }

  return (
    <div className="min-h-screen bg-ink-900 flex items-center justify-center px-4 relative overflow-hidden">
      <RippleBackdrop />

      <div className="relative w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <svg width="52" height="52" viewBox="0 0 34 34" fill="none" className="mb-4">
            <circle cx="17" cy="17" r="16" fill="#172037" stroke="#3FB3AB" strokeWidth="1.2" />
            <circle cx="17" cy="17" r="11" stroke="#3FB3AB" strokeWidth="1" opacity="0.55" />
            <circle cx="17" cy="17" r="6" stroke="#E8A33D" strokeWidth="1.4" />
            <circle cx="17" cy="17" r="1.6" fill="#E8A33D" />
          </svg>
          <h1 className="font-display text-2xl font-semibold text-white tracking-tight">Thitta-Murasu AI</h1>
          <p className="text-sm text-white/40 font-body mt-1 text-center">
            MSME Policy Intelligence Platform
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-ink-800 border border-white/5 rounded-2xl p-7 shadow-panel"
        >
          <div className="mb-4">
            <label className="block text-xs uppercase tracking-wide text-white/45 font-body mb-1.5">
              Username
            </label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-ink-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-body text-sm focus-ring focus:border-verdigris-400/50 outline-none"
              placeholder="e.g. admin"
              autoFocus
            />
          </div>
          <div className="mb-5">
            <label className="block text-xs uppercase tracking-wide text-white/45 font-body mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-ink-900 border border-white/10 rounded-lg px-3.5 py-2.5 text-white font-body text-sm focus-ring focus:border-verdigris-400/50 outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="mb-4 text-sm text-kumkum-400 bg-kumkum-500/10 border border-kumkum-500/20 rounded-lg px-3 py-2 font-body">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-verdigris-500 hover:bg-verdigris-400 disabled:opacity-60 text-white font-body font-medium text-sm rounded-lg py-2.5 transition-colors focus-ring"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-5 bg-ink-800/50 border border-white/5 rounded-xl p-4">
          <p className="text-[11px] uppercase tracking-wide text-white/35 font-body mb-2.5">
            Demo access - pick a role
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ROLES.map((cred) => (
              <button
                key={cred.role}
                type="button"
                onClick={() => fillDemo(cred)}
                className="text-left text-xs font-body text-white/60 hover:text-verdigris-300 hover:bg-white/5 rounded-lg px-2.5 py-2 transition-colors focus-ring"
              >
                {cred.role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RippleBackdrop() {
  return (
    <svg
      className="absolute -right-24 -top-24 opacity-40 pointer-events-none"
      width="520"
      height="520"
      viewBox="0 0 520 520"
      fill="none"
    >
      {[220, 170, 120, 70].map((r) => (
        <circle key={r} cx="260" cy="260" r={r} stroke="#0F6E6E" strokeWidth="1" opacity={r / 400} />
      ))}
    </svg>
  );
}
