import { coverLevels } from "@/lib/cover";
import { sortOptions, type CoverFilter, type SortKey } from "@/lib/pricing";

type ResultsToolbarProps = {
  sort: SortKey;
  cover: CoverFilter;
  counts: Record<CoverFilter, number>;
  onSortChange: (sort: SortKey) => void;
  onCoverChange: (cover: CoverFilter) => void;
};

/**
 * Sort and filter controls. Changes apply straight away. They only reorder or
 * narrow the list (no change of context, WCAG 3.2.2), and the new result
 * count is announced through the live region.
 */
export function ResultsToolbar({ sort, cover, counts, onSortChange, onCoverChange }: ResultsToolbarProps) {
  const coverChoices: { value: CoverFilter; label: string }[] = [
    { value: "all", label: "All levels" },
    ...coverLevels.map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <section aria-labelledby="refine-heading" className="rounded-xl border border-subtle bg-surface p-4 sm:p-5">
      <h2 id="refine-heading" className="sr-only">
        Sort and filter quotes
      </h2>
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-10">
        <div className="space-y-2">
          <label htmlFor="sort" className="block font-semibold">
            Sort by
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="block min-h-11 w-full rounded-md border-2 border-line bg-white px-3 py-2 text-base"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className="mb-2 font-semibold">Cover level</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {coverChoices.map((choice) => (
              <div key={choice.value} className="flex items-center gap-2 py-1">
                <input
                  id={`cover-${choice.value}`}
                  type="radio"
                  name="cover-filter"
                  value={choice.value}
                  checked={cover === choice.value}
                  onChange={() => onCoverChange(choice.value)}
                  className="h-7 w-7 shrink-0 accent-brand"
                />
                <label htmlFor={`cover-${choice.value}`} className="cursor-pointer py-1">
                  {choice.label}{" "}
                  <span className="text-muted">
                    ({counts[choice.value]}
                    <span className="sr-only"> {counts[choice.value] === 1 ? "quote" : "quotes"}</span>)
                  </span>
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
