"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Download, FileText, Mail } from "lucide-react";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { GithubIcon, LinkedinIcon } from "./icons";
import { profile } from "@/data/site";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(profile.email);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = profile.email;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <section id="contact" className="section-pad border-t border-line-soft">
      <div className="container-x">
        <div className="panel grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <SectionHeader
              index="07"
              eyebrow="Contact"
              title="Always happy to build something useful."
              description="Looking to collaborate on an engineering project, chat about verifiable AI tools, or discuss internship opportunities? Reach out directly."
              className="mb-6 max-w-xl"
            />

            <div className="flex flex-wrap items-center gap-3">
              <a href={`mailto:${profile.email}`} className="btn-primary">
                <Mail size={16} aria-hidden="true" />
                Email Aayush
              </a>
              <a
                href={profile.resumePdf}
                download="Aayush-Singh-Resume.pdf"
                className="btn-ghost"
              >
                <Download size={15} aria-hidden="true" />
                Download Résumé
              </a>
              <Link href="/resume" className="btn-sm">
                <FileText size={14} aria-hidden="true" />
                View HTML résumé
              </Link>
            </div>
          </div>

          <Reveal delay={0.06}>
            <div className="panel-inset space-y-4 p-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                  Direct email
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3.5 py-2.5">
                  <a
                    href={`mailto:${profile.email}`}
                    className="truncate font-mono text-sm text-ink transition-colors hover:text-accent"
                  >
                    {profile.email}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    aria-label={
                      copied
                        ? "Email address copied to clipboard"
                        : "Copy email address"
                    }
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      copied
                        ? "border-accent-border bg-accent-dim text-accent"
                        : "border-line text-mute hover:border-accent-border hover:text-accent"
                    }`}
                  >
                    {copied ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p
                  aria-live="polite"
                  className="mt-1.5 h-4 font-mono text-[11px] text-accent"
                >
                  {copied ? "Copied to clipboard" : ""}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-t border-line-soft pt-4">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sm justify-between bg-surface"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GithubIcon size={14} aria-hidden="true" />
                    GitHub
                  </span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sm justify-between bg-surface"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <LinkedinIcon size={14} aria-hidden="true" />
                    LinkedIn
                  </span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
