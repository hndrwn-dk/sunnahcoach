export const PERSONAS = ["child", "spouse", "parent"] as const;
export const TIMES = ["wake", "wash", "morning", "eat", "work", "home", "evening", "sleep"] as const;
export const RELATIONSHIPS = ["allah", "self", "family", "neighbours", "society"] as const;
export const SITUATIONS = ["angry", "sad", "sick", "travelling", "debt", "blessed", "birth", "death"] as const;

export type PersonaId = (typeof PERSONAS)[number];
export type TimeId = (typeof TIMES)[number];
export type RelationshipId = (typeof RELATIONSHIPS)[number];
export type SituationId = (typeof SITUATIONS)[number];

/** Display label for every id above. */
export const LABELS: Record<PersonaId | TimeId | RelationshipId | SituationId, string> = {
  child: "Child",
  spouse: "Spouse",
  parent: "Parent",

  wake: "Waking up",
  wash: "Washing and the toilet",
  morning: "Morning",
  eat: "Eating and drinking",
  work: "Work and study",
  home: "Leaving and coming home",
  evening: "Evening",
  sleep: "Going to sleep",

  allah: "With Allah",
  self: "With yourself",
  family: "With your family",
  neighbours: "With neighbours",
  society: "With people",

  angry: "When you are angry",
  sad: "When you are sad",
  sick: "When you are sick",
  travelling: "When travelling",
  debt: "When in debt",
  blessed: "When blessed",
  birth: "When a child is born",
  death: "When someone dies",
};
