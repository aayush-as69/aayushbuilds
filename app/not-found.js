import Link from "next/link";
import SubpageHeader from "@/components/SubpageHeader";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <SubpageHeader />
      <main
        id="main"
        className="flex min-h-[75vh] flex-col items-center justify-center px-6 pt-16 text-center"
      >
        <p className="eyebrow">404</p>
        <h1 className="mt-4 text-3xl font-semibold text-ink sm:text-4xl">
          Route not found
        </h1>
        <p className="mt-4 max-w-md text-mute">
          This path does not exist. Head back to the portfolio or browse the
          engineering case studies.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
          <Link href="/#projects" className="btn-ghost">
            Explore Work
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
