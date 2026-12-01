/** FAQ content, rendered on the landing page and emitted as FAQPage JSON-LD. */
export const faqs = [
  {
    question: "Is Coverly a real insurance comparison site?",
    answer:
      "No. Coverly is a fictional brand built as a portfolio demo. The insurers, prices and policy details are mock data, and you can’t buy a policy here.",
  },
  {
    question: "What happens to the details I enter?",
    answer:
      "Nothing leaves your device. Your answers are kept in this browser tab’s session storage so you can move between steps, and they’re cleared when you close the tab.",
  },
  {
    question: "How long does a quote take?",
    answer:
      "About three minutes. There are four short steps: your vehicle, the main driver, the cover you want, and a final check of your answers.",
  },
  {
    question: "What is an excess?",
    answer:
      "The excess is the amount you pay towards any claim. A policy usually has a compulsory excess set by the insurer plus a voluntary excess you choose. A higher voluntary excess usually lowers your premium.",
  },
  {
    question: "Which level of cover do I need?",
    answer:
      "Third party only is the legal minimum in the UK. Third party, fire and theft adds cover for your own car if it’s stolen or burnt. Comprehensive also covers damage to your own car, and it’s often no more expensive.",
  },
  {
    question: "Can I compare quotes side by side?",
    answer:
      "Yes. On the results page you can sort by price or excess, filter by cover level, and pick two or three quotes to compare in a table.",
  },
] as const;
