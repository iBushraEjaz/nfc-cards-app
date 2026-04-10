import re
import unicodedata


def slugify(text: str) -> str:
    """Convert a name to a URL-safe slug. e.g. 'Khalid Hassan' → 'khalid-hassan'"""
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    return re.sub(r"[\s_]+", "-", text)
