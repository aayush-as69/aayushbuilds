import localFont from "next/font/local";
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

// An italic from the 1670s for the last heading on the homepage. Card titles use its upright.
const question = localFont({
  src: "../public/fonts/double-pica-italic.woff2",
  weight: "400",
  style: "italic",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  preload: false,
  variable: "--font-question",
});
const questionRoman = localFont({
  src: "../public/fonts/double-pica.woff2",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  variable: "--font-question-roman",
});

const title = "Aayush Singh · Software Developer";
const description = "Aayush Singh is a Computer Science student in Greater Noida who builds web apps and AI tools. See his projects, what each one does and how it was built.";

export const viewport = { themeColor: "#F7F6F2" };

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
} catch {}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${instrument.variable} ${question.variable} ${questionRoman.variable}`} data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
      <body>
        <a href="#main" className="skip-link">Skip to main content</a>
        <ConsoleGreeting />
        <PageTransitions />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
