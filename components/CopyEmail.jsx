"use client";

import { useState } from "react";

export default function CopyEmail({ email }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The address is still there to select by hand.
    }
  }

  return (
    <>
      <button type="button" className="text-link needs-script" onClick={copy}>{copied ? "Copied" : "Copy address"}</button>
      <span className="unseen" role="status">{copied ? "Email address copied" : ""}</span>
    </>
  );
}
