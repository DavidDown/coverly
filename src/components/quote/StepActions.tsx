import { Button } from "@/components/ui/Button";

/** Back + primary submit, in visual and DOM order (WCAG 2.4.3). */
export function StepActions({
  submitLabel,
  onBack,
  backLabel = "Back",
}: {
  submitLabel: string;
  onBack?: () => void;
  backLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-subtle pt-6">
      {onBack ? (
        <Button variant="secondary" onClick={onBack}>
          {backLabel}
        </Button>
      ) : null}
      <Button type="submit" className="sm:min-w-40">
        {submitLabel}
      </Button>
    </div>
  );
}
