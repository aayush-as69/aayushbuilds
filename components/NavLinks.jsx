"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/projects", label: "Work" },
  { href: "/resume", label: "Résumé" },
  { href: "/#about", label: "About", wide: true },
  { href: "/#contact", label: "Contact" },
];

export default function NavLinks() {
  const pathname = usePathname();
  return links.map(({ href, label, wide }) => (
    <Link key={href} href={href} data-wide={wide} aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}>{label}</Link>
  ));
}
