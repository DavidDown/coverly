import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";

// Next.js adds noindex to not-found responses itself.
export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-4 text-muted">
        The page you were looking for doesn’t exist. If you typed the address, check it is correct.
      </p>
      <Link href="/" className={buttonStyles({ className: "mt-8" })}>
        Go to the home page
      </Link>
    </div>
  );
}
