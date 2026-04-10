import { useState, useEffect } from "react";
import Head from "next/head";
import Image from "next/image";
import Layout from "../../components/Layout";
import StatusBadge from "../../components/StatusBadge";
import { getMyProfile, uploadMyPhoto } from "../../utils/api";

const READONLY_FIELDS = [
  { key: "full_name",  label: "Full Name"   },
  { key: "job_title",  label: "Job Title"   },
  { key: "department", label: "Department"  },
  { key: "email",      label: "Email"       },
];

export default function EmployeeDashboard() {
  const [profile, setProfile]     = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState("");

  useEffect(() => {
    getMyProfile().then(({ data }) => setProfile(data));
  }, []);

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const { data } = await uploadMyPhoto(file);
      setProfile(data);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  if (!profile) return <Layout title="My Profile"><p className="muted">Loading…</p></Layout>;

  const photoSrc = profile.photo_url
    ? `${process.env.NEXT_PUBLIC_API_URL}${profile.photo_url}`
    : null;

  const nfcUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/staff/${profile.slug}`;

  return (
    <>
      <Head><title>My Profile — NFC ID</title></Head>
      <Layout title="My Profile">
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", maxWidth: 560 }}>

          {/* Photo */}
          <div className="card row" style={{ gap: "1.5rem" }}>
            <div style={{
              width: 90, height: 90, borderRadius: "50%",
              background: "var(--clr-border)",
              overflow: "hidden", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {photoSrc
                ? <Image src={photoSrc} alt="profile" width={90} height={90} style={{ objectFit: "cover" }} />
                : <span style={{ fontSize: "2rem", color: "var(--clr-muted)" }}>👤</span>
              }
            </div>

            <div className="col" style={{ gap: "0.5rem" }}>
              <p style={{ fontWeight: 600 }}>{profile.full_name}</p>
              <p className="muted">{profile.job_title}</p>
              <label className="btn btn-ghost" style={{ width: "fit-content", fontSize: "0.8rem" }}>
                {uploading ? "Uploading…" : "Change Photo"}
                <input type="file" accept="image/*" hidden onChange={handlePhoto} />
              </label>
              {error && <p className="error">{error}</p>}
            </div>
          </div>

          {/* Read-only fields */}
          <div className="card col">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <p style={{ fontWeight: 600 }}>Profile Details</p>
              <StatusBadge active={profile.is_active} />
            </div>

            <div className="grid-2">
              {READONLY_FIELDS.map(({ key, label }) => (
                <div className="field" key={key}>
                  <label>{label}</label>
                  <input className="input" readOnly value={profile[key] ?? "—"} />
                </div>
              ))}
            </div>

            <p className="muted" style={{ fontSize: "0.78rem" }}>
              ⓘ Name and job title can only be changed by an admin.
            </p>
          </div>

          {/* NFC URL */}
          <div className="card col">
            <p style={{ fontWeight: 600 }}>Your NFC Link</p>
            <div className="row">
              <input className="input" readOnly value={nfcUrl} style={{ flex: 1 }} />
              <button
                className="btn btn-ghost"
                onClick={() => navigator.clipboard.writeText(nfcUrl)}
              >
                Copy
              </button>
            </div>
            <p className="muted" style={{ fontSize: "0.78rem" }}>
              This is the URL encoded on your physical NFC card.
            </p>
          </div>

        </div>
      </Layout>
    </>
  );
}
