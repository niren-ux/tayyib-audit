import type { PremiseFinding, PremiseResponse } from "../types";

const SAMPLE_A: PremiseFinding[] = [
  {
    id: "a-floor-clearance",
    severity: "CRITICAL",
    clause: "MS 1500:2019 Clause 6.3 (Storage: minimum 15 cm clearance from floor and walls)",
    title: "Stock stored directly on the floor",
    description:
      "Sacks and cartons are placed on the floor and against the wall with no pallet or rack. Raise all stock at least 15 cm off the floor and keep it away from walls.",
  },
  {
    id: "a-chemical-segregation",
    severity: "CRITICAL",
    clause: "MS 1500:2019 Clause 6.5 (Segregation of cleaning chemicals from food)",
    title: "Cleaning chemicals beside food stock",
    description:
      "Detergent bottles sit on the same shelf as dry food ingredients. Move chemicals to a separate, labelled, lockable area.",
  },
  {
    id: "a-open-containers",
    severity: "WARNING",
    clause: "MS 1500:2019 Clause 6.4 (Covered and labelled containers)",
    title: "Uncovered and unlabelled containers",
    description:
      "Several containers are open and have no ingredient or date label. Cover and label every container.",
  },
  {
    id: "a-worker-hygiene",
    severity: "WARNING",
    clause: "MS 1500:2019 Clause 7.2 (Worker hygiene and personal items)",
    title: "Personal food item in the storage area",
    description:
      "A personal lunch box is kept on the storage shelf. Keep personal food and items in a designated staff area.",
  },
  {
    id: "a-pest-control",
    severity: "PASS",
    clause: "MS 1500:2019 Clause 6.7 (Premise cleanliness and pest control)",
    title: "No visible pests",
    description: "No signs of pests or animals were visible in the photographed area.",
  },
];

const SAMPLE_B: PremiseFinding[] = [
  {
    id: "b-floor-clearance",
    severity: "PASS",
    clause: "MS 1500:2019 Clause 6.3 (Storage: minimum 15 cm clearance from floor and walls)",
    title: "Stock raised and clear of walls",
    description: "All stock sits on racks at least 15 cm off the floor with a gap from the walls.",
  },
  {
    id: "b-chemical-segregation",
    severity: "PASS",
    clause: "MS 1500:2019 Clause 6.5 (Segregation of cleaning chemicals from food)",
    title: "Chemicals segregated",
    description: "Cleaning chemicals are kept in a separate labelled cabinet away from food.",
  },
  {
    id: "b-covered-containers",
    severity: "PASS",
    clause: "MS 1500:2019 Clause 6.4 (Covered and labelled containers)",
    title: "Containers covered and labelled",
    description: "All containers have lids and carry ingredient and date labels.",
  },
  {
    id: "b-worker-hygiene",
    severity: "PASS",
    clause: "MS 1500:2019 Clause 7.2 (Worker hygiene and personal items)",
    title: "Hygiene standards observed",
    description: "Staff wear hair nets and aprons. No personal food, pets or non-halal items are visible.",
  },
];

const GENERIC: PremiseFinding[] = [
  {
    id: "g-floor-clearance",
    severity: "WARNING",
    clause: "MS 1500:2019 Clause 6.3 (Storage: minimum 15 cm clearance from floor and walls)",
    title: "Check storage clearance",
    description: "Confirm all stock is stored at least 15 cm off the floor and away from walls.",
  },
  {
    id: "g-chemical-segregation",
    severity: "WARNING",
    clause: "MS 1500:2019 Clause 6.5 (Segregation of cleaning chemicals from food)",
    title: "Check chemical segregation",
    description: "Confirm cleaning chemicals are stored separately from food and ingredients.",
  },
  {
    id: "g-covered-containers",
    severity: "PASS",
    clause: "MS 1500:2019 Clause 6.4 (Covered and labelled containers)",
    title: "Containers appear covered",
    description: "Visible containers appear covered and labelled.",
  },
];

const DEMO_NOTE = "Demo data: this is a fixed sample result, not an analysis of your image.";

const PRESETS: Record<string, { findings: PremiseFinding[]; note: string }> = {
  "sample-a": {
    findings: SAMPLE_A,
    note: "Demo data: preset result for Dry Store with Floor Violations.",
  },
  "sample-b": {
    findings: SAMPLE_B,
    note: "Demo data: preset result for Compliant MS 1500 Kitchen.",
  },
};

const clone = (f: PremiseFinding[]) => f.map((x) => ({ ...x }));

export function getPremisePreset(id: string): PremiseResponse | undefined {
  if (!Object.prototype.hasOwnProperty.call(PRESETS, id)) return undefined;
  const p = PRESETS[id];
  return { source: "preset", findings: clone(p.findings), note: p.note };
}

export function genericPremiseFallback(): PremiseResponse {
  return { source: "fallback", findings: clone(GENERIC), note: DEMO_NOTE };
}
