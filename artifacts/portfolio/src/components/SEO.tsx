import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: string;
  url?: string;
  lang?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const defaultTitle = "Lucas Diniz — Full-stack Developer";
const defaultDescription =
  "Portfolio de Lucas Diniz — Desenvolvedor full-stack apaixonado por código, design e transformar ideias em realidade.";
const defaultImage = "https://lucashdo.com/ogImage.png";
const siteUrl = "https://lucashdo.com";

export default function SEO({
  title,
  description,
  image,
  type = "website",
  url,
  lang: langProp,
  noindex = false,
  structuredData,
}: SEOProps) {
  const { i18n } = useTranslation();
  // The text follows the language i18next picked, so <html lang> follows it too: screen readers
  // choose their voice from it. Anything but English falls back to Portuguese, like the text.
  const lang = langProp ?? (i18n.language?.split("-")[0] === "en" ? "en" : "pt-BR");
  const fullTitle = title ? `${title} — Lucas Diniz` : defaultTitle;
  const metaDescription = description || defaultDescription;
  const metaImage = image || defaultImage;
  const metaUrl = url ? `${siteUrl}${url}` : siteUrl;
  const jsonLdBlocks = structuredData
    ? Array.isArray(structuredData)
      ? structuredData
      : [structuredData]
    : [];

  return (
    <Helmet>
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {noindex && <meta name="robots" content="noindex" />}
      {jsonLdBlocks.map((block, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(block)}
        </script>
      ))}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={metaImage} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={metaUrl} />
      <meta property="og:site_name" content="lucashdo" />
      <meta property="og:locale" content={lang.replace("-", "_")} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@lucashdo" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={metaImage} />

      {/* Canonical */}
      <link rel="canonical" href={metaUrl} />
    </Helmet>
  );
}
