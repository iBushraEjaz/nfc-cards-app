// Social platform config — icon emoji + display label
const PLATFORMS = {
  linkedin:  { icon: "💼", label: "LinkedIn"  },
  instagram: { icon: "📸", label: "Instagram" },
  twitter:   { icon: "𝕏",  label: "Twitter"   },
  whatsapp:  { icon: "💬", label: "WhatsApp"  },
  website:   { icon: "🌐", label: "Website"   },
};

export default function SocialLink({ platform, url }) {
  const meta = PLATFORMS[platform];
  if (!meta || !url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      className="social-link"
    >
      <span>{meta.icon}</span>
      <span>{meta.label}</span>
    </a>
  );
}
