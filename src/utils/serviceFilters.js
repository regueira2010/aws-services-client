export const FREE_TIER_LABELS = {
  always_free: "Gratis de por vida",
  twelve_months_free: "Gratis con límite mensual por 12 meses",
  credits: "Créditos para cuentas nuevas",
  free_trial: "Prueba gratuita",
  none: "Sin capa gratuita",
};

export const CERTIFICATION_TITLES = {
  "AIF-C01": "AWS Certified AI Practitioner",
  "AIB-C01": "AWS Certified Generative AI Builder - Specialty",
  "AGD-C01": "AWS Certified Game Developer - Specialty",
  "ANS-C01": "AWS Certified Advanced Networking - Specialty",
  "CLF-C02": "AWS Certified Cloud Practitioner",
  "DBS-C01": "AWS Certified Database - Specialty",
  "DEA-C01": "AWS Certified Data Engineer - Associate",
  "DOP-C02": "AWS Certified DevOps Engineer - Professional",
  "DVA-C02": "AWS Certified Developer - Associate",
  "MLA-C01": "AWS Certified Machine Learning Engineer - Associate",
  "SAA-C03": "AWS Certified Solutions Architect - Associate",
  "SAP-C02": "AWS Certified Solutions Architect - Professional",
  "SCS-C02": "AWS Certified Security - Specialty",
  "SOA-C02": "AWS Certified SysOps Administrator - Associate",
};

export function getCertificationTitle(code) {
  return CERTIFICATION_TITLES[code] || code;
}

export function formatCertification(code) {
  const title = getCertificationTitle(code);
  return title === code ? code : `${code} - ${title}`;
}

export function getFreeTierCategory(service) {
  const pricing = service.details?.pricing;
  const type = pricing?.free_tier_type;

  if (pricing?.free_tier_category) return pricing.free_tier_category;
  if (type && FREE_TIER_LABELS[type]) return FREE_TIER_LABELS[type];

  return service.details?.free_tier
    ? "Gratis con límite mensual permanente"
    : "Sin capa gratuita";
}

export function normalizeSearchText(value = "") {
  return value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}