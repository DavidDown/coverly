export type StepFormProps<T> = {
  defaultValues: T;
  onSubmit: (values: T) => void;
  /** Called on every change so the draft is saved as the user types. */
  onChange: (values: T) => void;
  onBack?: () => void;
  /** Editing from the review page: submit returns there instead of moving on. */
  fromReview: boolean;
};

export function submitLabel(fromReview: boolean) {
  return fromReview ? "Save and return to review" : "Continue";
}
