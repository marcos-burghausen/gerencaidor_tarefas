import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { login } from "../services/auth";
import { useAuthStore } from "../stores/authStore";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const storeLogin = useAuthStore((state) => state.login);

  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname || "/app";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Preencha email e senha");
      return;
    }

    setLoading(true);
    try {
      const response = await login({ email, password });
      storeLogin(response.user, response.access_token);
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Falha no login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hero-section">
      <div className="hero-glow hero-glow-left" />
      <div className="hero-glow hero-glow-right" />

      <div className="w-full max-w-[420px] z-10 mx-auto">
        <div
          className="flex flex-col items-center mb-xl"
          style={{ marginBottom: "24px" }}
        >
          <div
            className="brand-icon"
            style={{
              width: 64,
              height: 64,
              borderRadius: 12,
              marginBottom: 12,
            }}
          >
            <img
              src="https://lh3.googleusercontent.com/aida/ADBb0uiw3wxUS0aCxxY_wFbdgJ9z6P6FUag1iTwq6_JOswDuLVTJVUt45dnzWt3TDPrSR8JvSOMGL1O99J-QhLWCRM9KJVB6I3TKMESE2IgeA8F561SZdsWtgVoQ0sTggSs0c0sJ0DmwtpCn6InCY8NKyJOYzXgUle2-DO8QCK8tCU0fKIMNLWjojYFfE1agnWr0a-9Lk9WpQrN1AOzz33hkQpcX4P2zXAoVZmeM6MKg0BMD3AUfDuCusZuUVw5P"
              alt="logo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: 12,
              }}
            />
          </div>
          <h1 style={{ fontSize: 28, margin: 0, marginBottom: 6 }}>
            Task History Hub
          </h1>
          <p style={{ color: "var(--text-muted)" }}>Sign in to your account</p>
        </div>

        <div className="glass-card rounded-xl p-xl" style={{ padding: 24 }}>
          <header style={{ marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Welcome back</h2>
            <p style={{ margin: "6px 0 0", color: "var(--text-muted)" }}>
              Enter your credentials to continue.
            </p>
          </header>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: 6,
                  color: "var(--text-muted)",
                }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="input-field"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: 6,
                  color: "var(--text-muted)",
                }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
              />
            </div>

            {error && (
              <div style={{ color: "#ffb4ab", marginBottom: 8 }}>{error}</div>
            )}

            <button
              type="submit"
              className="primary-cta"
              style={{ width: "100%" }}
              disabled={loading}
            >
              {loading ? "Entrando..." : "Sign In"}
            </button>
          </form>

          <footer
            style={{
              marginTop: 18,
              paddingTop: 18,
              borderTop: "1px solid rgba(66,71,84,0.35)",
              textAlign: "center",
            }}
          >
            <p style={{ color: "var(--text-muted)" }}>
              Don’t have an account?{" "}
              <Link
                style={{ color: "var(--primary)", fontWeight: 700 }}
                to="/register"
              >
                Create one
              </Link>
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
