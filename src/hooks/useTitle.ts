import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { defaultDescription, defaultImage, defaultTitle, routeMeta, siteName, type Meta } from "../seo/meta";

function setTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const meta = (key: string, value: string, by: "name" | "property" = "name") =>
  setTag(
    `meta[${by}="${key}"]`,
    () => {
      const el = document.createElement("meta");
      el.setAttribute(by, key);
      return el;
    },
    "content",
    value,
  );

// The prerendered HTML already carries the right tags for a first visit. This keeps them
// correct while the visitor moves around the app without a reload.
export function applyMeta(m: Meta) {
  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const origin = canonical ? new URL(canonical.href).origin : window.location.origin;
  const url = origin + m.path;
  const image = origin + (m.image ?? defaultImage);

  document.title = m.title;
  meta("description", m.description);
  meta("robots", m.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1");
  meta("og:title", m.title, "property");
  meta("og:description", m.description, "property");
  meta("og:url", url, "property");
  meta("og:image", image, "property");
  meta("og:site_name", siteName, "property");
  meta("twitter:title", m.title);
  meta("twitter:description", m.description);
  meta("twitter:image", image);
  setTag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", url);
}

// Pages with fixed metadata look it up by path. Dynamic pages call useMeta with their own.
export function useMeta(m?: Meta) {
  const key = m ? `${m.path}|${m.title}|${m.description}` : "";
  useEffect(() => {
    if (m) applyMeta(m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export function useTitle(title?: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    const known = routeMeta[pathname];
    applyMeta(known ?? { path: pathname, title: title ? `${title} · ${siteName}` : defaultTitle, description: defaultDescription });
  }, [title, pathname]);
}
