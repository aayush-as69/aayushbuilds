import { profile } from "@/data/site";

// Title, description and address for one page, repeated for link previews. The preview picture
// comes from the opengraph-image file next to the page.
export function pageMetadata({ title, description, path, type = "website" }) {
  const share = { title: `${title} · ${profile.name}`, description };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...share, url: path, siteName: profile.brand, type },
    twitter: { ...share, card: "summary_large_image" },
  };
}
