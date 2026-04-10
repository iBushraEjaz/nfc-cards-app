import { useRouter } from "next/router";
import Link from "next/link";
import { clearToken, getRole } from "../utils/auth";

const NAV = {
  admin: [
    { href: "/admin",         label: "Employees" },
    { href: "/admin/company", label: "Company"   },
  ],
  employee: [
    { href: "/employee", label: "My Profile" },
  ],
};

export default function Layout({ children, title = "Dashboard" }) {
  const router = useRouter();
  const role   = getRole();
  const links  = NAV[role] ?? [];

  const logout = () => {
    clearToken();
    router.push("/login");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        background: "var(--clr-surface)",
        borderRight: "1px solid var(--clr-border)",
        padding: "2rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
        flexShrink: 0,
      }}>
        <p style={{ fontSize: "0.75rem", color: "var(--clr-muted)", marginBottom: "1rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          {role === "admin" ? "Admin Panel" : "My Account"}
        </p>

        {links.map(({ href, label }) => (
          <Link key={href} href={href} style={{
            padding: "0.55rem 0.85rem",
            borderRadius: "var(--radius)",
            fontSize: "0.9rem",
            fontWeight: 500,
            background: router.pathname === href ? "rgba(59,130,246,0.15)" : "transparent",
            color: router.pathname === href ? "var(--clr-primary)" : "var(--clr-muted)",
            transition: "all var(--transition)",
          }}>
            {label}
          </Link>
        ))}

        <button
          onClick={logout}
          className="btn btn-ghost"
          style={{ marginTop: "auto", justifyContent: "center" }}
        >
          Logout
        </button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "1.75rem" }}>
          {title}
        </h1>
        {children}
      </main>
    </div>
  );
}
