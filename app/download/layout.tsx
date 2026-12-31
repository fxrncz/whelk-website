import { Clock } from "@/components/hero";
import { Shell } from "@/components/shell";
import { SystemTabs } from "@/components/system-tabs";
import { site } from "@/lib/site";
import Link from "next/link";

/** The wallpaper and the tabs stay while the page between them changes. */
export default function DownloadLayout({ children }: LayoutProps<"/download">) {
  return (
    <div data-no-intro className="relative bg-black">
      <SystemTabs />
      <section aria-label="Wallpaper" className="sticky top-0 -mb-[100svh] h-svh overflow-hidden isolate">
        <Shell className="inset-0" />
        {/* As tall as the text that lies on top; the shell begins below it. */}
        <div data-horizon className="h-[31rem] short:h-[18.5rem]" />
      </section>
      <header className="absolute inset-x-0 top-0 z-1 flex h-[34px] items-center justify-between px-4 text-[0.8rem] font-medium tracking-[-0.01em] max-[22rem]:hidden sm:px-5">
        <Link href="/" className="font-bold hover:underline">{site.name}</Link>
        <Clock />
      </header>
      {children}
    </div>
  );
}
