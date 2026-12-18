"use client";

import { useId, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import AdPlaceholder from "@/components/AdPlaceholder";
import ToolFaqSection from "@/components/ToolFaqSection";
import { impotRevenu } from "@/lib/impot";
import { imposableTNS } from "../choisir-statut-juridique/calcul";

/* ─── TJM Presets ─── */
const TJM_PRESETS = [
  { label: "Junior", value: 350 },
  { label: "Confirmé", value: 600 },
  { label: "Senior", value: 900 },
  { label: "Expert", value: 1300 },
];

/* ─── Parametres 2026 ─── */
const PASS_2026 = 48060; // Plafond annuel de la Securite sociale 2026 (arrete du 22/12/2025)
const PFU_2026 = 0.314; // PFU 2026 : 12,8% IR + 18,6% prelevements sociaux

/* ─── IR Barème 2026 (revenus 2025) : quotient familial, plafonnement et décote (src/lib/impot.ts) ─── */
function calcImpot(revenu: number, parts: number, couple: boolean, parentIsole = false) {
  return impotRevenu({ revenuImposable: revenu, parts, couple, parentIsole }).impotNet;
}

/* ─── Revenu imposable : CSG non deductible + CRDS reintegrees, puis abattement 10 % ─── */
// CSG non deductible 2,4 % + CRDS 0,5 % : https://www.service-public.gouv.fr/particuliers/vosdroits/F2971
// Plafond annuel de l'abattement non modelise (sans effet sous ~140 000 EUR de remuneration nette)
const CSG_CRDS_NON_DEDUCTIBLE = 0.024 + 0.005;
// Salarie (CDI, president de SASU) : assiette CSG/CRDS = 98,25 % du brut
function imposableSalaire(net: number, brut: number) {
  return Math.max(0, (net + brut * 0.9825 * CSG_CRDS_NON_DEDUCTIBLE) * 0.9);
}
// Gerant TNS (EURL, art. 62) : meme fonction que le comparateur de statuts (imposableTNS de
// choisir-statut-juridique/calcul.ts, assiette CSG/CRDS apres abattement de 26 %), puis
// abattement de 10 % comme pour les salaires.
function imposableGerantTNS(net: number, cotisations: number) {
  return imposableTNS(net, cotisations) * 0.9;
}

/* ─── Micro BNC : plafond 2026 et franchise en base de TVA (prestations de services) ─── */
// https://entreprendre.service-public.gouv.fr/vosdroits/F32353 ; https://entreprendre.service-public.gouv.fr/vosdroits/F21746
const PLAFOND_MICRO_BNC = 83600;
const SEUIL_FRANCHISE_TVA = 37500;
const SEUIL_FRANCHISE_TVA_MAJORE = 41250;

/* ─── IS Barème ─── */
function calcIS(benefice: number) {
  if (benefice <= 0) return 0;
  if (benefice <= 42500) return benefice * 0.15;
  return 42500 * 0.15 + (benefice - 42500) * 0.25;
}

/* ─── CDI Model ─── */
interface CDIParams {
  brutAnnuel: number;
  tauxChargesSalariales: number;
  tauxChargesPatronales: number;
  parts: number;
  couple: boolean;
  parentIsole?: boolean;
}
function calcCDI(p: CDIParams) {
  const netAvantImpot = p.brutAnnuel * (1 - p.tauxChargesSalariales);
  const impot = calcImpot(imposableSalaire(netAvantImpot, p.brutAnnuel), p.parts, p.couple, p.parentIsole);
  return {
    brutAnnuel: p.brutAnnuel,
    coutEmployeur: p.brutAnnuel * (1 + p.tauxChargesPatronales),
    netAvantImpot,
    impotAnnuel: impot,
    netApresImpot: netAvantImpot - impot,
    netMensuel: (netAvantImpot - impot) / 12,
    avantages: [
      "Congés payés (25 jours)",
      "Mutuelle entreprise",
      "Assurance chômage",
      "Retraite complète",
      "Formation professionnelle",
      "Stabilité de l'emploi",
    ],
  };
}

/* ─── Micro-entreprise Model ─── */
interface MicroParams {
  tjm: number;
  joursAn: number;
  tauxCotisations: number;
  parts: number;
  couple: boolean;
  parentIsole?: boolean;
}
function calcMicro(p: MicroParams) {
  const ca = p.tjm * p.joursAn;
  const cotisations = ca * p.tauxCotisations;
  const netAvantImpot = ca - cotisations;
  // BNC: abattement 34%, imposable = CA * 0.66
  const revenuImposable = ca * 0.66;
  const impot = calcImpot(revenuImposable, p.parts, p.couple, p.parentIsole);
  // Net reel = CA - cotisations - impot
  const netApresImpot = ca - cotisations - impot;
  // Au-dela du plafond micro BNC, la micro-entreprise n'est pas une option (comme calcMicro du comparateur de statuts)
  const eligible = ca <= PLAFOND_MICRO_BNC;
  const franchiseTVA =
    ca <= SEUIL_FRANCHISE_TVA
      ? "Franchise TVA (CA ≤ 37 500 €)"
      : ca <= SEUIL_FRANCHISE_TVA_MAJORE
        ? "Franchise de TVA encore possible si votre CA de l'an dernier ne dépassait pas 37 500 €"
        : null;
  return {
    ca,
    eligible,
    cotisations,
    netAvantImpot,
    revenuImposable,
    impotAnnuel: impot,
    netApresImpot,
    netMensuel: netApresImpot / 12,
    avantages: [
      "Simplicité administrative",
      ...(franchiseTVA ? [franchiseTVA] : []),
      "Abattement forfaitaire 34%",
      "Comptabilité minimale",
      "Liberté totale",
    ],
  };
}

/* ─── SASU Model ─── */
interface SASUParams {
  tjm: number;
  joursAn: number;
  pctRemuneration: number; // 0 to 1 : % du CA alloue a la remuneration brute president
  tauxChargesPatronales: number;
  tauxChargesSalariales: number;
  pctFraisPro: number;
  parts: number;
  couple: boolean;
  parentIsole?: boolean;
}
function calcSASU(p: SASUParams) {
  const ca = p.tjm * p.joursAn;
  const fraisPro = ca * p.pctFraisPro;

  // Remuneration brute du president
  const budgetRemuneration = ca * p.pctRemuneration;
  // Le budget remuneration inclut les charges patronales : brut = budget / (1 + taux_patronales)
  const remunerationBrute = budgetRemuneration / (1 + p.tauxChargesPatronales);
  const chargesPatronales = remunerationBrute * p.tauxChargesPatronales;
  const chargesSalariales = remunerationBrute * p.tauxChargesSalariales;
  const remunerationNette = remunerationBrute - chargesSalariales;
  const coutTotalRemuneration = remunerationBrute + chargesPatronales; // = budgetRemuneration

  // Benefice avant IS
  const beneficeAvantIS = Math.max(0, ca - coutTotalRemuneration - fraisPro);
  const is = calcIS(beneficeAvantIS);
  const beneficeApresIS = beneficeAvantIS - is;

  // Dividendes : flat tax 31,4% (PFU 2026 : 12,8% IR + 18,6% PS, LFSS 2026)
  const dividendesBruts = Math.max(0, beneficeApresIS);
  const pfuDividendes = dividendesBruts * PFU_2026;
  const dividendesNets = dividendesBruts - pfuDividendes;

  // Taxe PUMa (cotisation subsidiaire maladie) : revenus d'activite < 20% du PASS
  // et revenus du capital > 50% du PASS.
  // CSM = 6,5% x (dividendes - 50% PASS) x (1 - remuneration / (20% PASS))
  // Art. D380-1 CSS : revenus du capital retenus dans la limite de 8 PASS ; R = salaire brut (simplification)
  const seuilPuma = PASS_2026 * 0.20; // 9 612 EUR en 2026
  const taxePuma = remunerationBrute < seuilPuma
    ? 0.065 * Math.max(0, Math.min(dividendesBruts, 8 * PASS_2026) - PASS_2026 * 0.5) * (1 - remunerationBrute / seuilPuma)
    : 0;

  // IR sur la remuneration nette (+ CSG non deductible/CRDS, apres abattement de 10%)
  const impotRemuneration = calcImpot(imposableSalaire(remunerationNette, remunerationBrute), p.parts, p.couple, p.parentIsole);

  // Total net
  const totalNet = remunerationNette - impotRemuneration + dividendesNets - taxePuma;

  return {
    ca,
    fraisPro,
    remunerationBrute,
    chargesPatronales,
    chargesSalariales,
    remunerationNette,
    coutTotalRemuneration,
    beneficeAvantIS,
    is,
    beneficeApresIS,
    dividendesBruts,
    pfuDividendes,
    dividendesNets,
    taxePuma,
    impotRemuneration,
    totalNet,
    netMensuel: totalNet / 12,
    avantages: [
      "Optimisation rémunération/dividendes",
      "Dividendes à flat tax 31,4%",
      "Protection sociale président",
      "Crédibilité auprès des clients",
      "Déduction des frais réels",
      "Liberté totale",
    ],
  };
}

/* ─── EURL (IS) Model ─── */
interface EURLParams {
  tjm: number;
  joursAn: number;
  pctRemuneration: number;
  tauxCotisationsTNS: number;
  pctFraisPro: number;
  capitalSocial: number; // capital social + compte courant d'associe
  parts: number;
  couple: boolean;
  parentIsole?: boolean;
}
function calcEURL(p: EURLParams) {
  const ca = p.tjm * p.joursAn;
  const fraisPro = ca * p.pctFraisPro;

  // Remuneration gerant TNS
  const budgetRemuneration = ca * p.pctRemuneration;
  const remunerationBase = budgetRemuneration / (1 + p.tauxCotisationsTNS);
  const cotisationsTNS = remunerationBase * p.tauxCotisationsTNS;
  const remunerationNette = remunerationBase;
  const coutTotalRemuneration = remunerationBase + cotisationsTNS;

  // Benefice avant IS
  const beneficeAvantIS = Math.max(0, ca - coutTotalRemuneration - fraisPro);
  const is = calcIS(beneficeAvantIS);
  const beneficeApresIS = beneficeAvantIS - is;

  // Dividendes EURL IS :
  // - Part <= 10% du (capital social + CCA) : flat tax 31,4% (PFU 2026)
  // - Part > 10% : soumise aux cotisations TNS (~45%) au lieu de la part CSG/CRDS
  //   En pratique : ~45% de cotisations TNS + 12.8% d'IR = ~57.8% de prelevements
  // Avec un capital faible (ex: 1000€), quasi tout est soumis aux cotisations TNS
  const dividendesBruts = Math.max(0, beneficeApresIS);
  const seuil10pct = p.capitalSocial * 0.10;
  const partSousFranchise = Math.min(dividendesBruts, seuil10pct);
  const partAuDessus = Math.max(0, dividendesBruts - seuil10pct);

  // Part sous franchise : flat tax 31,4% (PFU 2026)
  const prelFranchise = partSousFranchise * PFU_2026;
  // Part au-dessus : cotisations TNS (~45%) + IR residuel (12.8%)
  const cotisationsTNSDividendes = partAuDessus * p.tauxCotisationsTNS;
  const irDividendesAuDessus = partAuDessus * 0.128;
  const prelAuDessus = cotisationsTNSDividendes + irDividendesAuDessus;

  const prelDividendes = prelFranchise + prelAuDessus;
  const dividendesNets = dividendesBruts - prelDividendes;

  // IR sur la remuneration (+ CSG non deductible/CRDS, apres abattement de 10%)
  const impotRemuneration = calcImpot(imposableGerantTNS(remunerationNette, cotisationsTNS), p.parts, p.couple, p.parentIsole);

  const totalNet = remunerationNette - impotRemuneration + dividendesNets;

  return {
    ca,
    fraisPro,
    remunerationBase,
    cotisationsTNS,
    remunerationNette,
    coutTotalRemuneration,
    beneficeAvantIS,
    is,
    beneficeApresIS,
    dividendesBruts,
    seuil10pct,
    partSousFranchise,
    partAuDessus,
    cotisationsTNSDividendes,
    prelDividendes,
    dividendesNets,
    impotRemuneration,
    totalNet,
    netMensuel: totalNet / 12,
    avantages: [
      "Cotisations TNS plus faibles qu'en SASU",
      "Impôt sur les sociétés (IS)",
      "Déduction des frais réels",
      "Patrimoine professionnel séparé",
      "Liberté totale",
    ],
  };
}

/* ─── Lecture des champs : un 0 saisi reste 0, seul un champ vide ou invalide prend la valeur par défaut ─── */
const num = (v: string, d: number) => {
  const n = parseFloat(v.replace(",", "."));
  return Number.isFinite(n) ? Math.max(0, n) : d;
};

/* ─── Formatter ─── */
const fmt = (n: number) =>
  n.toLocaleString("fr-FR", { maximumFractionDigits: 0 });

/* ═══════════════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                        */
/* ═══════════════════════════════════════════════════════════════════════ */
export default function FreelanceVsCDI() {
  /* ── Shared inputs ── */
  const [tjm, setTjm] = useState("500");
  const [joursAn, setJoursAn] = useState("200");
  const [parts, setParts] = useState("1");
  const [couple, setCouple] = useState(false);
  const [parentIsoleChoisi, setParentIsole] = useState(false);
  const [salaireBrut, setSalaireBrut] = useState("45000");

  /* ── Statut selection ── */
  const [statut, setStatut] = useState<"micro" | "sasu" | "eurl">("sasu");

  /* ── SASU specific ── */
  const [sasuPctRemuneration, setSasuPctRemuneration] = useState(50);

  /* ── EURL specific ── */
  const [eurlPctRemuneration, setEurlPctRemuneration] = useState(60);

  /* ── Advanced params ── */
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [cdiTauxSalariales, setCdiTauxSalariales] = useState("22");
  const [cdiTauxPatronales, setCdiTauxPatronales] = useState("45");
  const [microTauxCotisations, setMicroTauxCotisations] = useState("25.6");
  const [sasuTauxPatronales, setSasuTauxPatronales] = useState("45");
  const [sasuTauxSalariales, setSasuTauxSalariales] = useState("22");
  const [sasuPctFrais, setSasuPctFrais] = useState("5");
  const [eurlTauxTNS, setEurlTauxTNS] = useState("45");
  const [eurlPctFrais, setEurlPctFrais] = useState("5");
  const [eurlCapitalCCA, setEurlCapitalCCA] = useState("1000");

  /* ── Parsed values ── */
  const partsNum = parseFloat(parts) || 1;
  const parentIsole = parentIsoleChoisi && !couple && partsNum >= 1.5;
  const tjmNum = parseFloat(tjm) || 0;
  // Un champ vide ou 0 n'est plus remplace silencieusement par 200 : un message s'affiche
  const joursParsed = parseInt(joursAn);
  const joursNum = Number.isFinite(joursParsed) ? Math.max(0, joursParsed) : 0;
  const joursInvalides = joursNum <= 0;

  /* ── CDI ── */
  const cdi = useMemo(
    () =>
      calcCDI({
        brutAnnuel: parseFloat(salaireBrut) || 0,
        tauxChargesSalariales: num(cdiTauxSalariales, 22) / 100,
        tauxChargesPatronales: num(cdiTauxPatronales, 45) / 100,
        parts: partsNum,
        couple,
        parentIsole,
      }),
    [salaireBrut, cdiTauxSalariales, cdiTauxPatronales, partsNum, couple, parentIsole]
  );

  /* ── Freelance by statut ── */
  const micro = useMemo(
    () =>
      calcMicro({
        tjm: tjmNum,
        joursAn: joursNum,
        tauxCotisations: num(microTauxCotisations, 25.6) / 100,
        parts: partsNum,
        couple,
        parentIsole,
      }),
    [tjmNum, joursNum, microTauxCotisations, partsNum, couple, parentIsole]
  );

  const sasu = useMemo(
    () =>
      calcSASU({
        tjm: tjmNum,
        joursAn: joursNum,
        pctRemuneration: sasuPctRemuneration / 100,
        tauxChargesPatronales: num(sasuTauxPatronales, 45) / 100,
        tauxChargesSalariales: num(sasuTauxSalariales, 22) / 100,
        pctFraisPro: num(sasuPctFrais, 5) / 100,
        parts: partsNum,
        couple,
        parentIsole,
      }),
    [
      tjmNum,
      joursNum,
      sasuPctRemuneration,
      sasuTauxPatronales,
      sasuTauxSalariales,
      sasuPctFrais,
      partsNum,
      couple,
      parentIsole,
    ]
  );

  const eurl = useMemo(
    () =>
      calcEURL({
        tjm: tjmNum,
        joursAn: joursNum,
        pctRemuneration: eurlPctRemuneration / 100,
        tauxCotisationsTNS: num(eurlTauxTNS, 45) / 100,
        pctFraisPro: num(eurlPctFrais, 5) / 100,
        capitalSocial: num(eurlCapitalCCA, 1000),
        parts: partsNum,
        couple,
        parentIsole,
      }),
    [tjmNum, joursNum, eurlPctRemuneration, eurlTauxTNS, eurlPctFrais, eurlCapitalCCA, partsNum, couple, parentIsole]
  );

  const freelance = statut === "micro" ? micro : statut === "sasu" ? sasu : eurl;
  const freelanceNet = freelance.netMensuel;
  const diff = freelanceNet - cdi.netMensuel;

  /* ── TJM equivalent (binary search) ── */
  const calcFreelanceNet = useCallback(
    (t: number) => {
      if (statut === "micro") {
        return calcMicro({
          tjm: t,
          joursAn: joursNum,
          tauxCotisations: num(microTauxCotisations, 25.6) / 100,
          parts: partsNum,
          couple,
          parentIsole,
        }).netMensuel;
      } else if (statut === "sasu") {
        return calcSASU({
          tjm: t,
          joursAn: joursNum,
          pctRemuneration: sasuPctRemuneration / 100,
          tauxChargesPatronales: num(sasuTauxPatronales, 45) / 100,
          tauxChargesSalariales: num(sasuTauxSalariales, 22) / 100,
          pctFraisPro: num(sasuPctFrais, 5) / 100,
          parts: partsNum,
          couple,
          parentIsole,
        }).netMensuel;
      } else {
        return calcEURL({
          tjm: t,
          joursAn: joursNum,
          pctRemuneration: eurlPctRemuneration / 100,
          tauxCotisationsTNS: num(eurlTauxTNS, 45) / 100,
          pctFraisPro: num(eurlPctFrais, 5) / 100,
          capitalSocial: num(eurlCapitalCCA, 1000),
          parts: partsNum,
          couple,
          parentIsole,
        }).netMensuel;
      }
    },
    [
      statut,
      joursNum,
      partsNum,
      couple,
      parentIsole,
      microTauxCotisations,
      sasuPctRemuneration,
      sasuTauxPatronales,
      sasuTauxSalariales,
      sasuPctFrais,
      eurlPctRemuneration,
      eurlTauxTNS,
      eurlPctFrais,
      eurlCapitalCCA,
    ]
  );

  const tjmEquivalent = useMemo(() => {
    let low = 0,
      high = 5000;
    for (let i = 0; i < 50; i++) {
      const mid = (low + high) / 2;
      if (calcFreelanceNet(mid) * 12 < cdi.netApresImpot) low = mid;
      else high = mid;
    }
    return Math.round((low + high) / 2);
  }, [calcFreelanceNet, cdi.netApresImpot]);

  /* ── Statut labels ── */
  const statutLabels: Record<string, string> = {
    micro: "Micro-entreprise",
    sasu: "SASU",
    eurl: "EURL (IS)",
  };

  /* ── Detail rows per statut ── */
  const getFreelanceRows = (): [string, string, boolean?][] => {
    if (statut === "micro") {
      return [
        ["Chiffre d'affaires", `${fmt(micro.ca)} €`],
        [`Cotisations (${microTauxCotisations}%)`, `- ${fmt(micro.cotisations)} €`],
        ["Net avant impôt", `${fmt(micro.netAvantImpot)} €`],
        ["Revenu imposable (CA x 0.66)", `${fmt(micro.revenuImposable)} €`],
        ["Impôt sur le revenu", `- ${fmt(micro.impotAnnuel)} €`],
        ["Net annuel après impôt", `${fmt(micro.netApresImpot)} €`, true],
      ];
    }
    if (statut === "sasu") {
      return [
        ["Chiffre d'affaires", `${fmt(sasu.ca)} €`],
        ["Frais professionnels", `- ${fmt(sasu.fraisPro)} €`],
        ["── Rémunération président ──", ""],
        ["Rémunération brute", `${fmt(sasu.remunerationBrute)} €`],
        ["Charges patronales", `- ${fmt(sasu.chargesPatronales)} €`],
        ["Charges salariales", `- ${fmt(sasu.chargesSalariales)} €`],
        ["Rémunération nette", `${fmt(sasu.remunerationNette)} €`],
        ["IR sur rémunération", `- ${fmt(sasu.impotRemuneration)} €`],
        ["── Dividendes ──", ""],
        ["Bénéfice avant IS", `${fmt(sasu.beneficeAvantIS)} €`],
        ["Impôt sur les sociétés", `- ${fmt(sasu.is)} €`],
        ["Dividendes bruts", `${fmt(sasu.dividendesBruts)} €`],
        ["Flat tax (31,4%)", `- ${fmt(sasu.pfuDividendes)} €`],
        ["Dividendes nets", `${fmt(sasu.dividendesNets)} €`],
        ...(sasu.taxePuma > 0 ? [["Taxe PUMa (CSM)", `- ${fmt(sasu.taxePuma)} €`] as [string, string]] : []),
        ["── Total ──", ""],
        ["Net annuel total", `${fmt(sasu.totalNet)} €`, true],
      ];
    }
    // EURL
    return [
      ["Chiffre d'affaires", `${fmt(eurl.ca)} €`],
      ["Frais professionnels", `- ${fmt(eurl.fraisPro)} €`],
      ["── Rémunération gérant TNS ──", ""],
      ["Rémunération de base", `${fmt(eurl.remunerationBase)} €`],
      ["Cotisations TNS", `- ${fmt(eurl.cotisationsTNS)} €`],
      ["Rémunération nette", `${fmt(eurl.remunerationNette)} €`],
      ["IR sur rémunération", `- ${fmt(eurl.impotRemuneration)} €`],
      ["── Dividendes ──", ""],
      ["Bénéfice avant IS", `${fmt(eurl.beneficeAvantIS)} €`],
      ["Impôt sur les sociétés", `- ${fmt(eurl.is)} €`],
      ["Dividendes bruts", `${fmt(eurl.dividendesBruts)} €`],
      [`Franchise PFU (≤10% capital)`, `${fmt(eurl.partSousFranchise)} €`],
      ...(eurl.partAuDessus > 0 ? [[`Soumis TNS (>${fmt(eurl.seuil10pct)}€)`, `${fmt(eurl.partAuDessus)} €`] as [string, string]] : []),
      ["Prélèvements totaux", `- ${fmt(eurl.prelDividendes)} €`],
      ["Dividendes nets", `${fmt(eurl.dividendesNets)} €`],
      ["── Total ──", ""],
      ["Net annuel total", `${fmt(eurl.totalNet)} €`, true],
    ];
  };

  /* ── 4-card comparison data ── */
  const compareCards = [
    {
      key: "cdi",
      label: "CDI",
      netAnnuel: cdi.netApresImpot,
      netMensuel: cdi.netMensuel,
      color: "var(--primary)",
      eligible: true,
    },
    {
      key: "micro",
      label: "Micro-entreprise",
      netAnnuel: micro.netApresImpot,
      netMensuel: micro.netMensuel,
      color: "var(--accent)",
      eligible: micro.eligible,
    },
    {
      key: "sasu",
      label: "SASU",
      netAnnuel: sasu.totalNet,
      netMensuel: sasu.netMensuel,
      color: "var(--accent)",
      eligible: true,
    },
    {
      key: "eurl",
      label: "EURL (IS)",
      netAnnuel: eurl.totalNet,
      netMensuel: eurl.netMensuel,
      color: "var(--accent)",
      eligible: true,
    },
  ];
  // La micro au-dela du plafond est exclue du classement
  const bestNet = Math.max(...compareCards.filter((c) => c.eligible).map((c) => c.netAnnuel));

  /* ── Bars data ── */
  const cdiCharges = cdi.coutEmployeur - cdi.netAvantImpot;
  const sasuChargesTotal =
    sasu.chargesPatronales +
    sasu.chargesSalariales +
    sasu.is +
    sasu.pfuDividendes +
    sasu.taxePuma +
    sasu.fraisPro;
  const eurlChargesTotal =
    eurl.cotisationsTNS + eurl.is + eurl.prelDividendes + eurl.fraisPro;
  const bars = [
    {
      label: "CDI",
      total: cdi.coutEmployeur,
      charges: cdiCharges,
      impot: cdi.impotAnnuel,
      net: cdi.netApresImpot,
    },
    {
      label: micro.eligible ? "Micro" : "Micro (non éligible)",
      total: micro.ca,
      charges: micro.cotisations,
      impot: micro.impotAnnuel,
      net: micro.netApresImpot,
    },
    {
      label: "SASU",
      total: sasu.ca,
      charges: sasuChargesTotal,
      impot: sasu.impotRemuneration,
      net: sasu.totalNet,
    },
    {
      label: "EURL",
      total: eurl.ca,
      charges: eurlChargesTotal,
      impot: eurl.impotRemuneration,
      net: eurl.totalNet,
    },
  ];
  const maxBarTotal = Math.max(...bars.map((b) => b.total), 1);

  return (
    <>
      {/* ── Header ── */}
      <section className="atelier-time">
        <div className="atelier-wrap">
          <div className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Carrière</div>
          <h1>
            Freelance vs CDI
          </h1>
          {diff > 0 && !joursInvalides && (statut !== "micro" || micro.eligible) && (
            <p
              className="animate-fade-up stagger-2 mt-3 text-sm font-semibold"
              style={{ color: "var(--accent)" }}
            >
              Avec votre TJM actuel, vous gagnez{" "}
              <strong>+{fmt(diff)} &euro;/mois</strong> en {statutLabels[statut]}.
            </p>
          )}
          <p className="tool-intro">
            Comparez vos revenus nets réels entre CDI, Micro-entreprise, SASU et
            EURL. Optimisation dividendes, charges configurables, barème IR
            2026.
          </p>
        </div>
      </section>

      {/* ── Body ── */}
      <div className="atelier-workbench atelier-wrap py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_300px]">
          <div className="space-y-6">
            {/* ═══ Shared inputs ═══ */}
            <div
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              <InputCard label="TJM" value={tjm} onChange={setTjm} suffix="€/jour" />
              <InputCard
                label="Jours travaillés / an"
                value={joursAn}
                onChange={setJoursAn}
                suffix="jours"
              />
              <div
                className="rounded-2xl border p-4"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                <label
                  htmlFor="fvc-situation"
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--paper-muted)" }}
                >
                  Situation du foyer
                </label>
                <select
                  id="fvc-situation"
                  value={couple ? "couple" : "seul"}
                  onChange={(e) => {
                    const estCouple = e.target.value === "couple";
                    setCouple(estCouple);
                    if (estCouple && num(parts, 1) < 2) setParts("2");
                    if (!estCouple && parts === "2") setParts("1");
                  }}
                  className="mt-2 w-full rounded-xl border px-4 py-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                >
                  <option value="seul">Personne seule</option>
                  <option value="couple">Couple marié ou pacsé</option>
                </select>
              </div>
              <InputCard
                label="Parts fiscales"
                value={parts}
                onChange={setParts}
                suffix="parts"
                step="0.5"
                min="1"
              />
            </div>
            {joursInvalides && (
              <p className="rounded-lg border-l-4 px-3 py-2 text-xs font-semibold" style={{ borderColor: "#dc2626", background: "var(--surface-alt)", color: "#dc2626" }}>
                Saisissez un nombre de jours travaillés par an supérieur à 0 : avec 0 jour, le chiffre
                d&apos;affaires freelance est nul.
              </p>
            )}
            {!micro.eligible && !joursInvalides && (
              <p className="rounded-lg border-l-4 px-3 py-2 text-xs" style={{ borderColor: "#dc2626", background: "var(--surface-alt)", color: "var(--foreground)" }}>
                Avec {fmt(micro.ca)} &euro; de CA, la micro-entreprise ne tient pas dans la durée : le régime se
                perd après deux années de suite au-dessus de {fmt(PLAFOND_MICRO_BNC)} &euro;. Elle est exclue du
                classement. À ce niveau, la TVA doit aussi être facturée.
              </p>
            )}
            {!couple && partsNum >= 1.5 && (
              <label className="-mt-2 flex items-start gap-2 text-sm" style={{ color: "var(--foreground)" }}>
                <input
                  type="checkbox"
                  checked={parentIsoleChoisi}
                  onChange={(e) => setParentIsole(e.target.checked)}
                  className="mt-0.5 h-4 w-4"
                  style={{ accentColor: "var(--primary)" }}
                />
                <span>
                  Parent isolé (case T)
                  <span className="block text-xs" style={{ color: "var(--muted)" }}>
                    Vous vivez seul avec vos enfants à charge (2 parts avec 1 enfant en garde exclusive).
                  </span>
                </span>
              </label>
            )}
            {!couple && partsNum >= 2 && !parentIsoleChoisi && (
              <p className="mt-3 rounded-lg border-l-4 px-3 py-2 text-xs" style={{ borderColor: "var(--accent)", background: "var(--surface-alt)", color: "var(--foreground)" }}>
                Marié ou pacsé ? Choisissez « Couple » : une personne seule avec 2 parts ou plus est soumise au
                plafonnement du quotient familial. Si vous élevez seul vos enfants, cochez « Parent isolé ».
              </p>
            )}

            {/* ═══ TJM slider + presets ═══ */}
            <div
              className="atelier-workbench-panel rounded-2xl border p-5"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--muted)" }}
                >
                  Curseur TJM
                </span>
                <span
                  className="text-sm font-bold"
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--accent)",
                  }}
                >
                  {tjm} &euro;/jour
                </span>
              </div>
              <input
                type="range"
                min={200}
                max={2000}
                step={50}
                value={Math.min(Math.max(parseFloat(tjm) || 200, 200), 2000)}
                onChange={(e) => setTjm(e.target.value)}
                className="mt-3 w-full accent-[#e8963e]"
                aria-label="Curseur TJM"
              />
              <div
                className="mt-1 flex justify-between text-[10px]"
                style={{ color: "var(--muted)" }}
              >
                <span>200 &euro;</span>
                <span>2000 &euro;</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {TJM_PRESETS.map((p) => {
                  const isActive = parseFloat(tjm) === p.value;
                  return (
                    <button
                      key={p.label}
                      onClick={() => setTjm(String(p.value))}
                      className="rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-80"
                      style={{
                        borderColor: isActive ? "var(--primary)" : "var(--border)",
                        color: isActive ? "var(--primary)" : "var(--muted)",
                        background: isActive
                          ? "rgba(13,79,60,0.06)"
                          : "transparent",
                      }}
                    >
                      {p.label}{" "}
                      <span
                        style={{
                          color: isActive ? "var(--primary)" : "var(--accent)",
                          fontFamily: "var(--font-display)",
                        }}
                      >
                        {p.value} &euro;
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ═══ CDI input ═══ */}
            <div
              className="atelier-workbench-panel rounded-2xl border p-5"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ background: "var(--primary)" }}
                  />
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.15em]"
                    style={{ color: "var(--primary)" }}
                  >
                    CDI
                  </span>
                </div>
                <div className="flex-1">
                  <label
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: "var(--paper-muted)" }}
                    htmlFor="freelance-salaire"
                  >
                    Salaire brut annuel
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="number"
                      id="freelance-salaire" value={salaireBrut}
                      onChange={(e) => setSalaireBrut(e.target.value)}
                      className="w-full rounded-xl border px-4 py-2.5 text-lg font-bold"
                      style={{
                        borderColor: "var(--border)",
                        fontFamily: "var(--font-display)",
                      }}
                    />
                    <span
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm"
                      style={{ color: "var(--muted)" }}
                    >
                      &euro;/an
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ═══ Statut selector (pills) - controls detail panel ═══ */}
            <div>
              <p
                className="mb-2 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--muted)" }}
              >
                Détail à afficher pour le statut
              </p>
              <div
                className="flex items-center gap-1 rounded-xl border p-1"
                style={{
                  borderColor: "var(--border)",
                  background: "var(--surface-alt)",
                }}
              >
                {(["micro", "sasu", "eurl"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatut(s)}
                    className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all"
                    style={{
                      background: statut === s ? "var(--surface)" : "transparent",
                      color: statut === s ? "var(--accent)" : "var(--muted)",
                      boxShadow:
                        statut === s ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                    }}
                  >
                    {s === "micro" ? "Micro" : s === "sasu" ? "SASU" : "EURL"}
                  </button>
                ))}
              </div>
            </div>

            {/* ═══ SASU remuneration slider ═══ */}
            {statut === "sasu" && (
              <div
                className="atelier-workbench-panel rounded-2xl border p-5"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.15em]"
                    style={{ color: "var(--accent)" }}
                  >
                    Répartition rémunération / dividendes
                  </span>
                  <span
                    className="text-sm font-bold"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "var(--accent)",
                    }}
                  >
                    {sasuPctRemuneration}% / {100 - sasuPctRemuneration}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  aria-label="Répartition rémunération / dividendes" value={sasuPctRemuneration}
                  onChange={(e) =>
                    setSasuPctRemuneration(parseInt(e.target.value))
                  }
                  className="mt-3 w-full accent-[#e8963e]"
                />
                <div className="mt-1 flex justify-between text-[10px]" style={{ color: "var(--muted)" }}>
                  <span>100% dividendes</span>
                  <span>100% rémunération</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-lg p-3" style={{ background: "var(--surface-alt)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Rémunération nette
                    </p>
                    <p className="mt-1 text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                      {fmt(sasu.remunerationNette)} &euro;
                    </p>
                  </div>
                  <div className="rounded-lg p-3" style={{ background: "var(--surface-alt)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Dividendes nets
                    </p>
                    <p className="mt-1 text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--accent)" }}>
                      {fmt(sasu.dividendesNets)} &euro;
                    </p>
                  </div>
                </div>
                {sasu.taxePuma > 0 && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border p-3" style={{ borderColor: "#dc262640", background: "#dc26260a" }}>
                    <span className="mt-0.5 text-sm">{"⚠️"}</span>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: "#dc2626" }}>Taxe PUMa applicable</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: "var(--muted)" }}>
                        Rémunération inf. à 20% du PASS ({fmt(PASS_2026 * 0.20)} &euro;). Cotisation subsidiaire maladie (6,5% dégressif sur les dividendes au-delà de 50% du PASS) : <strong>{fmt(sasu.taxePuma)} &euro;</strong>.
                        Augmentez la part rémunération pour l&apos;éviter.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ═══ EURL remuneration slider ═══ */}
            {statut === "eurl" && (
              <div
                className="atelier-workbench-panel rounded-2xl border p-5"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-semibold uppercase tracking-[0.15em]"
                    style={{ color: "var(--accent)" }}
                  >
                    Répartition rémunération / dividendes
                  </span>
                  <span
                    className="text-sm font-bold"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "var(--accent)",
                    }}
                  >
                    {eurlPctRemuneration}% / {100 - eurlPctRemuneration}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  aria-label="Répartition rémunération / dividendes" value={eurlPctRemuneration}
                  onChange={(e) =>
                    setEurlPctRemuneration(parseInt(e.target.value))
                  }
                  className="mt-3 w-full accent-[#e8963e]"
                />
                <div className="mt-1 flex justify-between text-[10px]" style={{ color: "var(--muted)" }}>
                  <span>100% dividendes</span>
                  <span>100% rémunération</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-lg p-3" style={{ background: "var(--surface-alt)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Rémunération nette
                    </p>
                    <p className="mt-1 text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                      {fmt(eurl.remunerationNette)} &euro;
                    </p>
                  </div>
                  <div className="rounded-lg p-3" style={{ background: "var(--surface-alt)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Dividendes nets
                    </p>
                    <p className="mt-1 text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--accent)" }}>
                      {fmt(eurl.dividendesNets)} &euro;
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ═══ Advanced params ═══ */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex w-full items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all"
              style={{
                borderColor: "var(--border)",
                color: "var(--muted)",
                background: "var(--surface)",
              }}
            >
              <span
                className="transition-transform"
                style={{
                  display: "inline-block",
                  transform: showAdvanced ? "rotate(90deg)" : "rotate(0deg)",
                }}
              >
                {"▶"}
              </span>
              Paramètres avancés
            </button>

            {showAdvanced && (
              <div
                className="atelier-workbench-panel rounded-2xl border p-5 space-y-5"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                {/* CDI params */}
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2"
                    style={{ color: "var(--primary)" }}
                  >
                    CDI
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <AdvancedInput
                      label="Charges salariales (%)"
                      value={cdiTauxSalariales}
                      onChange={setCdiTauxSalariales}
                    />
                    <AdvancedInput
                      label="Charges patronales (%)"
                      value={cdiTauxPatronales}
                      onChange={setCdiTauxPatronales}
                    />
                  </div>
                </div>

                {/* Micro params */}
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2"
                    style={{ color: "var(--accent)" }}
                  >
                    Micro-entreprise
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <AdvancedInput
                      label="Taux cotisations (%)"
                      value={microTauxCotisations}
                      onChange={setMicroTauxCotisations}
                    />
                  </div>
                </div>

                {/* SASU params */}
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2"
                    style={{ color: "var(--accent)" }}
                  >
                    SASU
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <AdvancedInput
                      label="Charges patronales (%)"
                      value={sasuTauxPatronales}
                      onChange={setSasuTauxPatronales}
                    />
                    <AdvancedInput
                      label="Charges salariales (%)"
                      value={sasuTauxSalariales}
                      onChange={setSasuTauxSalariales}
                    />
                    <AdvancedInput
                      label="Frais pro (% CA)"
                      value={sasuPctFrais}
                      onChange={setSasuPctFrais}
                    />
                  </div>
                </div>

                {/* EURL params */}
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-[0.15em] mb-2"
                    style={{ color: "var(--accent)" }}
                  >
                    EURL
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    <AdvancedInput
                      label="Cotisations TNS (%)"
                      value={eurlTauxTNS}
                      onChange={setEurlTauxTNS}
                    />
                    <AdvancedInput
                      label="Frais pro (% CA)"
                      value={eurlPctFrais}
                      onChange={setEurlPctFrais}
                    />
                    <AdvancedInput
                      label="Capital + CCA (€)"
                      value={eurlCapitalCCA}
                      onChange={setEurlCapitalCCA}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ═══ Comparison cards (4 statuts) ═══ */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {compareCards.map((c) => {
                const diffVsCDI = c.netAnnuel - cdi.netApresImpot;
                const isBest = c.eligible && c.netAnnuel === bestNet;
                const isCDI = c.key === "cdi";
                return (
                  <div
                    key={c.key}
                    className="atelier-workbench-panel relative rounded-2xl border p-5 text-center transition-all"
                    style={{
                      background: "var(--surface)",
                      borderColor: isBest ? "#fbbf24" : "var(--border)",
                      boxShadow: isBest ? "0 0 0 2px #fbbf2440" : "none",
                    }}
                  >
                    {isBest && (
                      <span
                        className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full px-3 py-0.5 text-[10px] font-bold text-white"
                        style={{ background: "#fbbf24" }}
                      >
                        {"\u{1F3C6}"} Meilleur
                      </span>
                    )}
                    <p
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: c.color }}
                    >
                      {c.label}
                    </p>
                    <p
                      className="mt-2 text-2xl font-bold"
                      style={{
                        fontFamily: "var(--font-display)",
                        color: c.color,
                      }}
                    >
                      {fmt(c.netAnnuel)} &euro;
                    </p>
                    <p
                      className="text-[10px] uppercase tracking-wider"
                      style={{ color: "var(--muted)" }}
                    >
                      Net annuel après impôt
                    </p>
                    <p
                      className="mt-1 text-sm font-semibold"
                      style={{ color: "var(--foreground)" }}
                    >
                      {fmt(c.netMensuel)} &euro;/mois
                    </p>
                    {!c.eligible && (
                      <p className="mt-2 text-xs font-semibold" style={{ color: "#dc2626" }}>
                        Non éligible : CA de {fmt(micro.ca)} &euro; au-delà du plafond micro BNC de{" "}
                        {fmt(PLAFOND_MICRO_BNC)} &euro;
                      </p>
                    )}
                    {!isCDI && c.eligible && (
                      <p
                        className="mt-2 text-xs font-semibold"
                        style={{
                          color:
                            diffVsCDI >= 0 ? "var(--primary)" : "#dc2626",
                        }}
                      >
                        {diffVsCDI >= 0 ? "+" : ""}
                        {fmt(diffVsCDI)} &euro;/an vs CDI
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* ═══ Visualisation barres horizontales empilees ═══ */}
            <div
              className="atelier-workbench-result rounded-2xl border p-6"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-[0.15em]"
                style={{ color: "var(--copper)" }}
              >
                Répartition charges / impôt / net
              </h3>
              <p
                className="mt-1 text-[11px]"
                style={{ color: "var(--muted)" }}
              >
                Largeur proportionnelle au CA freelance (ou coût employeur pour le CDI).
              </p>
              <div className="mt-4 space-y-3">
                {bars.map((b) => {
                  const widthPct = (b.total / maxBarTotal) * 100;
                  const cPct = b.total > 0 ? (b.charges / b.total) * 100 : 0;
                  const iPct = b.total > 0 ? (b.impot / b.total) * 100 : 0;
                  const nPct = b.total > 0 ? (b.net / b.total) * 100 : 0;
                  return (
                    <div key={b.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className="font-semibold"
                          style={{ color: "var(--foreground)" }}
                        >
                          {b.label}
                        </span>
                        <span style={{ color: "var(--muted)" }}>
                          Total : {fmt(b.total)} &euro;
                        </span>
                      </div>
                      <div
                        className="mt-1 h-7 overflow-hidden rounded-md"
                        style={{ background: "var(--surface-alt)" }}
                      >
                        <div
                          className="flex h-full"
                          style={{ width: `${widthPct}%` }}
                        >
                          <div
                            className="flex items-center justify-center text-[10px] font-bold text-white"
                            style={{
                              width: `${cPct}%`,
                              background: "#dc2626",
                            }}
                            title={`Charges : ${fmt(b.charges)} €`}
                          >
                            {cPct >= 10 ? `${Math.round(cPct)}%` : ""}
                          </div>
                          <div
                            className="flex items-center justify-center text-[10px] font-bold text-white"
                            style={{
                              width: `${iPct}%`,
                              background: "#e8963e",
                            }}
                            title={`Impôt : ${fmt(b.impot)} €`}
                          >
                            {iPct >= 8 ? `${Math.round(iPct)}%` : ""}
                          </div>
                          <div
                            className="flex items-center justify-center text-[10px] font-bold text-white"
                            style={{
                              width: `${nPct}%`,
                              background: "#0d4f3c",
                            }}
                            title={`Net : ${fmt(b.net)} €`}
                          >
                            {nPct >= 10 ? `${Math.round(nPct)}%` : ""}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div
                  className="flex flex-wrap gap-4 pt-2 text-[11px]"
                  style={{ color: "var(--muted)" }}
                >
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-sm"
                      style={{ background: "#dc2626" }}
                    />
                    Charges
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-sm"
                      style={{ background: "#e8963e" }}
                    />
                    Impôt
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-sm"
                      style={{ background: "#0d4f3c" }}
                    />
                    Net
                  </span>
                </div>
              </div>
            </div>

            {/* ═══ Verdict ═══ */}
            <div
              className="atelier-workbench-panel rounded-2xl border p-6 text-center"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--muted)" }}
              >
                Différence mensuelle
              </p>
              {statut === "micro" && !micro.eligible ? (
                <p className="mt-2 text-lg font-bold" style={{ color: "#dc2626" }}>
                  Micro-entreprise non éligible (CA au-delà de {fmt(PLAFOND_MICRO_BNC)} &euro;)
                </p>
              ) : (
                <>
                  <p
                    className="mt-2 text-3xl font-bold"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: diff >= 0 ? "var(--primary)" : "#dc2626",
                    }}
                  >
                    {diff >= 0 ? "+" : ""}
                    {fmt(diff)} &euro;/mois
                  </p>
                  <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                    en faveur {diff >= 0 ? `du freelance (${statutLabels[statut]})` : "du CDI"}
                  </p>
                </>
              )}
              <div
                className="mt-4 rounded-xl p-4"
                style={{ background: "var(--surface-alt)" }}
              >
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  TJM minimum pour égaliser le CDI en{" "}
                  <strong>{statutLabels[statut]}</strong> :{" "}
                  <strong
                    className="text-[var(--foreground)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {joursInvalides ? "—" : `${tjmEquivalent} €/jour`}
                  </strong>
                </p>
                {statut === "micro" && !joursInvalides && tjmEquivalent * joursNum > PLAFOND_MICRO_BNC && (
                  <p className="mt-2 text-xs font-semibold" style={{ color: "#dc2626" }}>
                    Ce TJM correspond à {fmt(tjmEquivalent * joursNum)} &euro; de CA, au-delà du plafond micro BNC
                    ({fmt(PLAFOND_MICRO_BNC)} &euro;) : non atteignable en micro-entreprise.
                  </p>
                )}
              </div>
            </div>

            {/* ═══ Detail breakdown ═══ */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailTable
                title="CDI"
                color="var(--primary)"
                rows={[
                  ["Salaire brut annuel", `${fmt(cdi.brutAnnuel)} €`],
                  [
                    `Charges salariales (${cdiTauxSalariales}%)`,
                    `- ${fmt(cdi.brutAnnuel - cdi.netAvantImpot)} €`,
                  ],
                  ["Net avant impôt", `${fmt(cdi.netAvantImpot)} €`],
                  ["Impôt sur le revenu", `- ${fmt(cdi.impotAnnuel)} €`],
                  [
                    "Net annuel après impôt",
                    `${fmt(cdi.netApresImpot)} €`,
                    true,
                  ],
                  [
                    `Coût employeur (+${cdiTauxPatronales}%)`,
                    `${fmt(cdi.coutEmployeur)} €`,
                  ],
                ]}
              />
              <DetailTable
                title={statutLabels[statut]}
                color="var(--accent)"
                rows={getFreelanceRows()}
              />
            </div>

            {/* ═══ CrossLinkCard CTAs ═══ */}
            <div
              className="atelier-workbench-panel rounded-2xl border p-6"
              style={{
                background: "var(--surface)",
                borderColor: "var(--border)",
              }}
            >
              <h3
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "var(--copper)" }}
              >
                Vous pourriez aussi vouloir
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <CrossLinkCard
                  href="/outils/calculateur-salaire"
                  emoji={"\u{1F4BC}"}
                  title="Net en poche CDI"
                  desc="Calculez votre brut/net mensuel avec impôt."
                />
                <CrossLinkCard
                  href="/outils/simulateur-auto-entrepreneur"
                  emoji={"\u{1F4CA}"}
                  title="Charges micro détail"
                  desc="Simulez vos cotisations URSSAF mensuelles."
                />
                <CrossLinkCard
                  href="/outils/generateur-facture"
                  emoji={"\u{1F4C4}"}
                  title="Première facture freelance"
                  desc="Générateur de facture conforme PDF."
                />
              </div>
            </div>

            {/* ═══ Advantages ═══ */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                className="atelier-workbench-panel rounded-2xl border p-5"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <h3
                  className="text-xs font-semibold uppercase tracking-[0.15em]"
                  style={{ color: "var(--primary)" }}
                >
                  Avantages CDI
                </h3>
                <ul className="mt-3 space-y-1.5">
                  {cdi.avantages.map((a) => (
                    <li
                      key={a}
                      className="flex items-center gap-2 text-sm"
                      style={{ color: "var(--muted)" }}
                    >
                      <span style={{ color: "var(--primary)" }}>{"✓"}</span>{" "}
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className="atelier-workbench-panel rounded-2xl border p-5"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <h3
                  className="text-xs font-semibold uppercase tracking-[0.15em]"
                  style={{ color: "var(--copper)" }}
                >
                  Avantages {statutLabels[statut]}
                </h3>
                <ul className="mt-3 space-y-1.5">
                  {freelance.avantages.map((a) => (
                    <li
                      key={a}
                      className="flex items-center gap-2 text-sm"
                      style={{ color: "var(--muted)" }}
                    >
                      <span style={{ color: "var(--accent)" }}>{"✓"}</span>{" "}
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* SEO Content */}
            <div className="atelier-workbench-panel rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Freelance ou CDI : comment choisir ?
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p>
                  Le choix entre le statut de freelance et le CDI dépend de nombreux facteurs : rémunération nette,
                  protection sociale, flexibilité et sécurité de l&apos;emploi. Notre simulateur vous permet de comparer
                  objectivement les revenus nets après impôts et charges pour chaque situation.
                </p>
                <p>Les trois statuts freelance les plus courants en France :</p>
                <ul className="ml-4 list-disc space-y-1">
                  <li><strong className="text-[var(--foreground)]">Micro-entreprise</strong> : simplicité maximale, cotisations de 25,6% du CA (BNC 2026), plafond 83 600 &euro;/an</li>
                  <li><strong className="text-[var(--foreground)]">SASU</strong> : président assimilé salarié, optimisation possible via dividendes (flat tax 31,4%), charges patronales ~45%</li>
                  <li><strong className="text-[var(--foreground)]">EURL (IS)</strong> : gérant TNS, cotisations ~45% mais base plus avantageuse, dividendes soumis à cotisations au-delà de 10% du capital</li>
                </ul>
                <p>
                  Dans ce simulateur, le TJM (taux journalier moyen) d&apos;équilibre vaut environ 1,1 à 1,5 fois le brut
                  journalier du salarié (brut annuel divisé par ses jours travaillés) selon le statut. Visez plutôt 1,5
                  à 2 fois pour couvrir les périodes sans mission, la mutuelle et la prévoyance.
                </p>
              </div>
            </div>

            <ToolFaqSection
              intro="Les questions les plus posées sur le passage du CDI au freelance."
              items={[
                {
                  question: "Quel TJM pour gagner autant qu'en CDI ?",
                  answer:
                    "Cela dépend de votre statut juridique et de votre salaire CDI de référence. Avec les paramètres par défaut du simulateur (200 jours facturés, 1 part fiscale), un salaire brut annuel de 45 000 € en CDI est égalé à partir d'environ 230 €/jour en micro-entreprise et 300 à 310 €/jour en SASU ou EURL. Ce TJM d'équilibre n'inclut aucune marge pour l'intercontrat : prévoyez-en une. Utilisez le simulateur pour un calcul précis adapté à votre situation et au nombre de jours facturés par an.",
                },
                {
                  question: "Micro-entreprise ou SASU : quel statut choisir ?",
                  answer:
                    "La micro-entreprise convient pour débuter : pas de comptabilité complexe, cotisations simples (25,6 % du CA pour BNC en 2026). La SASU devient intéressante à l'approche du plafond de 83 600 €, si vos frais réels sont élevés ou si vous voulez conserver vos allocations chômage. En revenu net seul, la micro-entreprise reste devant dans ce simulateur jusqu'au plafond. La SASU offre aussi une meilleure protection sociale (régime général) et n'a pas de plafond de chiffre d'affaires.",
                },
                {
                  question: "Comment sont calculés les impôts en freelance ?",
                  answer:
                    "En micro-entreprise, le revenu imposable est le CA après abattement forfaitaire (34 % pour BNC). En SASU et EURL à l'IS, la rémunération du dirigeant est imposée au barème progressif de l'IR (le comparateur applique le quotient familial, son plafonnement et la décote du barème 2026, en supposant qu'il n'y a pas d'autre revenu dans le foyer), et les dividendes sont soumis au prélèvement forfaitaire unique (PFU) de 31,4 % en 2026 (12,8 % d'IR + 18,6 % de prélèvements sociaux depuis la LFSS 2026 ; 30 % auparavant).",
                },
                {
                  question: "Combien de jours travaillés par an en freelance ?",
                  answer:
                    "En moyenne, un freelance facture environ 190 à 215 jours par an. Le calcul : 365 jours - 104 weekends - 9 jours fériés en semaine - 25 jours de congés - 10-20 jours de prospection/admin/formation = 207-217 jours nets facturés. C'est cette base qu'il faut multiplier par votre TJM pour estimer votre CA annuel.",
                },
                {
                  question: "Faut-il une assurance professionnelle obligatoire ?",
                  answer:
                    "Oui pour de nombreuses professions réglementées (santé, droit, expertise comptable, BTP). Pour les freelances IT, marketing, design, l'assurance RC Pro n'est pas obligatoire mais fortement recommandée : un client peut exiger une attestation. Comptez 250 à 600 € par an. La protection juridique professionnelle est aussi utile (litiges contractuels, recouvrement).",
                },
                {
                  question: "Quels sont les droits au chômage en freelance ?",
                  answer:
                    "Les freelances en micro-entreprise et EURL/IR n'ont pas droit au chômage classique (TNS). En SASU, le président est assimilé salarié mais ne cotise pas à l'assurance chômage (France Travail), sauf cas spécifiques. L'ATI (Allocation Travailleurs Indépendants) existe depuis 2019 mais avec des conditions strictes : ~800 €/mois pendant 6 mois max, sous réserve de revenus minimum et de cessation involontaire d'activité.",
                },
                {
                  question: "Le simulateur garde-t-il mes données ?",
                  answer:
                    "Non. Tous les calculs sont effectués localement dans votre navigateur. Aucune donnée saisie (TJM, salaire, charges, statut) n'est envoyée à un serveur ni stockée. L'outil fonctionne sans inscription.",
                },
              ]}
            />
          </div>

          {/* ── Sidebar ── */}
          <aside className="hidden lg:block space-y-6">
            <AdPlaceholder className="min-h-[250px]" />
            <AdPlaceholder className="min-h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════════ */
/*  SUB-COMPONENTS                                                        */
/* ═══════════════════════════════════════════════════════════════════════ */

function InputCard({
  label,
  value,
  onChange,
  suffix,
  step,
  min,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  suffix: string;
  step?: string;
  min?: string;
}) {
  const id = useId();
  return (
    <div
      className="rounded-2xl border p-4"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <label htmlFor={id}
        className="text-[10px] font-semibold uppercase tracking-wider"
        style={{ color: "var(--paper-muted)" }}
      >
        {label}
      </label>
      <div className="relative mt-2">
        <input id={id}
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          step={step}
          min={min}
          className="w-full rounded-xl border px-4 py-2.5 text-xl font-bold pr-16"
          style={{
            borderColor: "var(--border)",
            fontFamily: "var(--font-display)",
          }}
        />
        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs"
          style={{ color: "var(--muted)" }}
        >
          {suffix}
        </span>
      </div>
    </div>
  );
}

function AdvancedInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}
        className="text-[10px] font-semibold uppercase tracking-wider"
        style={{ color: "var(--paper-muted)" }}
      >
        {label}
      </label>
      <input id={id}
        type="number"
        step="0.1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        style={{ borderColor: "var(--border)" }}
      />
    </div>
  );
}

function DetailTable({
  title,
  color,
  rows,
}: {
  title: string;
  color: string;
  rows: [string, string, boolean?][];
}) {
  return (
    <div
      className="atelier-workbench-panel rounded-2xl border p-5"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <h3
        className="text-xs font-semibold uppercase tracking-[0.15em]"
        style={{ color }}
      >
        {title}
      </h3>
      <div className="mt-3 space-y-1.5">
        {rows.map(([label, value, isTotal], i) => {
          // Separator rows
          if (value === "" && label.startsWith("─")) {
            return (
              <div
                key={i}
                className="pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: "var(--muted)" }}
              >
                {label.replace(/─/g, "").trim()}
              </div>
            );
          }
          return (
            <div key={i} className="flex justify-between text-sm">
              <span style={{ color: "var(--muted)" }}>{label}</span>
              <span
                className={isTotal ? "font-bold" : "font-medium"}
                style={
                  isTotal
                    ? { color, fontFamily: "var(--font-display)" }
                    : {}
                }
              >
                {value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CrossLinkCard({
  href,
  emoji,
  title,
  desc,
}: {
  href: string;
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border p-4 transition-all hover:shadow-sm"
      style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}
    >
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-semibold transition-colors group-hover:text-[var(--primary)]"
          style={{ color: "var(--foreground)" }}
        >
          {title}{" "}
          <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">
            {"→"}
          </span>
        </p>
        <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
          {desc}
        </p>
      </div>
    </Link>
  );
}
