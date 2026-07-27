import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSiteSettings } from "../contexts/SiteSettingsContext";

const SITE_URL = "https://gnadengemeinde.de"; // replace with real domain before going live

export default function SEO({ lang, titleKo, titleDe, descKo, descDe }) {
  const { pathname } = useLocation();
  const { settings } = useSiteSettings();

  const title = lang === "ko" ? titleKo : titleDe;
  const description = lang === "ko" ? descKo : descDe;
  const canonical = `${SITE_URL}${pathname}`;
  const ogImage = settings.logoURL || `${SITE_URL}/og-image.png`;

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = lang === "ko" ? "ko" : "de";

    setMeta("name", "description", description);
    setMeta("name", "robots", "index, follow");

    const siteName = lang === "ko"
      ? "라이프치히 한인교회"
      : "Koreanisch Evangelische Gemeinde Leipzig";
    const logoAlt = lang === "ko"
      ? "라이프치히 한인교회 로고"
      : "Koreanisch Evangelische Gemeinde Leipzig Logo";

    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", siteName);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:image", ogImage);
    setMeta("property", "og:image:alt", logoAlt);
    setMeta("property", "og:locale", lang === "ko" ? "ko_KR" : "de_DE");

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", ogImage);

    setLink("canonical", canonical);
  }, [title, description, canonical, ogImage, lang]);

  return null;
}

function setMeta(attr, name, content) {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel, href) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}
