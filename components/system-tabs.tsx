"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { WhelkIcon } from "@/components/whelk-icon";
import { site } from "@/lib/site";
import styles from "./system-tabs.module.css";

const TABS = [
  { href: site.pages.macos, name: "macOS" },
  { href: site.pages.windows, name: "Windows" },
];

/** Under the notch, wherever you are on the page. Made of the same glass as the navigation. */
export function SystemTabs() {
  const path = usePathname();
  const active = TABS.findIndex(({ href }) => href === path);
  // From here on the first page opens without its intro.
  useEffect(() => {
    document.documentElement.dataset.seen = "";
  }, []);
  return (
    <nav aria-label="Choose your system" className={styles.bar}>
      <Link href="/" aria-label={`Back to ${site.name}`} className={styles.home}>
        <WhelkIcon />
      </Link>
      <ul style={{ "--at": Math.max(0, active) } as React.CSSProperties}>
        {TABS.map(({ href, name }, i) => (
          <li key={href}>
            <Link href={href} aria-current={i === active ? "page" : undefined}>{name}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
