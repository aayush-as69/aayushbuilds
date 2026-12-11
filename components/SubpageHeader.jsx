import Navbar from "./Navbar";

/*
 * Shared header wrapper for subpages (/projects/[slug], /resume) ensuring
 * consistent primary navigation, keyboard controls, and theme persistence.
 */

export default function SubpageHeader() {
  return <Navbar isSubpage />;
}
