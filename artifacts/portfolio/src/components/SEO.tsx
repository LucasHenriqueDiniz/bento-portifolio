import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { removeDefaultTitle } from "@/lib/defaultSeoTags";
import { pageHead, type PageSeo } from "@/lib/seo";

interface SEOProps extends PageSeo {
  lang?: string;
  noindex?: boolean;
}

export default function SEO({ lang, noindex = false, ...page }: SEOProps) {
  const { i18n } = useTranslation("common");
  // A page read in English must not say it is Portuguese, or screen readers read the
  // English text with Portuguese pronunciation. Pages that know their language pass it.
  const head = pageHead(page, (lang ?? i18n.language)?.startsWith("en") ? "en" : "pt");

  useEffect(() => removeDefaultTitle(), []);

  // On the server, functions/_middleware.ts writes the head.
  if (typeof document === "undefined") return null;

  return (
    <Helmet>
      <html lang={head.lang} />
      <title>{head.title}</title>
      <meta name="description" content={head.description} />
      {noindex && <meta name="robots" content="noindex" />}
      {head.structuredData.map((block, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(block)}
        </script>
      ))}

      {/* Open Graph */}
      <meta property="og:title" content={head.title} />
      <meta property="og:description" content={head.description} />
      <meta property="og:image" content={head.image} />
      <meta property="og:image:width" content={head.imageWidth} />
      <meta property="og:image:height" content={head.imageHeight} />
      <meta property="og:image:alt" content={head.imageAlt} />
      <meta property="og:type" content={head.type} />
      {head.url && <meta property="og:url" content={head.url} />}
      <meta property="og:site_name" content="lucashdo" />
      <meta property="og:locale" content={head.locale} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@lucashdo" />
      <meta name="twitter:title" content={head.title} />
      <meta name="twitter:description" content={head.description} />
      <meta name="twitter:image" content={head.image} />
      <meta name="twitter:image:alt" content={head.imageAlt} />

      {/* Canonical */}
      {head.url && <link rel="canonical" href={head.url} />}
    </Helmet>
  );
}
