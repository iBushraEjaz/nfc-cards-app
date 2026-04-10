import { useState, useEffect } from "react";
import Head from "next/head";
import Image from "next/image";
import Layout from "../../components/Layout";
import { getCompany, updateCompany, uploadCompanyLogo } from "../../utils/api";

const FIELDS = [
  { key: "name",      label: "Company Name",  type: "text" },
  { key: "website",   label: "Website",       type: "url"  },
  { key: "linkedin",  label: "LinkedIn URL",  type: "url"  },
  { key: "instagram", label: "Instagram URL", type: "url"  },
  { key: "twitter",   label: "Twitter URL",   type: "url"  },
  { key: "whatsapp",  label: "WhatsApp",      type: "text" },
];

export default function AdminCompany() {
  const [company, setCompany]   = useState(null);
  const [form, setForm]         = useState({});
  const [saving, setSaving]     = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg]           = useState("");

  useEffect(() => {
    getCompany().then(({ data }) => {
      setCompany(data);
      setForm(data);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const { data } = await updateCompany(form);
      setCompany(data);
      setMsg("Saved successfully");
    } catch {
      setMsg("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await uploadCompanyLogo(file);
      setCompany(data);
    } finally {
      setUploading(false);
    }
  };

  if (!company) return <Layout title="Company Settings"><p className="muted">Loading…</p></Layout>;

  const logoSrc = company.logo_url
    ? `${process.env.NEXT_PUBLIC_API_URL}${company.logo_url}`
    : null;

  return (
    <>
      <Head><title>Company Settings — Admin</title></Head>
      <Layout title="Company Settings">
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: 640 }}>

          {/* Logo */}
          <div className="card col">
            <p style={{ fontWeight: 600 }}>Company Logo</p>
            {logoSrc && (
              <Image src={logoSrc} alt="logo" width={120} height={60}
                style={{ objectFit: "contain", borderRadius: 8 }} />
            )}
            <label className="btn btn-ghost" style={{ width: "fit-content" }}>
              {uploading ? "Uploading…" : "Upload Logo"}
              <input type="file" accept="image/*" hidden onChange={handleLogo} />
            </label>
          </div>

          {/* Social & Info */}
          <form className="card col" onSubmit={handleSave}>
            <div className="grid-2">
              {FIELDS.map(({ key, label, type }) => (
                <div className="field" key={key}>
                  <label>{label}</label>
                  <input
                    className="input"
                    type={type}
                    value={form[key] ?? ""}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>

            {msg && (
              <p style={{ color: msg.includes("success") ? "var(--clr-success)" : "var(--clr-danger)", fontSize: "0.85rem" }}>
                {msg}
              </p>
            )}

            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>

        </div>
      </Layout>
    </>
  );
}
