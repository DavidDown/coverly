/** UK car insurance cover levels, shared by the landing page, quote form and results. */

export const coverFeatures = [
  { id: "thirdPartyDamage", label: "Damage to other people’s vehicles and property" },
  { id: "thirdPartyInjury", label: "Injury to other people" },
  { id: "theft", label: "Your car if it’s stolen" },
  { id: "fire", label: "Your car if it’s damaged by fire" },
  { id: "ownDamage", label: "Damage to your own car, even if the accident was your fault" },
] as const;

export type CoverFeatureId = (typeof coverFeatures)[number]["id"];

export const coverLevels = [
  {
    id: "comprehensive",
    name: "Comprehensive",
    summary: "The highest level of cover. It pays for damage to your own car as well as to other people’s.",
    includes: ["thirdPartyDamage", "thirdPartyInjury", "theft", "fire", "ownDamage"],
  },
  {
    id: "tpft",
    name: "Third party, fire and theft",
    summary: "Covers other people, plus your own car if it’s stolen or damaged by fire.",
    includes: ["thirdPartyDamage", "thirdPartyInjury", "theft", "fire"],
  },
  {
    id: "tpo",
    name: "Third party only",
    summary: "The legal minimum in the UK. It covers other people but not your own car.",
    includes: ["thirdPartyDamage", "thirdPartyInjury"],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  name: string;
  summary: string;
  includes: readonly CoverFeatureId[];
}>;

export type CoverLevelId = (typeof coverLevels)[number]["id"];

export const coverLevelIds = coverLevels.map((c) => c.id) as [CoverLevelId, ...CoverLevelId[]];

export function coverLevelName(id: CoverLevelId): string {
  return coverLevels.find((c) => c.id === id)?.name ?? id;
}
