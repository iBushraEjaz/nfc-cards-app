import Head from "next/head";
import Image from "next/image";
import SocialLink from "../../components/SocialLink";

const API = process.env.NEXT_PUBLIC_API_URL;

// ── Contact row config ────────────────────────────────────────
const CONTACT_ROWS = [
  {
    key:    "phone",
    label:  "Phone",
    icon:   "📞",
    color:  "rgba(34,197,94,0.15)",
    href:   (v) => `tel:${v}`,
  },
  {
    key:    "email",
    label:  "Email",
    icon:   "✉️",
    color:  "rgba(59,130,246,0.15)",
    href:   (v) => `mailto:${v}`,
  },
  {
    key:    "website",
    label:  "Website",
    icon:   "🌐",
    color:  "rgba(168,85,247,0.15)",
    href:   (v) => v,
    fromCompany: true,
  },
];

// ── SSR — fetch on server, NFC tap = instant render ──────────
export async function getServerSideProps({ params }) {
  try {
    const res = await fetch(`${API}/api/staff/${params.slug}`);
    if (!res.ok) return { props: { profile: null } };
    const profile = await res.json();
    return { props: { profile } };
  } catch {
    return { props: { profile: null } };
  }
}

// ── Page ──────────────────────────────────────────────────────
export default function StaffProfile({ profile }) {
  if (!profile) return <NotFound />;

  const { full_name, job_title, department, photo_url, phone, email, company } = profile;

  const photoSrc  = photo_url  ? `${API}${photo_url}`  : null;
  const logoSrc   = company.logo_url ? `${API}${company.logo_url}` : null;
  const vcardHref = `${API}/api/staff/${profile.slug ?? ""}/vcard`;

  const socialPlatforms = ["linkedin", "instagram", "twitter", "whatsapp"];

  return (
    <>
      <Head>
        <title>{full_name} — {company.name}</title>
        <meta name="description" content={`${full_name} · ${job_title} at ${company.name}`} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Open Graph — looks great when link is shared */}
        <meta property="og:title"       content={`${full_name} — ${company.name}`} />
        <meta property="og:description" content={job_title} />
        {photoSrc && <meta property="og:image" content={photoSrc} />}
      </Head>

      <div className="profile-page">

        {/* Company header */}
        <header className="profile-header">
          {logoSrc
            ? <Image src={logoSrc} alt={company.name} width={140} height={44}
                className="company-logo" priority />
            : <span className="company-name">{company.name}</span>
          }
          {logoSrc && <span className="company-name">{company.name}</span>}
        </header>

        {/* Main card */}
        <div className="profile-card">

          {/* Photo banner */}
          <div className="photo-banner">
            {photoSrc
              ? <Image
                  src={photoSrc}
                  alt={full_name}
                  width={96}
                  height={96}
                  className="profile-photo"
                  priority
                />
              : <div className="profile-photo-placeholder">👤</div>
            }
          </div>

          {/* Identity */}
          <div className="profile-identity">
            <h1 className="profile-name">{full_name}</h1>
            <p className="profile-title">{job_title}</p>
            {department && <p className="profile-dept">{department}</p>}
          </div>

          <div className="divider" />

          {/* Contact actions */}
          <div className="contact-actions">
            {CONTACT_ROWS.map(({ key, label, icon, color, href, fromCompany }) => {
              const value = fromCompany ? company[key] : profile[key];
              if (!value) return null;
              return (
                <a key={key} href={href(value)} className="contact-btn">
                  <span className="contact-icon" style={{ background: color }}>
                    {icon}
                  </span>
                  <span className="contact-label">
                    <span>{label}</span>
                    <span>{value}</span>
                  </span>
                </a>
              );
            })}

            {/* VCard — primary CTA */}
            <a href={vcardHref} download className="vcard-btn">
              <span>＋</span> Save to Contacts
            </a>
          </div>

          <div className="divider" />

          {/* Social links */}
          {socialPlatforms.some((p) => company[p]) && (
            <div className="social-section">
              <p className="social-title">Follow Us</p>
              <div className="social-links">
                {socialPlatforms.map((p) => (
                  <SocialLink key={p} platform={p} url={company[p]} />
                ))}
              </div>
            </div>
          )}

        </div>

        <p className="profile-footer">{company.name} · Digital ID</p>
      </div>
    </>
  );
}

// ── 404 / Inactive ────────────────────────────────────────────
function NotFound() {
  return (
    <>
      <Head><title>Profile Not Found</title></Head>
      <div className="not-found">
        <span style={{ fontSize: "2.5rem" }}>🪪</span>
        <h1>Profile Not Found</h1>
        <p>This card may be inactive or the link is invalid.</p>
      </div>
    </>
  );
}
