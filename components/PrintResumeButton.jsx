"use client";

import { Printer } from "lucide-react";

export default function PrintResumeButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-sm"
    >
      <Printer size={13} aria-hidden="true" />
      Print / Save PDF
    </button>
  );
}
