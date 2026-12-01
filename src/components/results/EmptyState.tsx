import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/Button";

export function EmptyState({ partial, onShowSample }: { partial: boolean; onShowSample: () => void }) {
  return (
    <section
      aria-labelledby="empty-heading"
      className="rounded-xl border-2 border-dashed border-line px-6 py-12 text-center"
    >
      <h2 id="empty-heading" className="text-2xl font-bold">
        {partial ? "Your quote isn’t finished yet" : "You don’t have any quotes yet"}
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-muted">
        {partial
          ? "Answer the remaining questions and we’ll show you quotes from six insurers."
          : "Answer four short steps about your car, the main driver and the cover you want, and we’ll show you quotes from six insurers."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/quote" className={buttonStyles({ size: "lg" })}>
          {partial ? "Finish your quote" : "Start a quote"}
        </Link>
        <Button variant="secondary" size="lg" onClick={onShowSample}>
          See sample results
        </Button>
      </div>
    </section>
  );
}
