import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-subtle bg-surface">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-muted sm:px-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-2">
          <p className="font-semibold text-ink">Coverly is a fictional company.</p>
          <p>
            This site is a portfolio demo. The insurers, prices and policies are mock data. Nothing
            you enter is sent anywhere: your answers stay in this browser tab and are cleared when
            you close it.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li>
              <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                Home
              </Link>
            </li>
            <li>
              <Link href="/quote" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                Get a quote
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ink">
                FAQ
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
