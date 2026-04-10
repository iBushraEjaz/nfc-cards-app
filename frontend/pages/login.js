import { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { login } from "../utils/api";
import { saveToken, getRole } from "../utils/auth";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm]     = useState({ email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await login(form.email, form.password);
      saveToken(data.access_token);
      const role = getRole();
      router.push(role === "admin" ? "/admin" : "/employee");
    } catch (err) {
      setError(err.response?.data?.detail ?? "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head><title>Login — NFC ID System</title></Head>
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
      }}>
        <div className="card" style={{ width: "100%", maxWidth: 400 }}>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "0.25rem" }}>
            Sign In
          </h1>
          <p className="muted" style={{ marginBottom: "1.5rem" }}>
            NFC Employee ID System
          </p>

          <form onSubmit={handleSubmit} className="col">
            <div className="field">
              <label>Email</label>
              <input
                className="input"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                className="input"
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {error && <p className="error">{error}</p>}

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
