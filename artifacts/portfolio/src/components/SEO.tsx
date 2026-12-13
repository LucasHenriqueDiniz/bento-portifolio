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
  lang,
  noindex = false,
  structuredData,
}: SEOProps) {
  const { i18n } = useTranslation();
  // A page read in English must not say it is Portuguese, or screen readers read the
  // English text with Portuguese pronunciation. Pages that know their language pass it.
  const pageLang = lang ?? (i18n.language?.startsWith("en") ? "en" : "pt-BR");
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
      <html lang={pageLang} />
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
      <meta property="og:locale" content={pageLang.startsWith("en") ? "en_US" : "pt_BR"} />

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
