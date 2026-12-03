import schemaData from "../data/seo-schema.json";
import { useEffect } from "react";
import type { PortfolioData } from "../types/portfolio";

const setNamedMeta = (name: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.name = name;
    document.head.append(element);
  }
  element.content = content;
};

const setPropertyMeta = (property: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.append(element);
  }
  element.content = content;
};

const setCanonicalUrl = (url: string) => {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.append(element);
  }
  element.href = url;
};

export const SeoMetadata = ({ data }: { data: PortfolioData }) => {
  useEffect(() => {
    const { site } = data;
    const imageUrl = new URL(site.image, site.url).href;
    const crawlDirective = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

    document.title = site.title;
    document.documentElement.lang = site.language;
    setCanonicalUrl(site.url);
    setNamedMeta("description", site.description);
    setNamedMeta("author", site.author);
    setNamedMeta("keywords", site.keywords.join(", "));
    setNamedMeta("robots", crawlDirective);
    setNamedMeta("googlebot", crawlDirective);
    setPropertyMeta("og:title", site.title);
    setPropertyMeta("og:description", site.description);
    setPropertyMeta("og:url", site.url);
    setPropertyMeta("og:site_name", site.siteName);
    setPropertyMeta("og:locale", site.locale);
    setPropertyMeta("og:image", imageUrl);
    setPropertyMeta("og:image:alt", site.imageAlt);
    setNamedMeta("twitter:title", site.title);
    setNamedMeta("twitter:description", site.description);
    setNamedMeta("twitter:image", imageUrl);
    setNamedMeta("twitter:image:alt", site.imageAlt);

    const schema = document.getElementById("profile-structured-data");
    if (schema) schema.textContent = JSON.stringify(schemaData);
  }, [data]);

  return null;
};