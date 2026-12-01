import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { DemoBanner } from "./DemoBanner";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="border-b border-subtle bg-white">
      <DemoBanner />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md">
          <Logo />
          <span className="text-xl font-bold tracking-tight">Coverly</span>
          <span className="sr-only">, home</span>
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 sm:gap-2">
            <li className="hidden md:block">
              <Link
                href="/#how-it-works"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-muted hover:text-ink"
              >
                How it works
              </Link>
            </li>
            <li className="hidden md:block">
              <Link
                href="/#cover-levels"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-muted hover:text-ink"
              >
                Cover levels
              </Link>
            </li>
            <li className="hidden md:block">
              <Link
                href="/#faq"
                className="inline-flex min-h-11 items-center rounded-md px-3 text-muted hover:text-ink"
              >
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/quote" className={buttonStyles({ className: "ml-1" })}>
                Get a quote
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
