import "./globals.css";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import ConsoleGreeting from "@/components/ConsoleGreeting";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090B0A" },
    { media: "(prefers-color-scheme: light)", color: "#F6F7F5" },
  ],
};

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://aayushbuilds.vercel.app"
  ),
  title: {
    default: "Aayush Singh | AayushBuilds — Full-Stack & AI Systems Engineer",
    template: "%s | AayushBuilds",
  },
  description:
    "Portfolio of Aayush Singh (AayushBuilds) — evidence-backed AI tools, deterministic verification systems, and full-stack software built with Python, FastAPI, Flask, Next.js, and PostgreSQL.",
  keywords: [
    "Aayush Singh",
    "AayushBuilds",
    "software engineer portfolio",
    "full-stack developer",
    "AI systems engineering",
    "FastAPI",
    "Flask",
    "Next.js",
    "PostgreSQL",
  ],
  authors: [{ name: "Aayush Singh" }],
  creator: "Aayush Singh",
  openGraph: {
    title: "Aayush Singh | AayushBuilds — Full-Stack & AI Systems Engineer",
    description:
      "I build AI tools that show their evidence and keep humans in the loop — across Python, Next.js, and PostgreSQL.",
    url: "/",
    siteName: "AayushBuilds",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aayush Singh | AayushBuilds — Full-Stack & AI Systems Engineer",
    description:
      "I build AI tools that show their evidence and keep humans in the loop — across Python, Next.js, and PostgreSQL.",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Runs before first paint: restores saved theme and skips the Matrix loader when
// already viewed this session, when reduced motion is preferred, or when arriving
// at a deep anchor / non-home route.
const themeInitScript = `(function(){try{var t=localStorage.getItem('ab:theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}var b=null;try{b=sessionStorage.getItem('ab:booted');}catch(e){}var h=window.location.hash;var deep=Boolean(h&&h!=='#home')||window.location.pathname!=='/';if(b||deep||window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('boot-skip');}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
        <ConsoleGreeting />
      </body>
    </html>
  );
}
