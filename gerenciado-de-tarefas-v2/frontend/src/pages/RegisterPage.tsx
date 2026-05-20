import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../services/auth";

export function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const getPasswordStrength = (pass: string) => {
    if (!pass) return { label: "", color: "transparent", width: "0%" };
    if (pass.length < 6)
      return { label: "Muito Fraca", color: "#ffb4ab", width: "25%" };
    if (pass.length < 8)
      return { label: "Fraca", color: "#ffd8a8", width: "50%" };
    const hasNumbers = /\d/.test(pass);
    const hasLetters = /[a-zA-Z]/.test(pass);
    const hasCaps = /[A-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);
    if (hasNumbers && hasCaps && hasSpecial && pass.length >= 8)
      return { label: "Forte", color: "#a8ffb4", width: "100%" };
    if (hasNumbers && hasLetters)
      return { label: "Média", color: "#fadb87", width: "75%" };
    return { label: "Fraca", color: "#ffd8a8", width: "50%" };
  };
  const strength = getPasswordStrength(password);
  const passwordsMatch = confirm === "" || password === confirm;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("As senhas não conferem");
      return;
    }
    setLoading(true);
    try {
      await register({ email, password, full_name: fullName });
      navigate("/login");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Registro falhou");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="hero-section">
      <div className="hero-glow hero-glow-left" />
      <div className="hero-glow hero-glow-right" />

      <div className="w-full max-w-[480px] z-10 mx-auto">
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
          <p style={{ color: "var(--text-muted)" }}>
            Productivity Suite Registration
          </p>
        </div>

        <div className="glass-card rounded-xl p-xl" style={{ padding: 24 }}>
          <header style={{ marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Create Account</h2>
            <p style={{ margin: "6px 0 0", color: "var(--text-muted)" }}>
              Enter your details to begin tracking productivity.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-md">
            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: 6,
                  color: "var(--text-muted)",
                }}
              >
                Full Name
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                className="input-field"
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <div>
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
            </div>

            <div style={{ marginBottom: 12 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <label style={{ color: "var(--text-muted)" }}>Password</label>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field"
                style={{ marginBottom: 4 }}
              />
              <div
                style={{
                  height: 4,
                  width: "100%",
                  backgroundColor: "rgba(255,255,255,0.1)",
                  borderRadius: 2,
                  marginTop: 6,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: strength.width,
                    backgroundColor: strength.color,
                    transition: "all 0.3s ease-in-out",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: strength.color,
                  minHeight: 14,
                  marginTop: 4,
                  textAlign: "right",
                }}
              >
                {strength.label}
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: 6,
                  color: "var(--text-muted)",
                }}
              >
                Confirm Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="input-field"
                style={{ marginBottom: 4 }}
              />
              {!passwordsMatch && (
                <div style={{ fontSize: 12, color: "#ffb4ab", minHeight: 14 }}>
                  As senhas são diferentes
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <input id="terms" type="checkbox" />
              <label htmlFor="terms" style={{ color: "var(--text-muted)" }}>
                I agree to the{" "}
                <a style={{ color: "var(--primary)" }} href="#">
                  Terms of Service
                </a>
              </label>
            </div>

            {error && (
              <div style={{ color: "#ffb4ab", marginBottom: 8 }}>{error}</div>
            )}

            <button
              type="submit"
              className="primary-cta"
              style={{ width: "100%", opacity: loading ? 0.8 : 1 }}
              disabled={loading}
            >
              {loading ? "Criando..." : "Create Account"}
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
              Already have an account?{" "}
              <Link
                style={{ color: "var(--primary)", fontWeight: 700 }}
                to="/login"
              >
                Log In
              </Link>
            </p>
          </footer>
        </div>

        <div
          style={{
            marginTop: 24,
            textAlign: "center",
            color: "var(--text-muted)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 16,
              marginBottom: 8,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>🔒</span> Secure & Encrypted
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>⚡</span> Instant Setup
            </span>
          </div>
          <p style={{ color: "rgba(229,226,225,0.4)", fontSize: 12 }}>
            © 2024 Task History Hub Productivity Suite. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
