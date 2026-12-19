import { suppliersFor } from "../logic/suppliers";
import type { IngredientFinding, IngredientResponse } from "../types";

function build(
  source: IngredientResponse["source"],
  findings: IngredientFinding[],
  note: string,
): IngredientResponse {
  const suppliers: IngredientResponse["suppliers"] = {};
  for (const f of findings) {
    const list = suppliersFor(f);
    if (list.length > 0) suppliers[f.name.toLowerCase()] = list;
  }
  return { source, findings, suppliers, note };
}

const SAMPLE_1: IngredientFinding[] = [
  {
    name: "Wheat Flour",
    classification: "HALAL",
    halalLogo: "NONE",
    reasoning:
      "Plant-based cereal ingredient. Permitted under MS 1500:2019 when free from najs contamination and processed with halal-compliant aids.",
  },
  {
    name: "Mono- and Diglycerides of Fatty Acids",
    eNumber: "E471",
    classification: "SYUBHAH",
    halalLogo: "NONE",
    reasoning:
      "MS 1500:2019 requires the fatty acid source to be verified. E471 may be derived from animal fat (including porcine) or from vegetable oil. Without a halal certificate or a plant-origin declaration the item is doubtful (syubhah).",
  },
  {
    name: "Esters of Mono- and Diglycerides (Diacetyltartaric)",
    eNumber: "E472",
    classification: "SYUBHAH",
    halalLogo: "NONE",
    reasoning:
      "E472 esters are built on E471 glycerides, so the animal or plant origin of the fatty acids is unconfirmed. MS 1500:2019 treats unverified animal-derived additives as syubhah until origin is documented.",
  },
  {
    name: "L-Cysteine (Dough Conditioner)",
    eNumber: "E920",
    classification: "SYUBHAH",
    halalLogo: "NONE",
    reasoning:
      "E920 can be produced from feathers, hair or synthetic fermentation. Human hair or porcine sources are not acceptable under MS 1500:2019, so the source must be declared and certified.",
  },
  {
    name: "Soy Lecithin",
    eNumber: "E322",
    classification: "SYUBHAH",
    halalLogo: "NONE",
    reasoning:
      "E322 is normally plant-derived, but egg or animal-derived lecithin exists and extraction solvents may contain alcohol. Source and processing aids need confirmation under MS 1500:2019.",
  },
  {
    name: "Gelatin",
    classification: "SYUBHAH",
    halalLogo: "NONE",
    reasoning:
      "Gelatin is commonly porcine or from non-halal slaughtered bovine sources. MS 1500:2019 requires the species and halal slaughter to be certified. No source is stated on the label.",
  },
  {
    name: "Halal Logo (Imported Premix)",
    classification: "SYUBHAH",
    halalLogo: "FHCB",
    reasoning:
      "The label shows a logo from a foreign halal certification body that is not on the JAKIM-recognised FHCB list. The certificate cannot be accepted for MYeHALAL application until recognition is confirmed.",
  },
  {
    name: "Sugar",
    classification: "HALAL",
    halalLogo: "NONE",
    reasoning:
      "Plant-derived sweetener. Confirm no bone-char refining aid was used, otherwise ask the supplier for a declaration.",
  },
];

const SAMPLE_2: IngredientFinding[] = [
  {
    name: "Red Chilli",
    classification: "HALAL",
    halalLogo: "JAKIM",
    reasoning:
      "Plant-based ingredient. Permitted under MS 1500:2019. Product carries a valid JAKIM halal logo.",
  },
  {
    name: "Shallots",
    classification: "HALAL",
    halalLogo: "JAKIM",
    reasoning: "Plant-based ingredient with no najs or alcohol content. Compliant with MS 1500:2019.",
  },
  {
    name: "Palm Oil",
    classification: "HALAL",
    halalLogo: "JAKIM",
    reasoning:
      "Vegetable oil of plant origin. Compliant with MS 1500:2019 when processed on halal-certified lines.",
  },
  {
    name: "Salt",
    classification: "HALAL",
    halalLogo: "JAKIM",
    reasoning: "Mineral ingredient. Compliant with MS 1500:2019.",
  },
  {
    name: "Tamarind",
    classification: "HALAL",
    halalLogo: "JAKIM",
    reasoning: "Plant-based fruit pulp. Compliant with MS 1500:2019.",
  },
  {
    name: "Sugar",
    classification: "HALAL",
    halalLogo: "JAKIM",
    reasoning: "Plant-derived sweetener covered by the JAKIM halal certificate on the product.",
  },
];

const GENERIC: IngredientFinding[] = [
  {
    name: "Mono- and Diglycerides of Fatty Acids",
    eNumber: "E471",
    classification: "SYUBHAH",
    halalLogo: "NONE",
    reasoning:
      "Origin of fatty acids (animal or vegetable) is not stated. MS 1500:2019 treats unverified emulsifiers as syubhah until a halal certificate or origin declaration is provided.",
  },
  {
    name: "Sugar",
    classification: "HALAL",
    halalLogo: "NONE",
    reasoning: "Plant-derived sweetener. Permitted under MS 1500:2019.",
  },
  {
    name: "Wheat Flour",
    classification: "HALAL",
    halalLogo: "NONE",
    reasoning: "Plant-based cereal ingredient. Permitted under MS 1500:2019.",
  },
];

const DEMO_NOTE = "Demo data: this is a fixed sample result, not an analysis of your image.";

const PRESETS: Record<string, () => IngredientResponse> = {
  "sample-1": () =>
    build("preset", SAMPLE_1, "Demo data: preset result for Imported Bakery Premix (Syubhah Risk)."),
  "sample-2": () =>
    build("preset", SAMPLE_2, "Demo data: preset result for Local Sambal Paste (Compliant)."),
};

export function getIngredientPreset(id: string): IngredientResponse | undefined {
  return Object.prototype.hasOwnProperty.call(PRESETS, id) ? PRESETS[id]() : undefined;
}

export function genericIngredientFallback(): IngredientResponse {
  return build("fallback", GENERIC, DEMO_NOTE);
}
