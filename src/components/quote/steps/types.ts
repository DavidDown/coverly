export type StepFormProps<T> = {
  defaultValues: T;
  onSubmit: (values: T) => void;
  onLeave: (values: T) => void;
  onBack?: () => void;
  /** Editing from the review page: submit returns there instead of moving on. */
  fromReview: boolean;
};

export function submitLabel(fromReview: boolean) {
  return fromReview ? "Save and return to review" : "Continue";
}
