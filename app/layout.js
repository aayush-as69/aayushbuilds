import localFont from "next/font/local";
import Link from "next/link";
import { calendar, IST, labels } from "@/data/editions";
import { narrowOn } from "@/data/cards";
import { looks } from "@/data/looks";
import BarColour from "@/components/BarColour";
import { EditionProvider } from "@/components/Editions";
import Navbar from "@/components/Navbar";
import ConsoleGreeting from "@/components/ConsoleGreeting";
import Footer from "@/components/Footer";
import PageTransitions from "@/components/PageTransitions";
import { profile, siteUrl } from "@/data/site";
import "./globals.css";

const instrument = localFont({
  src: "../public/fonts/instrument-sans.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-instrument",
});

// A roman from the 1670s, for the names and numbers on the cards.
const card = localFont({
  src: "../public/fonts/double-pica.woff2",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-card",
});

const title = "Aayush Singh · Software Developer";
const description = "Aayush Singh is a Computer Science student in Greater Noida who builds web apps and AI tools. See his projects, what each one does and how it was built.";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | AayushBuilds" },
  description,
  authors: [{ name: profile.name }],
  openGraph: { title, description, siteName: profile.brand, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const themeInit = `try {
  const theme = localStorage.getItem("ab:theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}
{
  const calendar = ${JSON.stringify(calendar)};
  const day = new Date(Date.now() + ${IST}).toISOString().slice(0, 10);
  let saved;
  try { saved = localStorage.getItem("ab:edition"); } catch {}
  // A shared link can ask for a look. It counts for this visit only.
  const names = ${JSON.stringify(Object.keys(labels))}, asked = new URLSearchParams(location.search).get("edition");
  if (names.includes(asked)) saved = asked;
  const root = document.documentElement;
  const edition = root.dataset.edition = saved !== "auto" && names.includes(saved)
    ? saved : calendar[day] || calendar[day.slice(5)] || "classic";
  root.toggleAttribute("data-act", ${JSON.stringify(["winter", ...Object.keys(looks)])}.includes(edition));
  // Ask for the first picture of the table at once, and only for this season's.
  if (location.pathname === "/") {
    const size = !${JSON.stringify(Object.keys(looks))}.includes(edition) && matchMedia(edition === "winter" ? "${narrowOn("winter")}" : "${narrowOn()}").matches ? "narrow" : "wide";
    const first = "/table/" + (edition === "classic" ? "" : edition + "/") + size + "/flowforge.avif";
    root.style.setProperty("--first", 'url("' + first + '")');
    document.head.append(Object.assign(document.createElement("link"), { rel: "preload", as: "image", type: "image/avif", href: first, fetchPriority: "high" }));
  }
}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${instrument.variable} ${card.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        {/* The colour of the phone's own bar, until BarColour knows better. */}
        <meta name="theme-color" content="#f7f6f2" />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <Link href="#main" className="skip-link">Skip to main content</Link>
        <BarColour />
        <ConsoleGreeting />
        <PageTransitions />
        <EditionProvider>
          <Navbar />
          {children}
        </EditionProvider>
        <Footer />
      </body>
    </html>
  );
}
