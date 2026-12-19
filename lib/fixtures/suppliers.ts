import type { SupplierSuggestion } from "../types";

/**
 * ILLUSTRATIVE DATA ONLY. Supplier names and certification details below are
 * examples for demonstration. Always verify the current halal status of any
 * supplier on the official MYeHALAL directory (https://myehalal.halal.gov.my)
 * before sourcing.
 */
export const SUPPLIER_DISCLAIMER =
  "Suppliers are illustrative and must be verified on the MYeHALAL directory.";

const CERT = "JAKIM Halal Certified (illustrative)";

/** Keyed by upper-case E-number (e.g. "E471"). */
export const SUPPLIERS_BY_E_NUMBER: Record<string, SupplierSuggestion[]> = {
  E471: [
    { name: "Nusantara Plant Emulsifiers Sdn Bhd", certification: CERT, note: "Plant-based (palm/soy) mono- and diglycerides" },
    { name: "Hijau Lipid Ingredients Sdn Bhd", certification: CERT, note: "Vegetable-sourced E471" },
  ],
  E472: [
    { name: "Nusantara Plant Emulsifiers Sdn Bhd", certification: CERT, note: "Plant-based E472 esters (E472a-e)" },
    { name: "Hijau Lipid Ingredients Sdn Bhd", certification: CERT, note: "Vegetable-sourced E472" },
  ],
  E120: [
    { name: "Warna Semulajadi Sdn Bhd", certification: CERT, note: "Plant-based red alternatives to carmine (e.g. beetroot, anthocyanin)" },
    { name: "Pewarna Alam Malaysia Sdn Bhd", certification: CERT, note: "Natural colour blends, no insect-derived pigments" },
  ],
  E441: [
    { name: "Gelatin Halal Nusantara Sdn Bhd", certification: CERT, note: "Halal bovine gelatin from certified slaughter" },
    { name: "Agar Laut Ingredients Sdn Bhd", certification: CERT, note: "Seaweed-based gelling agents (agar, carrageenan)" },
  ],
  E920: [
    { name: "Roti Asli Ingredients Sdn Bhd", certification: CERT, note: "Halal, non-animal-hair/feather L-cysteine (fermentation-derived)" },
    { name: "Bakeri Halal Bahan Sdn Bhd", certification: CERT, note: "Dough improver alternatives without L-cysteine" },
  ],
  E322: [
    { name: "Lesitin Soya Malaysia Sdn Bhd", certification: CERT, note: "Soy or sunflower lecithin" },
  ],
  E422: [
    { name: "Gliserol Halal Sdn Bhd", certification: CERT, note: "Vegetable-derived glycerol" },
  ],
};

/** Keyed by lower-case ingredient keyword. Matched by substring. */
export const SUPPLIERS_BY_KEYWORD: Record<string, SupplierSuggestion[]> = {
  gelatin: SUPPLIERS_BY_E_NUMBER.E441,
  gelatine: SUPPLIERS_BY_E_NUMBER.E441,
  porcine: SUPPLIERS_BY_E_NUMBER.E441,
  carmine: SUPPLIERS_BY_E_NUMBER.E120,
  cochineal: SUPPLIERS_BY_E_NUMBER.E120,
  cysteine: SUPPLIERS_BY_E_NUMBER.E920,
  emulsifier: SUPPLIERS_BY_E_NUMBER.E471,
  lecithin: SUPPLIERS_BY_E_NUMBER.E322,
  glycerol: SUPPLIERS_BY_E_NUMBER.E422,
  glycerin: SUPPLIERS_BY_E_NUMBER.E422,
  alcohol: [
    { name: "Perisa Halal Malaysia Sdn Bhd", certification: CERT, note: "Alcohol-free (propylene glycol or water-based) flavour carriers" },
  ],
  ethanol: [
    { name: "Perisa Halal Malaysia Sdn Bhd", certification: CERT, note: "Alcohol-free (propylene glycol or water-based) flavour carriers" },
  ],
};

export const DEFAULT_SUPPLIERS: SupplierSuggestion[] = [
  {
    name: "Bahan Halal Utama Sdn Bhd",
    certification: CERT,
    note: "General halal ingredient distributor. Request a JAKIM-certified equivalent and verify on MYeHALAL.",
  },
];
