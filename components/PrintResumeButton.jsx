"use client";

export default function PrintResumeButton() {
  return <button type="button" className="text-link" onClick={() => window.print()}>Print résumé</button>;
}
