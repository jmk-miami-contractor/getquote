/**
 * export-pricing.mjs
 * Generates a JMK_Pricing.xlsx file on the Desktop with all pricing constants.
 * Run with: node scripts/export-pricing.mjs
 */

import * as XLSX from "xlsx";
import path from "path";
import os from "os";

// ── Row builder helpers ──────────────────────────────────────────────────────

/** Single value (no low/high split) */
function scalar(type, field, option, description, value, unit, mode) {
  return { "Project Type": type, "Config Field": field, "Option / Key": option ?? "", Description: description, "Value (Low)": value, "Value (High)": "", Unit: unit, Mode: mode };
}

/** Range value [low, high] */
function range(type, field, option, description, low, high, unit, mode) {
  return { "Project Type": type, "Config Field": field, "Option / Key": option ?? "", Description: description, "Value (Low)": low, "Value (High)": high, Unit: unit, Mode: mode };
}

// ── All rows ─────────────────────────────────────────────────────────────────

const rows = [

  // ── Global ─────────────────────────────────────────────────────────────────
  scalar("GLOBAL", "multiProjectDiscountRate", "", "Fractional discount when 2+ project types selected (0.05 = 5%)", 0.05, "fraction", "Both"),

  // ── Kitchen ────────────────────────────────────────────────────────────────
  scalar("kitchen", "sqftMap", "under100",   "Assumed kitchen sqft for 'Under 100 sqft' selection",        90,  "sqft",   "Quick"),
  scalar("kitchen", "sqftMap", "100to150",   "Assumed kitchen sqft for '100–150 sqft' selection",         125,  "sqft",   "Quick"),
  scalar("kitchen", "sqftMap", "150to200",   "Assumed kitchen sqft for '150–200 sqft' selection",         175,  "sqft",   "Quick"),
  scalar("kitchen", "sqftMap", "over200",    "Assumed kitchen sqft for 'Over 200 sqft' selection",        250,  "sqft",   "Quick"),

  range("kitchen",  "cabinetPsf", "stock",         "Stock cabinet cost per sqft of kitchen floor",          130, 170, "$/sqft",  "Quick"),
  range("kitchen",  "cabinetPsf", "semi-custom",   "Semi-custom cabinet cost per sqft of kitchen floor",   220, 280, "$/sqft",  "Quick"),
  range("kitchen",  "cabinetPsf", "custom",        "Custom cabinet cost per sqft of kitchen floor",        360, 450, "$/sqft",  "Quick"),

  scalar("kitchen", "countertopAddQuick", "laminate", "One-time adder for laminate countertop",    0,    "$",  "Quick"),
  scalar("kitchen", "countertopAddQuick", "quartz",   "One-time adder for quartz countertop",   3000,   "$",  "Quick"),
  scalar("kitchen", "countertopAddQuick", "granite",  "One-time adder for granite countertop",  2500,   "$",  "Quick"),
  scalar("kitchen", "countertopAddQuick", "marble",   "One-time adder for marble countertop",   5000,   "$",  "Quick"),

  scalar("kitchen", "applianceAdd", "basic",        "Appliance package — basic",        2000,  "$",  "Both"),
  scalar("kitchen", "applianceAdd", "mid",           "Appliance package — mid",          6000,  "$",  "Both"),
  scalar("kitchen", "applianceAdd", "professional",  "Appliance package — professional", 15000, "$",  "Both"),

  scalar("kitchen", "layoutChangeAdd", "",  "Extra cost for changing kitchen layout",  8000,  "$",  "Both"),
  scalar("kitchen", "islandAdd",       "",  "Extra cost to add a kitchen island",      4000,  "$",  "Both"),

  range("kitchen",  "cabinetPricePerLf", "stock",        "Stock cabinet cost per linear foot",       180, 280, "$/lin ft", "Detailed"),
  range("kitchen",  "cabinetPricePerLf", "semi-custom",  "Semi-custom cabinet cost per linear foot", 300, 450, "$/lin ft", "Detailed"),
  range("kitchen",  "cabinetPricePerLf", "custom",       "Custom cabinet cost per linear foot",      500, 800, "$/lin ft", "Detailed"),

  range("kitchen",  "countertopPsf", "laminate", "Laminate countertop cost per sqft",    8,  15, "$/sqft", "Detailed"),
  range("kitchen",  "countertopPsf", "quartz",   "Quartz countertop cost per sqft",     55,  90, "$/sqft", "Detailed"),
  range("kitchen",  "countertopPsf", "granite",  "Granite countertop cost per sqft",    45,  80, "$/sqft", "Detailed"),
  range("kitchen",  "countertopPsf", "marble",   "Marble countertop cost per sqft",     80, 140, "$/sqft", "Detailed"),

  scalar("kitchen", "sinkCost",   "", "Cost per sink",                   800,  "$",        "Detailed"),
  range("kitchen",  "laborBase",  "", "Base labor range added to estimate", 5000, 8000, "$", "Detailed"),
  scalar("kitchen", "min",        "", "Floor — no kitchen quote below this", 15000, "$",  "Both"),
  scalar("kitchen", "max",        "", "Ceiling — no kitchen quote above this", 110000, "$", "Both"),

  // ── Bathroom ───────────────────────────────────────────────────────────────
  scalar("bathroom", "sizeBase", "half",     "Base cost for a half bath",    5000,  "$", "Quick"),
  scalar("bathroom", "sizeBase", "standard", "Base cost for a standard bath",10000, "$", "Quick"),
  scalar("bathroom", "sizeBase", "master",   "Base cost for a master bath",  18000, "$", "Quick"),

  range("bathroom", "tileMult", "basic",   "Tile quality multiplier — basic",   1.0, 1.2, "multiplier", "Quick"),
  range("bathroom", "tileMult", "mid",     "Tile quality multiplier — mid",     1.3, 1.6, "multiplier", "Quick"),
  range("bathroom", "tileMult", "luxury",  "Tile quality multiplier — luxury",  1.8, 2.3, "multiplier", "Quick"),

  scalar("bathroom", "fixtureAdd", "builder",  "Fixture package — builder grade",  1500, "$", "Both"),
  scalar("bathroom", "fixtureAdd", "mid",       "Fixture package — mid grade",      3500, "$", "Both"),
  scalar("bathroom", "fixtureAdd", "designer",  "Fixture package — designer grade", 7000, "$", "Both"),

  scalar("bathroom", "showerAddQuick", "walk-in-custom", "Extra for custom walk-in shower",  4000, "$", "Quick"),
  scalar("bathroom", "showerAddQuick", "combo",          "Extra for tub/shower combo",       1500, "$", "Quick"),
  scalar("bathroom", "showerAddQuick", "standard",       "Extra for standard shower",           0, "$", "Quick"),

  scalar("bathroom", "plumbingAdd",  "", "Extra for plumbing relocation",    3500, "$",         "Quick"),
  scalar("bathroom", "plumbingMult", "", "High-end multiplier on plumbing add", 1.35, "multiplier", "Quick"),

  range("bathroom", "tilePsf", "basic",   "Basic tile cost per sqft",    8,  15, "$/sqft", "Detailed"),
  range("bathroom", "tilePsf", "mid",     "Mid tile cost per sqft",     18,  35, "$/sqft", "Detailed"),
  range("bathroom", "tilePsf", "luxury",  "Luxury tile cost per sqft",  40,  80, "$/sqft", "Detailed"),

  scalar("bathroom", "fixtureCosts", "toilets", "Per toilet unit cost",  400,  "$", "Detailed"),
  scalar("bathroom", "fixtureCosts", "sinks",   "Per sink unit cost",    600,  "$", "Detailed"),
  scalar("bathroom", "fixtureCosts", "showers", "Per shower unit cost", 2000,  "$", "Detailed"),
  scalar("bathroom", "fixtureCosts", "tubs",    "Per tub unit cost",    1500,  "$", "Detailed"),

  scalar("bathroom", "laborBase", "", "Fixed labor base",               4000, "$",         "Detailed"),
  scalar("bathroom", "laborPsf",  "", "Additional labor per sqft floor",  15,  "$/sqft",   "Detailed"),
  scalar("bathroom", "min",       "", "Floor — no bathroom quote below this", 8000, "$",   "Both"),
  scalar("bathroom", "max",       "", "Ceiling — no bathroom quote above this", 55000, "$","Both"),

  // ── Full Home ──────────────────────────────────────────────────────────────
  range("fullHome", "basePsf", "cosmetic", "Cosmetic remodel cost per sqft",   30,  60, "$/sqft", "Both"),
  range("fullHome", "basePsf", "mid",      "Mid-scope remodel cost per sqft",  80, 130, "$/sqft", "Both"),
  range("fullHome", "basePsf", "gut",      "Gut remodel cost per sqft",       150, 250, "$/sqft", "Both"),

  scalar("fullHome", "kitchenPremium",      "", "Kitchen premium added to all full-home quotes",  20000, "$", "Both"),
  scalar("fullHome", "bathPremiumPerBath",  "", "Premium added per bathroom",                      10000, "$", "Both"),
  scalar("fullHome", "hvacAdd",             "", "HVAC system replacement adder",                  12000, "$", "Both"),
  scalar("fullHome", "electricalAdd",       "", "Electrical system upgrade adder",                 8000, "$", "Both"),
  scalar("fullHome", "plumbingAdd",         "", "Plumbing system upgrade adder",                  10000, "$", "Both"),
  scalar("fullHome", "min",                 "", "Floor",  25000,  "$", "Both"),
  scalar("fullHome", "max",                 "", "Ceiling", 500000, "$", "Both"),

  // ── Addition ───────────────────────────────────────────────────────────────
  scalar("addition", "sqftMap", "200",     "Assumed sqft for ~200 sqft range",  200, "sqft", "Quick"),
  scalar("addition", "sqftMap", "400",     "Assumed sqft for ~400 sqft range",  400, "sqft", "Quick"),
  scalar("addition", "sqftMap", "600",     "Assumed sqft for ~600 sqft range",  600, "sqft", "Quick"),
  scalar("addition", "sqftMap", "800plus", "Assumed sqft for 800+ sqft range",  900, "sqft", "Quick"),

  range("addition", "basePsf", "bedroom",      "Bedroom addition cost per sqft",        150, 220, "$/sqft", "Both"),
  range("addition", "basePsf", "sunroom",      "Sunroom addition cost per sqft",        150, 220, "$/sqft", "Both"),
  range("addition", "basePsf", "bathroom",     "Bathroom addition cost per sqft",       200, 300, "$/sqft", "Both"),
  range("addition", "basePsf", "garage",       "Garage addition cost per sqft",          80, 130, "$/sqft", "Both"),
  range("addition", "basePsf", "adu",          "ADU / in-law suite cost per sqft",      200, 350, "$/sqft", "Both"),
  range("addition", "basePsf", "second-story", "Second-story addition cost per sqft",   250, 400, "$/sqft", "Both"),

  range("addition", "finishMult", "standard", "Standard finish multiplier",  1.0, 1.00, "multiplier", "Both"),
  range("addition", "finishMult", "upgraded", "Upgraded finish multiplier",  1.2, 1.25, "multiplier", "Both"),
  range("addition", "finishMult", "premium",  "Premium finish multiplier",   1.5, 1.60, "multiplier", "Both"),

  scalar("addition", "foundationAdd", "slab",          "Slab foundation extra cost",          0, "$", "Both"),
  scalar("addition", "foundationAdd", "crawl",         "Crawl space foundation extra cost",8000, "$", "Both"),
  scalar("addition", "foundationAdd", "full-basement", "Full basement extra cost",         25000, "$","Both"),

  scalar("addition", "laborBase",   "", "Fixed base labor + permit allowance",  3500, "$",        "Both"),
  scalar("addition", "windowCost",  "", "Per window cost (Detailed)",            600, "$",        "Detailed"),
  scalar("addition", "doorCost",    "", "Per door cost (Detailed)",              400, "$",        "Detailed"),
  scalar("addition", "openingMult", "", "High-end multiplier for windows/doors", 1.3, "multiplier","Detailed"),
  scalar("addition", "min",         "", "Floor",   30000, "$", "Both"),
  scalar("addition", "max",         "", "Ceiling", 600000,"$", "Both"),

  // ── Flooring ───────────────────────────────────────────────────────────────
  range("flooring", "matPsf", "carpet",     "Carpet installed cost per sqft",           3,  6, "$/sqft", "Both"),
  range("flooring", "matPsf", "lvp",        "LVP installed cost per sqft",              4,  7, "$/sqft", "Both"),
  range("flooring", "matPsf", "engineered", "Engineered hardwood installed per sqft",   6, 10, "$/sqft", "Both"),
  range("flooring", "matPsf", "hardwood",   "Solid hardwood installed per sqft",        8, 14, "$/sqft", "Both"),
  range("flooring", "matPsf", "tile",       "Tile installed per sqft",                  7, 13, "$/sqft", "Both"),

  scalar("flooring", "removalPsf",       "", "Old floor removal cost per sqft",          1.5, "$/sqft",    "Both"),
  scalar("flooring", "subfloorAdd", "good",  "Subfloor repair — good condition",           0, "$",         "Both"),
  scalar("flooring", "subfloorAdd", "minor", "Subfloor repair — minor issues",           500, "$",         "Both"),
  scalar("flooring", "subfloorAdd", "major", "Subfloor repair — major issues",          2500, "$",         "Both"),
  scalar("flooring", "stairCost",  "low",    "Per-stair cost — low estimate",             75, "$/stair",   "Both"),
  scalar("flooring", "stairCost",  "high",   "Per-stair cost — high estimate",           120, "$/stair",   "Both"),
  scalar("flooring", "stairMap",   "none",   "Assumed stair count for 'none'",             0, "stairs",    "Quick"),
  scalar("flooring", "stairMap",   "few",    "Assumed stair count for 'few'",              8, "stairs",    "Quick"),
  scalar("flooring", "stairMap",   "many",   "Assumed stair count for 'many'",            18, "stairs",    "Quick"),
  scalar("flooring", "min",        "",       "Floor",   1500, "$", "Both"),
  scalar("flooring", "max",        "",       "Ceiling", 80000,"$", "Both"),

  // ── Windows & Doors ────────────────────────────────────────────────────────
  range("windowsDoors", "winCost", "standard",    "Standard window installed cost",     350,  600, "$/window", "Both"),
  range("windowsDoors", "winCost", "impact",       "Impact window installed cost",      800, 1400, "$/window", "Both"),
  range("windowsDoors", "winCost", "triple-pane",  "Triple-pane window installed cost", 700, 1100, "$/window", "Both"),

  range("windowsDoors", "extDoorCost", "",  "Exterior door installed cost",  800, 1800, "$/door", "Both"),

  range("windowsDoors", "intDoorCost", "hollow-core", "Hollow-core interior door",  200,  350, "$/door", "Both"),
  range("windowsDoors", "intDoorCost", "solid-core",  "Solid-core interior door",   350,  550, "$/door", "Both"),
  range("windowsDoors", "intDoorCost", "custom",      "Custom interior door",       600, 1200, "$/door", "Both"),

  range("windowsDoors", "slidingAddQuick", "", "Sliding/pocket door adder (Quick mode)", 1200, 2500, "$", "Quick"),
  scalar("windowsDoors", "baseboardPsf",          "", "Baseboard cost per linear foot",            6,   "$/lin ft",  "Detailed"),
  scalar("windowsDoors", "slidingDoorCostDetailed","","Per sliding door cost (Detailed mode)",   1800,  "$",         "Detailed"),
  scalar("windowsDoors", "baseboardMult",         "", "High-end multiplier for baseboard",         1.2,  "multiplier","Detailed"),
  scalar("windowsDoors", "slidingMult",           "", "High-end multiplier for sliding doors",     1.3,  "multiplier","Detailed"),
  scalar("windowsDoors", "min",                   "", "Floor",    2000, "$", "Both"),
  scalar("windowsDoors", "max",                   "", "Ceiling", 120000,"$", "Both"),

  // ── Lighting ───────────────────────────────────────────────────────────────
  range("lighting", "scopeBaseFixed", "single-room", "Single-room scope base cost",   800,  2000, "$", "Quick"),
  range("lighting", "scopeBaseFixed", "partial",     "Partial-home scope base cost",  2500, 6000, "$", "Quick"),
  scalar("lighting", "wholeHomeBase",    "", "Whole-home scope: fixed base",           5000,  "$",        "Quick"),
  scalar("lighting", "wholeHomePsfLow",  "", "Whole-home scope: additional cost/sqft (low)",  3.5, "$/sqft","Quick"),
  scalar("lighting", "wholeHomePsfHigh", "", "Whole-home scope: additional cost/sqft (high)", 7.0, "$/sqft","Quick"),

  range("lighting", "fixMult", "standard", "Standard fixture quality multiplier", 1.0, 1.0, "multiplier", "Both"),
  range("lighting", "fixMult", "upgraded", "Upgraded fixture quality multiplier", 1.4, 1.4, "multiplier", "Both"),
  range("lighting", "fixMult", "designer", "Designer fixture quality multiplier", 2.0, 2.0, "multiplier", "Both"),

  range("lighting", "recessedAdd", "", "Recessed lighting package adder",    3500, 6000, "$", "Quick"),
  range("lighting", "outdoorAdd",  "", "Outdoor lighting adder",             1500, 3500, "$", "Quick"),
  range("lighting", "panelAdd",    "", "Electrical panel upgrade adder",     2500, 5000, "$", "Both"),

  range("lighting", "fixCostPer", "standard", "Standard fixture installed cost per fixture", 150,  300, "$/fixture", "Detailed"),
  range("lighting", "fixCostPer", "upgraded", "Upgraded fixture installed cost per fixture", 300,  600, "$/fixture", "Detailed"),
  range("lighting", "fixCostPer", "designer", "Designer fixture installed cost per fixture", 600, 1500, "$/fixture", "Detailed"),

  scalar("lighting", "laborPerRoom", "", "Labor cost per room (Detailed mode)", 800, "$/room", "Detailed"),
  scalar("lighting", "min",          "", "Floor",  800,  "$", "Both"),
  scalar("lighting", "max",          "", "Ceiling", 60000,"$", "Both"),

  // ── Low Voltage ────────────────────────────────────────────────────────────
  range("lowVoltage", "networkingScope", "basic",            "Networking — basic (single router)",         800,  1500, "$", "Both"),
  range("lowVoltage", "networkingScope", "structured",       "Networking — structured cabling",           2000,  4000, "$", "Both"),
  range("lowVoltage", "networkingScope", "whole-home-wifi",  "Networking — whole-home WiFi mesh",         3500,  7000, "$", "Both"),

  range("lowVoltage", "avScope", "single-room", "AV — single room system",    2000,  5000, "$", "Both"),
  range("lowVoltage", "avScope", "multi-room",  "AV — multi-room distribution",6000, 15000, "$", "Both"),
  range("lowVoltage", "avScope", "whole-home",  "AV — whole-home system",    15000, 40000, "$", "Both"),

  range("lowVoltage", "securityScope", "basic",        "Security — basic alarm",          1500,  3000, "$", "Both"),
  range("lowVoltage", "securityScope", "cameras",      "Security — camera system",        2500,  6000, "$", "Both"),
  range("lowVoltage", "securityScope", "full-system",  "Security — full integrated system",6000,15000, "$", "Both"),

  range("lowVoltage", "smartHomeLevel", "basic",           "Smart home — basic (lighting/locks)",    2000,  4000, "$", "Both"),
  range("lowVoltage", "smartHomeLevel", "mid",             "Smart home — mid (HVAC + AV control)",   5000, 12000, "$", "Both"),
  range("lowVoltage", "smartHomeLevel", "full-automation", "Smart home — full automation",          15000, 35000, "$", "Both"),

  scalar("lowVoltage", "cableDropCost", "", "Per structured-cabling drop cost", 150, "$",        "Detailed"),
  scalar("lowVoltage", "cableDropMult", "", "High-end multiplier for cable drops", 1.5,"multiplier","Detailed"),
  scalar("lowVoltage", "min",           "", "Floor",    800, "$", "Both"),
  scalar("lowVoltage", "max",           "", "Ceiling", 100000,"$","Both"),

  // ── Roofing ────────────────────────────────────────────────────────────────
  scalar("roofing", "roofAreaMultiplier", "", "Multiplier: home sqft → estimated roof area", 1.3, "multiplier", "Quick"),

  range("roofing", "matPsf", "asphalt",         "Asphalt shingle cost per sqft",     4,  8, "$/sqft", "Both"),
  range("roofing", "matPsf", "metal",            "Metal roof cost per sqft",         10, 18, "$/sqft", "Both"),
  range("roofing", "matPsf", "tile",             "Tile roof cost per sqft",          12, 22, "$/sqft", "Both"),
  range("roofing", "matPsf", "flat-membrane",    "Flat membrane roof cost per sqft",  6, 12, "$/sqft", "Both"),

  range("roofing", "pitchMult", "low",    "Low pitch labor multiplier",    1.0,  1.00, "multiplier", "Both"),
  range("roofing", "pitchMult", "medium", "Medium pitch labor multiplier", 1.1,  1.15, "multiplier", "Both"),
  range("roofing", "pitchMult", "steep",  "Steep pitch labor multiplier",  1.25, 1.35, "multiplier", "Both"),

  scalar("roofing", "gutterAddQuick",  "", "Gutter installation flat adder (Quick mode)",  2500, "$",      "Quick"),
  scalar("roofing", "skylightCost",    "", "Per skylight installed cost",                  1800, "$",      "Both"),
  scalar("roofing", "tearOffPsf",      "", "Tear-off cost per sqft per extra layer",        0.5, "$/sqft", "Detailed"),
  scalar("roofing", "gutterLinFtCost", "", "Gutter cost per linear foot (Detailed mode)",    12, "$/lin ft","Detailed"),
  scalar("roofing", "gutterMult",      "", "High-end gutter multiplier (Detailed mode)",    1.2, "multiplier","Detailed"),
  scalar("roofing", "min",             "", "Floor",  8000, "$", "Both"),
  scalar("roofing", "max",             "", "Ceiling",80000,"$", "Both"),

  // ── Outdoor Kitchen ────────────────────────────────────────────────────────
  range("outdoorKitchen", "baseMap", "small",  "Small outdoor kitchen base cost",   15000, 25000, "$", "Quick"),
  range("outdoorKitchen", "baseMap", "medium", "Medium outdoor kitchen base cost",  30000, 55000, "$", "Quick"),
  range("outdoorKitchen", "baseMap", "large",  "Large outdoor kitchen base cost",   60000, 90000, "$", "Quick"),

  range("outdoorKitchen", "applianceMult", "basic",        "Basic appliance quality multiplier",        1.0,  1.00, "multiplier", "Quick"),
  range("outdoorKitchen", "applianceMult", "mid",          "Mid appliance quality multiplier",          1.2,  1.25, "multiplier", "Quick"),
  range("outdoorKitchen", "applianceMult", "professional", "Professional appliance quality multiplier", 1.5,  1.60, "multiplier", "Quick"),

  range("outdoorKitchen", "coverAddQuick", "", "Covered structure adder (Quick mode)", 8000, 18000, "$", "Quick"),

  range("outdoorKitchen", "baseCostPerSqFt", "", "Base construction cost per sqft (Detailed)", 600, 1000, "$/sqft", "Detailed"),

  range("outdoorKitchen", "ctPsf", "concrete",  "Concrete countertop per sqft",   80, 140, "$/sqft", "Detailed"),
  range("outdoorKitchen", "ctPsf", "granite",   "Granite countertop per sqft",    60, 100, "$/sqft", "Detailed"),
  range("outdoorKitchen", "ctPsf", "porcelain", "Porcelain countertop per sqft",  50,  90, "$/sqft", "Detailed"),
  range("outdoorKitchen", "ctPsf", "stainless", "Stainless countertop per sqft", 100, 180, "$/sqft", "Detailed"),

  scalar("outdoorKitchen", "applianceCostDetailed", "basic",        "Per appliance cost — basic",         1000, "$", "Detailed"),
  scalar("outdoorKitchen", "applianceCostDetailed", "mid",          "Per appliance cost — mid",           3000, "$", "Detailed"),
  scalar("outdoorKitchen", "applianceCostDetailed", "professional", "Per appliance cost — professional",  7000, "$", "Detailed"),
  scalar("outdoorKitchen", "applianceMult2",        "",             "High-end multiplier for appliances",  1.3, "multiplier","Detailed"),

  scalar("outdoorKitchen", "coverTypeAdd", "none",       "No cover adder",               0, "$", "Detailed"),
  scalar("outdoorKitchen", "coverTypeAdd", "pergola",    "Pergola cover adder",       8000, "$", "Detailed"),
  scalar("outdoorKitchen", "coverTypeAdd", "solid-roof", "Solid roof cover adder",   18000, "$", "Detailed"),

  scalar("outdoorKitchen", "sinkAdd",   "", "Sink installation adder",        1500, "$", "Both"),
  scalar("outdoorKitchen", "fridgeAdd", "", "Refrigeration unit adder",       2000, "$", "Both"),
  scalar("outdoorKitchen", "min",       "", "Floor",   15000, "$", "Both"),
  scalar("outdoorKitchen", "max",       "", "Ceiling", 120000,"$", "Both"),

  // ── Pool ───────────────────────────────────────────────────────────────────
  range("pool", "sizeCost", "plunge",   "Plunge pool base cost",    40000,  60000, "$", "Quick"),
  range("pool", "sizeCost", "standard", "Standard pool base cost",  65000, 100000, "$", "Quick"),
  range("pool", "sizeCost", "large",    "Large pool base cost",    100000, 160000, "$", "Quick"),

  range("pool", "typeMult", "concrete",   "Concrete pool multiplier",   1.2,  1.30, "multiplier", "Quick"),
  range("pool", "typeMult", "fiberglass", "Fiberglass pool multiplier", 1.0,  1.00, "multiplier", "Quick"),
  range("pool", "typeMult", "vinyl",      "Vinyl pool multiplier",      0.85, 0.90, "multiplier", "Quick"),

  range("pool", "spaAddQuick",  "", "Spa addition adder (Quick mode)",     15000, 25000, "$", "Quick"),
  range("pool", "deckAddQuick", "", "Decking addition adder (Quick mode)",  8000, 18000, "$", "Quick"),

  range("pool", "baseCostPerCuFt", "concrete",   "Concrete pool cost per cubic foot",   300, 500, "$/cu ft", "Detailed"),
  range("pool", "baseCostPerCuFt", "fiberglass", "Fiberglass pool cost per cubic foot", 200, 350, "$/cu ft", "Detailed"),
  range("pool", "baseCostPerCuFt", "vinyl",      "Vinyl pool cost per cubic foot",      150, 280, "$/cu ft", "Detailed"),

  range("pool", "deckPsf", "concrete",   "Concrete decking per sqft",    8,  15, "$/sqft", "Detailed"),
  range("pool", "deckPsf", "pavers",     "Paver decking per sqft",      18,  35, "$/sqft", "Detailed"),
  range("pool", "deckPsf", "travertine", "Travertine decking per sqft", 25,  50, "$/sqft", "Detailed"),

  scalar("pool", "spaCostPerSqFt",  "", "Spa cost per sqft (Detailed)",       400, "$/sqft",    "Detailed"),
  scalar("pool", "waterFeatureCost","", "Per water feature cost",            3500, "$",         "Detailed"),
  scalar("pool", "spaMult",         "", "High-end multiplier for spa",        1.2, "multiplier","Detailed"),
  scalar("pool", "waterMult",       "", "High-end multiplier for water features", 1.2,"multiplier","Detailed"),
  scalar("pool", "min",             "", "Floor",   40000, "$", "Both"),
  scalar("pool", "max",             "", "Ceiling", 200000,"$", "Both"),

  // ── Patio / Pergola ────────────────────────────────────────────────────────
  scalar("patioPergola", "sqftMap", "under200",   "Assumed patio sqft for 'under 200'",  150, "sqft", "Quick"),
  scalar("patioPergola", "sqftMap", "200to400",   "Assumed patio sqft for '200–400'",    300, "sqft", "Quick"),
  scalar("patioPergola", "sqftMap", "400to700",   "Assumed patio sqft for '400–700'",    550, "sqft", "Quick"),
  scalar("patioPergola", "sqftMap", "over700",    "Assumed patio sqft for 'over 700'",   800, "sqft", "Quick"),

  range("patioPergola", "surfPsf", "concrete",   "Concrete surface per sqft",    8,  15, "$/sqft", "Both"),
  range("patioPergola", "surfPsf", "pavers",     "Paver surface per sqft",      18,  35, "$/sqft", "Both"),
  range("patioPergola", "surfPsf", "travertine", "Travertine surface per sqft", 25,  50, "$/sqft", "Both"),
  range("patioPergola", "surfPsf", "wood-deck",  "Wood deck surface per sqft",  15,  30, "$/sqft", "Both"),

  range("patioPergola", "coverAddQuick",    "", "Covered patio adder (Quick mode)",  5000, 10000, "$", "Quick"),
  range("patioPergola", "pergolaAddQuick",  "", "Pergola structure adder (Quick mode)", 8000, 20000, "$", "Quick"),
  range("patioPergola", "lightAddQuick",    "", "Outdoor lighting adder (Quick mode)",  1500, 3500, "$", "Quick"),

  range("patioPergola", "pergolaPsf", "wood",     "Wood pergola per sqft",      40,  80, "$/sqft", "Detailed"),
  range("patioPergola", "pergolaPsf", "aluminum", "Aluminum pergola per sqft",  50, 100, "$/sqft", "Detailed"),
  range("patioPergola", "pergolaPsf", "steel",    "Steel pergola per sqft",     60, 120, "$/sqft", "Detailed"),

  scalar("patioPergola", "lightFixtureCost", "", "Per outdoor light fixture cost",  400, "$/fixture",  "Detailed"),
  scalar("patioPergola", "electricalAdd",    "", "Electrical run adder",           2500, "$",          "Detailed"),
  scalar("patioPergola", "lightMult",        "", "High-end multiplier for lighting", 1.3, "multiplier","Detailed"),
  scalar("patioPergola", "min",              "", "Floor",   5000, "$", "Both"),
  scalar("patioPergola", "max",              "", "Ceiling", 60000,"$", "Both"),

  // ── Exterior Cladding ──────────────────────────────────────────────────────
  scalar("exteriorCladding", "wallAreaMultiplier", "", "Multiplier: home sqft → estimated wall area", 1.15, "multiplier","Quick"),

  range("exteriorCladding", "matPsf", "stucco", "Stucco per sqft",   10, 18, "$/sqft", "Both"),
  range("exteriorCladding", "matPsf", "siding", "Siding per sqft",    6, 14, "$/sqft", "Both"),
  range("exteriorCladding", "matPsf", "stone",  "Stone per sqft",    25, 50, "$/sqft", "Both"),
  range("exteriorCladding", "matPsf", "brick",  "Brick per sqft",    20, 40, "$/sqft", "Both"),

  range("exteriorCladding", "trimAddQuick", "", "Trim package adder (Quick mode)", 2000, 5000, "$", "Quick"),
  scalar("exteriorCladding", "trimLinFtCost", "", "Trim cost per linear foot (Detailed)",  18, "$/lin ft",  "Detailed"),
  scalar("exteriorCladding", "cutoutAdd",     "", "Per window/door cutout labor cost",     200, "$",        "Detailed"),
  scalar("exteriorCladding", "trimMult",      "", "High-end multiplier for trim",          1.2, "multiplier","Detailed"),
  scalar("exteriorCladding", "min",           "", "Floor",   8000, "$", "Both"),
  scalar("exteriorCladding", "max",           "", "Ceiling", 90000,"$", "Both"),
];

// ── Input Fields data ─────────────────────────────────────────────────────────
// Columns: Project Type | Mode | Field Name | Question Label | Input Type | Options / Range | Drives Pricing Config | Notes

function input(type, mode, field, label, inputType, options, pricingConfig, notes = "") {
  return {
    "Project Type":       type,
    Mode:                 mode,
    "Field Name":         field,
    "Question / Label":   label,
    "Input Type":         inputType,
    "Options / Range":    options,
    "Drives Pricing Config": pricingConfig,
    Notes:                notes,
  };
}

const inputRows = [

  // ── Kitchen ── Quick ──────────────────────────────────────────────────────
  input("kitchen","Quick","sqftRange",         "Kitchen size",                              "Dropdown",       "under100 | 100to150 | 150to200 | over200",    "kitchen.sqftMap → used as sqft in cabinetPsf × sqft"),
  input("kitchen","Quick","cabinetStyle",       "Cabinet style",                             "Dropdown",       "stock | semi-custom | custom",                 "kitchen.cabinetPsf[style] × sqft"),
  input("kitchen","Quick","countertopMaterial", "Countertop material",                       "Dropdown",       "laminate | quartz | granite | marble",          "kitchen.countertopAddQuick[material] (flat adder)"),
  input("kitchen","Quick","applianceLevel",     "Appliance package",                         "Dropdown",       "basic | mid | professional",                   "kitchen.applianceAdd[level] (flat adder)"),
  input("kitchen","Quick","layoutChange",       "Moving walls or relocating plumbing?",      "Toggle (Yes/No)","Yes / No",                                     "kitchen.layoutChangeAdd (+$8,000 if Yes)"),
  input("kitchen","Quick","islandAddition",     "Adding a kitchen island?",                  "Toggle (Yes/No)","Yes / No",                                     "kitchen.islandAdd (+$4,000 if Yes)"),

  // ── Kitchen ── Detailed ───────────────────────────────────────────────────
  input("kitchen","Detailed","lowerCabinetLinFt",  "Lower cabinet linear feet",             "Number",         "1 – 100 lin ft",                               "kitchen.cabinetPricePerLf[style] × (lower + upper)"),
  input("kitchen","Detailed","upperCabinetLinFt",  "Upper cabinet linear feet",             "Number",         "0 – 100 lin ft",                               "kitchen.cabinetPricePerLf[style] × (lower + upper)"),
  input("kitchen","Detailed","cabinetStyle",        "Cabinet style",                        "Dropdown",       "stock | semi-custom | custom",                 "kitchen.cabinetPricePerLf[style]"),
  input("kitchen","Detailed","countertopSqFt",      "Countertop square footage",            "Number",         "1 – 500 sqft",                                 "kitchen.countertopPsf[material] × sqft"),
  input("kitchen","Detailed","countertopMaterial",  "Countertop material",                  "Dropdown",       "laminate | quartz | granite | marble",          "kitchen.countertopPsf[material]"),
  input("kitchen","Detailed","applianceLevel",      "Appliance package",                    "Dropdown",       "basic | mid | professional",                   "kitchen.applianceAdd[level] × appliancesToReplace"),
  input("kitchen","Detailed","appliancesToReplace", "Number of appliances to replace",      "Stepper",        "0 – 10",                                       "kitchen.applianceAdd × this count"),
  input("kitchen","Detailed","sinkCount",           "Number of sinks",                      "Stepper",        "1 – 3",                                        "kitchen.sinkCost × count"),
  input("kitchen","Detailed","layoutChange",        "Moving walls or relocating plumbing?", "Toggle (Yes/No)","Yes / No",                                     "kitchen.layoutChangeAdd (+$8,000 if Yes)"),
  input("kitchen","Detailed","islandAddition",      "Adding a kitchen island?",             "Toggle (Yes/No)","Yes / No",                                     "kitchen.islandAdd (+$4,000 if Yes)"),
  input("kitchen","Detailed","ceilingHeight",       "Ceiling height (ft)",                  "Number",         "7 – 20 ft",                                    "Informational only — not used in pricing"),

  // ── Bathroom ── Quick ─────────────────────────────────────────────────────
  input("bathroom","Quick","bathroomSize",       "Which bathroom?",                          "Dropdown",       "half | standard | master",                     "bathroom.sizeBase[size] (base cost before multipliers)"),
  input("bathroom","Quick","tileLevel",          "Tile finish level",                        "Dropdown",       "basic | mid | luxury",                         "bathroom.tileMult[level] × sizeBase"),
  input("bathroom","Quick","fixtureLevel",       "Fixture level",                            "Dropdown",       "builder | mid | designer",                     "bathroom.fixtureAdd[level] (flat adder)"),
  input("bathroom","Quick","showerType",         "Shower / tub type",                        "Dropdown",       "tub-only | shower-only | combo | walk-in-custom","bathroom.showerAddQuick[type] (flat adder)"),
  input("bathroom","Quick","plumbingRelocation", "Any plumbing relocation?",                 "Toggle (Yes/No)","Yes / No",                                     "bathroom.plumbingAdd (+$3,500 low if Yes)"),

  // ── Bathroom ── Detailed ──────────────────────────────────────────────────
  input("bathroom","Detailed","floorSqFt",          "Floor square footage",                 "Number",         "1 – 500 sqft",                                 "bathroom.tilePsf[level] × (floor + wall sqft)"),
  input("bathroom","Detailed","wallTileSqFt",        "Wall tile square footage",             "Number",         "0 – 1000 sqft",                                "bathroom.tilePsf[level] × (floor + wall sqft)"),
  input("bathroom","Detailed","tileLevel",           "Tile finish level",                    "Dropdown",       "basic | mid | luxury",                         "bathroom.tilePsf[level]"),
  input("bathroom","Detailed","fixtureLevel",        "Fixture level",                        "Dropdown",       "builder | mid | designer",                     "bathroom.fixtureAdd[level]"),
  input("bathroom","Detailed","toilets",             "Toilets",                              "Stepper",        "0 – 3",                                        "bathroom.fixtureCosts.toilets × count"),
  input("bathroom","Detailed","sinks",               "Sinks",                                "Stepper",        "0 – 4",                                        "bathroom.fixtureCosts.sinks × count"),
  input("bathroom","Detailed","showers",             "Showers",                              "Stepper",        "0 – 3",                                        "bathroom.fixtureCosts.showers × count"),
  input("bathroom","Detailed","tubs",                "Tubs",                                 "Stepper",        "0 – 2",                                        "bathroom.fixtureCosts.tubs × count"),
  input("bathroom","Detailed","plumbingRelocation",  "Any plumbing relocation?",             "Toggle (Yes/No)","Yes / No",                                     "bathroom.plumbingAdd"),
  input("bathroom","Detailed","ceilingHeight",       "Ceiling height (ft)",                  "Number",         "7 – 20 ft",                                    "Informational only — not used in pricing"),

  // ── Full Home ── Quick ────────────────────────────────────────────────────
  input("fullHome","Quick","homeSqFt",          "Home square footage",                       "Number",         "100 – 20,000 sqft",                            "fullHome.basePsf[scope] × sqft"),
  input("fullHome","Quick","bedrooms",          "Bedrooms",                                  "Stepper",        "1 – 10",                                       "Informational only — not used in pricing"),
  input("fullHome","Quick","bathrooms",         "Bathrooms",                                 "Stepper",        "1 – 10",                                       "fullHome.bathPremiumPerBath × count"),
  input("fullHome","Quick","scopeLevel",        "Remodel scope",                             "Dropdown",       "cosmetic | mid | gut",                         "fullHome.basePsf[scope] (cost per sqft)"),
  input("fullHome","Quick","includesHVAC",      "Replace HVAC system?",                      "Toggle (Yes/No)","Yes / No",                                     "fullHome.hvacAdd (+$12,000 if Yes)"),
  input("fullHome","Quick","includesElectrical","Electrical panel or rewire?",               "Toggle (Yes/No)","Yes / No",                                     "fullHome.electricalAdd (+$8,000 if Yes)"),
  input("fullHome","Quick","includesPlumbing",  "Plumbing updates?",                         "Toggle (Yes/No)","Yes / No",                                     "fullHome.plumbingAdd (+$10,000 if Yes)"),

  // ── Full Home ── Detailed ─────────────────────────────────────────────────
  input("fullHome","Detailed","sqFtPerFloor",       "Square footage per floor",              "Number",         "100 – 10,000 sqft",                            "fullHome.basePsf[scope] × (sqFtPerFloor × floors)"),
  input("fullHome","Detailed","floors",             "Number of floors",                      "Stepper",        "1 – 5",                                        "Multiplied by sqFtPerFloor to get total sqft"),
  input("fullHome","Detailed","rooms",              "Number of rooms",                       "Stepper",        "1 – 30",                                       "Informational only — not used in pricing"),
  input("fullHome","Detailed","ceilingHeight",      "Ceiling height (ft)",                   "Number",         "7 – 20 ft",                                    "Informational only — not used in pricing"),
  input("fullHome","Detailed","bathrooms",          "Bathrooms",                             "Stepper",        "1 – 10",                                       "fullHome.bathPremiumPerBath × count"),
  input("fullHome","Detailed","scopeLevel",         "Remodel scope",                         "Dropdown",       "cosmetic | mid | gut",                         "fullHome.basePsf[scope]"),
  input("fullHome","Detailed","includesHVAC",       "Replace HVAC system?",                  "Toggle (Yes/No)","Yes / No",                                     "fullHome.hvacAdd"),
  input("fullHome","Detailed","includesElectrical", "Electrical panel or rewire?",           "Toggle (Yes/No)","Yes / No",                                     "fullHome.electricalAdd"),
  input("fullHome","Detailed","includesPlumbing",   "Plumbing updates?",                     "Toggle (Yes/No)","Yes / No",                                     "fullHome.plumbingAdd"),

  // ── Addition ── Quick ─────────────────────────────────────────────────────
  input("addition","Quick","additionType",  "What are you adding?",                          "Dropdown",       "bedroom | bathroom | garage | sunroom | adu | second-story", "addition.basePsf[type] (cost per sqft)"),
  input("addition","Quick","sqftRange",     "Estimated square footage",                      "Dropdown",       "200 | 400 | 600 | 800plus",                    "addition.sqftMap → assumed sqft used in basePsf × sqft"),
  input("addition","Quick","finishLevel",   "Finish level",                                  "Dropdown",       "standard | upgraded | premium",                "addition.finishMult[level] (multiplier on basePsf × sqft)"),
  input("addition","Quick","foundationType","Foundation type",                               "Dropdown",       "slab | crawl | full-basement",                 "addition.foundationAdd[type] (flat adder)"),

  // ── Addition ── Detailed ──────────────────────────────────────────────────
  input("addition","Detailed","additionType",   "What are you adding?",                      "Dropdown",       "bedroom | bathroom | garage | sunroom | adu | second-story", "addition.basePsf[type]"),
  input("addition","Detailed","sqFt",           "Exact square footage",                      "Number",         "1 – 5,000 sqft",                               "addition.basePsf[type] × sqft"),
  input("addition","Detailed","ceilingHeight",  "Ceiling height (ft)",                       "Number",         "7 – 20 ft",                                    "Informational only — not used in pricing"),
  input("addition","Detailed","finishLevel",    "Finish level",                              "Dropdown",       "standard | upgraded | premium",                "addition.finishMult[level]"),
  input("addition","Detailed","foundationType", "Foundation type",                           "Dropdown",       "slab | crawl | full-basement",                 "addition.foundationAdd[type]"),
  input("addition","Detailed","windowCount",    "Number of windows",                         "Stepper",        "0 – 20",                                       "addition.windowCost × count"),
  input("addition","Detailed","doorCount",      "Number of doors",                           "Stepper",        "0 – 10",                                       "addition.doorCost × count"),

  // ── Flooring ── Quick ─────────────────────────────────────────────────────
  input("flooring","Quick","totalSqFt",         "Total square footage to floor",             "Number",         "1 – 20,000 sqft",                              "flooring.matPsf[material] × sqft"),
  input("flooring","Quick","material",          "Flooring material",                         "Dropdown",       "carpet | lvp | engineered | hardwood | tile",   "flooring.matPsf[material]"),
  input("flooring","Quick","includesRemoval",   "Remove existing flooring?",                 "Toggle (Yes/No)","Yes / No",                                     "flooring.removalPsf × sqft (if Yes)"),
  input("flooring","Quick","subfloorCondition", "Subfloor condition",                        "Dropdown",       "good | minor | major",                         "flooring.subfloorAdd[condition] (flat adder)"),
  input("flooring","Quick","stairsRange",       "Stairs to floor",                           "Dropdown",       "none | few | many",                            "flooring.stairMap → assumed stair count → flooring.stairCost × count"),

  // ── Flooring ── Detailed ──────────────────────────────────────────────────
  input("flooring","Detailed","rooms",            "Rooms — name + sqft per room",            "Multi-row entry","Room name (text) + sqft (number) for each room","Sum of all room sqft drives flooring.matPsf × total sqft"),
  input("flooring","Detailed","material",         "Flooring material",                       "Dropdown",       "carpet | lvp | engineered | hardwood | tile",   "flooring.matPsf[material]"),
  input("flooring","Detailed","includesRemoval",  "Remove existing flooring?",               "Toggle (Yes/No)","Yes / No",                                     "flooring.removalPsf × total sqft"),
  input("flooring","Detailed","subfloorCondition","Subfloor condition",                      "Dropdown",       "good | minor | major",                         "flooring.subfloorAdd[condition]"),
  input("flooring","Detailed","stairCount",       "Number of stairs to floor",               "Number",         "0 – 50",                                       "flooring.stairCost × count"),

  // ── Windows & Doors ── Quick ──────────────────────────────────────────────
  input("windowsDoors","Quick","windowCount",       "Number of windows to replace",          "Stepper",        "0 – 40",                                       "windowsDoors.winCost[type] × count"),
  input("windowsDoors","Quick","windowType",        "Window type",                           "Dropdown",       "standard | impact | triple-pane",               "windowsDoors.winCost[type]"),
  input("windowsDoors","Quick","exteriorDoorCount", "Exterior doors",                        "Stepper",        "0 – 10",                                       "windowsDoors.extDoorCost × count"),
  input("windowsDoors","Quick","interiorDoorCount", "Interior doors",                        "Stepper",        "0 – 30",                                       "windowsDoors.intDoorCost[style] × count"),
  input("windowsDoors","Quick","doorStyle",         "Interior door style",                   "Dropdown",       "hollow-core | solid-core | custom",             "windowsDoors.intDoorCost[style]"),
  input("windowsDoors","Quick","hasSlidingDoors",   "Any sliding glass or pocket doors?",    "Toggle (Yes/No)","Yes / No",                                     "windowsDoors.slidingAddQuick (range adder if Yes)"),

  // ── Windows & Doors ── Detailed ───────────────────────────────────────────
  input("windowsDoors","Detailed","windows",          "Windows — width × height each (in)", "Multi-row entry","Width (inches) + Height (inches) per window",   "Count of window rows × windowsDoors.winCost[type]","Dimensions informational — count drives pricing"),
  input("windowsDoors","Detailed","windowType",       "Window type",                         "Dropdown",       "standard | impact | triple-pane",               "windowsDoors.winCost[type]"),
  input("windowsDoors","Detailed","exteriorDoorCount","Exterior doors",                      "Stepper",        "0 – 10",                                       "windowsDoors.extDoorCost × count"),
  input("windowsDoors","Detailed","interiorDoorCount","Interior doors",                      "Stepper",        "0 – 30",                                       "windowsDoors.intDoorCost[style] × count"),
  input("windowsDoors","Detailed","doorStyle",        "Interior door style",                 "Dropdown",       "hollow-core | solid-core | custom",             "windowsDoors.intDoorCost[style]"),
  input("windowsDoors","Detailed","baseboardLinFt",   "Linear feet of baseboard",            "Number",         "0 – 2,000 lin ft",                             "windowsDoors.baseboardPsf × linft"),
  input("windowsDoors","Detailed","slidingDoorCount", "Sliding / pocket doors",              "Stepper",        "0 – 10",                                       "windowsDoors.slidingDoorCostDetailed × count"),

  // ── Lighting ── Quick ─────────────────────────────────────────────────────
  input("lighting","Quick","homeSqFt",          "Home square footage",                       "Number",         "100 – 20,000 sqft",                            "Used only for whole-home scope: lighting.wholeHomeBase + sqft × lighting.wholeHomePsfLow/High"),
  input("lighting","Quick","scope",             "Lighting scope",                            "Dropdown",       "single-room | partial | whole-home",            "lighting.scopeBaseFixed[scope] (or wholeHome formula if whole-home)"),
  input("lighting","Quick","fixtureLevel",      "Fixture level",                             "Dropdown",       "standard | upgraded | designer",                "lighting.fixMult[level] multiplied onto scope base"),
  input("lighting","Quick","includesRecessed",  "Add recessed lighting package?",            "Toggle (Yes/No)","Yes / No",                                     "lighting.recessedAdd (range adder if Yes)"),
  input("lighting","Quick","includesOutdoor",   "Outdoor lighting package?",                 "Toggle (Yes/No)","Yes / No",                                     "lighting.outdoorAdd (range adder if Yes)"),
  input("lighting","Quick","panelUpgrade",      "Electrical panel upgrade needed?",          "Toggle (Yes/No)","Yes / No",                                     "lighting.panelAdd (range adder if Yes)"),

  // ── Lighting ── Detailed ──────────────────────────────────────────────────
  input("lighting","Detailed","rooms",               "Rooms — name, fixture count, fixture type each","Multi-row entry","Room name + fixture count (stepper 0–30) + fixture type: recessed|standard|pendant|chandelier","lighting.fixCostPer[fixtureLevel] × total fixtures across all rooms + lighting.laborPerRoom × room count"),
  input("lighting","Detailed","fixtureLevel",        "Fixture level",                        "Dropdown",       "standard | upgraded | designer",                "lighting.fixCostPer[level]"),
  input("lighting","Detailed","outdoorFixtureCount", "Outdoor fixtures",                     "Stepper",        "0 – 30",                                       "lighting.fixCostPer[level] × count (added to total fixtures)"),
  input("lighting","Detailed","panelUpgrade",        "Electrical panel upgrade?",            "Toggle (Yes/No)","Yes / No",                                     "lighting.panelAdd"),

  // ── Low Voltage ── Quick ──────────────────────────────────────────────────
  input("lowVoltage","Quick","homeSqFt",        "Home square footage",                       "Number",         "100 – 20,000 sqft",                            "Informational only — not used in pricing"),
  input("lowVoltage","Quick","services",        "Which services? (select all that apply)",   "Multi-checkbox", "networking | av | security | smart-home",       "Each checked service adds its scope range to the total"),
  input("lowVoltage","Quick","networkingScope", "Networking scope  (if networking checked)", "Dropdown",       "basic | structured | whole-home-wifi",          "lowVoltage.networkingScope[scope]"),
  input("lowVoltage","Quick","avScope",         "AV scope  (if AV checked)",                 "Dropdown",       "single-room | multi-room | whole-home",         "lowVoltage.avScope[scope]"),
  input("lowVoltage","Quick","securityScope",   "Security scope  (if security checked)",     "Dropdown",       "basic | cameras | full-system",                 "lowVoltage.securityScope[scope]"),
  input("lowVoltage","Quick","smartHomeLevel",  "Smart home level  (if smart-home checked)", "Dropdown",       "basic | mid | full-automation",                 "lowVoltage.smartHomeLevel[level]"),

  // ── Low Voltage ── Detailed ───────────────────────────────────────────────
  input("lowVoltage","Detailed","roomCount",      "Number of rooms",                         "Stepper",        "1 – 30",                                       "Informational only — not used in pricing"),
  input("lowVoltage","Detailed","services",       "Which services? (select all that apply)",  "Multi-checkbox","networking | av | security | smart-home",       "Each checked service adds its scope range"),
  input("lowVoltage","Detailed","networkingScope","Networking scope  (if networking checked)","Dropdown",      "basic | structured | whole-home-wifi",          "lowVoltage.networkingScope[scope]"),
  input("lowVoltage","Detailed","cableDropCount", "Structured cabling drops  (if networking)","Number",        "0 – 100 drops",                                "lowVoltage.cableDropCost × count"),
  input("lowVoltage","Detailed","avScope",        "AV scope  (if AV checked)",               "Dropdown",       "single-room | multi-room | whole-home",         "lowVoltage.avScope[scope]"),
  input("lowVoltage","Detailed","securityScope",  "Security scope  (if security checked)",   "Dropdown",       "basic | cameras | full-system",                 "lowVoltage.securityScope[scope]"),
  input("lowVoltage","Detailed","smartHomeLevel", "Smart home level  (if smart-home checked)","Dropdown",      "basic | mid | full-automation",                 "lowVoltage.smartHomeLevel[level]"),

  // ── Roofing ── Quick ──────────────────────────────────────────────────────
  input("roofing","Quick","homeSqFt",       "Home square footage (estimates roof area)",     "Number",         "100 – 20,000 sqft",                            "homeSqFt × roofing.roofAreaMultiplier (1.3) = estimated roofSqFt"),
  input("roofing","Quick","pitch",          "Roof pitch",                                    "Dropdown",       "low | medium | steep",                         "roofing.pitchMult[pitch] (multiplied onto matPsf × roofSqFt)"),
  input("roofing","Quick","material",       "Roofing material",                              "Dropdown",       "asphalt | metal | tile | flat-membrane",        "roofing.matPsf[material] × roofSqFt"),
  input("roofing","Quick","includesGutters","Include gutters?",                              "Toggle (Yes/No)","Yes / No",                                     "roofing.gutterAddQuick (flat $2,500 adder if Yes)"),
  input("roofing","Quick","skylightCount",  "Number of skylights",                           "Stepper",        "0 – 10",                                       "roofing.skylightCost × count"),

  // ── Roofing ── Detailed ───────────────────────────────────────────────────
  input("roofing","Detailed","roofSqFt",      "Actual roof square footage",                  "Number",         "100 – 10,000 sqft",                            "roofing.matPsf[material] × roofSqFt"),
  input("roofing","Detailed","pitch",         "Roof pitch",                                  "Dropdown",       "low | medium | steep",                         "roofing.pitchMult[pitch]"),
  input("roofing","Detailed","material",      "Roofing material",                            "Dropdown",       "asphalt | metal | tile | flat-membrane",        "roofing.matPsf[material]"),
  input("roofing","Detailed","tearOffLayers", "Layers of existing roof to tear off",         "Stepper",        "1 – 3",                                        "roofing.tearOffPsf × (layers - 1) × roofSqFt"),
  input("roofing","Detailed","skylightCount", "Number of skylights",                         "Stepper",        "0 – 10",                                       "roofing.skylightCost × count"),
  input("roofing","Detailed","gutterLinFt",   "Gutter linear footage",                       "Number",         "0 – 1,000 lin ft",                             "roofing.gutterLinFtCost × linft"),

  // ── Outdoor Kitchen ── Quick ──────────────────────────────────────────────
  input("outdoorKitchen","Quick","size",              "Outdoor kitchen size",                "Dropdown",       "small | medium | large",                       "outdoorKitchen.baseMap[size] (base range)"),
  input("outdoorKitchen","Quick","applianceLevel",    "Appliance level",                     "Dropdown",       "basic | mid | professional",                   "outdoorKitchen.applianceMult[level] (multiplier on base)"),
  input("outdoorKitchen","Quick","countertopMaterial","Countertop material",                 "Dropdown",       "concrete | granite | porcelain | stainless",    "Informational only in Quick mode — not used in pricing"),
  input("outdoorKitchen","Quick","isCovered",         "Covered structure?",                  "Toggle (Yes/No)","Yes / No",                                     "outdoorKitchen.coverAddQuick (range adder if Yes)"),

  // ── Outdoor Kitchen ── Detailed ───────────────────────────────────────────
  input("outdoorKitchen","Detailed","sqFt",              "Total square footage",             "Number",         "10 – 2,000 sqft",                              "outdoorKitchen.baseCostPerSqFt × sqft"),
  input("outdoorKitchen","Detailed","coverType",         "Cover type",                       "Dropdown",       "none | pergola | solid-roof",                  "outdoorKitchen.coverTypeAdd[type]"),
  input("outdoorKitchen","Detailed","applianceCount",    "Number of appliances",             "Stepper",        "0 – 10",                                       "outdoorKitchen.applianceCostDetailed[level] × count"),
  input("outdoorKitchen","Detailed","applianceLevel",    "Appliance level",                  "Dropdown",       "basic | mid | professional",                   "outdoorKitchen.applianceCostDetailed[level]"),
  input("outdoorKitchen","Detailed","countertopSqFt",    "Countertop square footage",        "Number",         "0 – 500 sqft",                                 "outdoorKitchen.ctPsf[material] × sqft"),
  input("outdoorKitchen","Detailed","countertopMaterial","Countertop material",              "Dropdown",       "concrete | granite | porcelain | stainless",    "outdoorKitchen.ctPsf[material]"),
  input("outdoorKitchen","Detailed","hasSink",           "Outdoor sink?",                    "Toggle (Yes/No)","Yes / No",                                     "outdoorKitchen.sinkAdd (flat adder if Yes)"),
  input("outdoorKitchen","Detailed","hasRefrigeration",  "Outdoor refrigeration?",           "Toggle (Yes/No)","Yes / No",                                     "outdoorKitchen.fridgeAdd (flat adder if Yes)"),

  // ── Pool ── Quick ─────────────────────────────────────────────────────────
  input("pool","Quick","poolSize",       "Pool size",                                        "Dropdown",       "plunge | standard | large",                    "pool.sizeCost[size] (base range)"),
  input("pool","Quick","poolType",       "Construction type",                                "Dropdown",       "concrete | fiberglass | vinyl",                 "pool.typeMult[type] (multiplier on sizeCost)"),
  input("pool","Quick","includesSpa",    "Include spa / hot tub?",                           "Toggle (Yes/No)","Yes / No",                                     "pool.spaAddQuick (range adder if Yes)"),
  input("pool","Quick","includesDecking","Include pool decking?",                            "Toggle (Yes/No)","Yes / No",                                     "pool.deckAddQuick (range adder if Yes)"),

  // ── Pool ── Detailed ──────────────────────────────────────────────────────
  input("pool","Detailed","lengthFt",          "Pool length (ft)",                           "Number",         "1 – 200 ft",                                   "length × width × depth = volume (cubic ft) drives pool.baseCostPerCuFt"),
  input("pool","Detailed","widthFt",           "Pool width (ft)",                            "Number",         "1 – 100 ft",                                   "See lengthFt"),
  input("pool","Detailed","depthFt",           "Pool depth (ft)",                            "Number",         "3 – 12 ft",                                    "See lengthFt"),
  input("pool","Detailed","poolType",          "Construction type",                          "Dropdown",       "concrete | fiberglass | vinyl",                 "pool.baseCostPerCuFt[type] × volume"),
  input("pool","Detailed","spaSqFt",           "Spa square footage (0 if no spa)",           "Number",         "0 – 200 sqft",                                 "pool.spaCostPerSqFt × spaSqFt"),
  input("pool","Detailed","deckingSqFt",       "Decking square footage",                     "Number",         "0 – 5,000 sqft",                               "pool.deckPsf[material] × deckingSqFt"),
  input("pool","Detailed","deckingMaterial",   "Decking material",                           "Dropdown",       "concrete | pavers | travertine",                "pool.deckPsf[material]"),
  input("pool","Detailed","waterFeatureCount", "Water features (fountains, jets, etc.)",     "Stepper",        "0 – 5",                                        "pool.waterFeatureCost × count"),

  // ── Patio / Pergola ── Quick ──────────────────────────────────────────────
  input("patioPergola","Quick","sqftRange",       "Patio size",                              "Dropdown",       "under200 | 200to400 | 400to700 | over700",      "patioPergola.sqftMap → assumed sqft drives surfPsf × sqft"),
  input("patioPergola","Quick","surfaceMaterial", "Surface material",                        "Dropdown",       "concrete | pavers | travertine | wood-deck",    "patioPergola.surfPsf[material] × sqft"),
  input("patioPergola","Quick","isCovered",       "Covered / shade structure?",              "Toggle (Yes/No)","Yes / No",                                     "patioPergola.coverAddQuick (range adder if Yes)"),
  input("patioPergola","Quick","includesPergola", "Include a pergola?",                      "Toggle (Yes/No)","Yes / No",                                     "patioPergola.pergolaAddQuick (range adder if Yes)"),
  input("patioPergola","Quick","includesLighting","Include outdoor lighting?",               "Toggle (Yes/No)","Yes / No",                                     "patioPergola.lightAddQuick (range adder if Yes)"),

  // ── Patio / Pergola ── Detailed ───────────────────────────────────────────
  input("patioPergola","Detailed","patioSqFt",           "Patio square footage",             "Number",         "0 – 5,000 sqft",                               "patioPergola.surfPsf[material] × patioSqFt"),
  input("patioPergola","Detailed","surfaceMaterial",     "Surface material",                 "Dropdown",       "concrete | pavers | travertine | wood-deck",    "patioPergola.surfPsf[material]"),
  input("patioPergola","Detailed","pergolaSqFt",         "Pergola square footage (0 if none)","Number",        "0 – 2,000 sqft",                               "patioPergola.pergolaPsf[pergolaMaterial] × pergolaSqFt"),
  input("patioPergola","Detailed","pergolaMaterial",     "Pergola material (if pergola sqft > 0)","Dropdown",  "wood | aluminum | steel",                      "patioPergola.pergolaPsf[material]","Only shown when pergolaSqFt > 0"),
  input("patioPergola","Detailed","lightingFixtureCount","Outdoor lighting fixtures",        "Stepper",        "0 – 30",                                       "patioPergola.lightFixtureCost × count"),
  input("patioPergola","Detailed","includesElectrical",  "Electrical run needed?",           "Toggle (Yes/No)","Yes / No",                                     "patioPergola.electricalAdd (flat adder if Yes)"),

  // ── Exterior Cladding ── Quick ────────────────────────────────────────────
  input("exteriorCladding","Quick","homeSqFt",     "Home square footage (estimates wall area)","Number",       "100 – 20,000 sqft",                            "homeSqFt × exteriorCladding.wallAreaMultiplier (1.15) = estimated wallSqFt"),
  input("exteriorCladding","Quick","material",     "Cladding material",                      "Dropdown",       "stucco | siding | stone | brick",               "exteriorCladding.matPsf[material] × wallSqFt"),
  input("exteriorCladding","Quick","includesTrim", "Include trim & detail work?",             "Toggle (Yes/No)","Yes / No",                                     "exteriorCladding.trimAddQuick (range adder if Yes)"),

  // ── Exterior Cladding ── Detailed ─────────────────────────────────────────
  input("exteriorCladding","Detailed","wallSqFt",        "Total wall square footage",        "Number",         "100 – 20,000 sqft",                            "exteriorCladding.matPsf[material] × wallSqFt"),
  input("exteriorCladding","Detailed","material",        "Cladding material",                "Dropdown",       "stucco | siding | stone | brick",               "exteriorCladding.matPsf[material]"),
  input("exteriorCladding","Detailed","trimLinFt",       "Trim linear footage",              "Number",         "0 – 2,000 lin ft",                             "exteriorCladding.trimLinFtCost × linft"),
  input("exteriorCladding","Detailed","windowDoorCount", "Windows & doors to work around",   "Stepper",        "0 – 40",                                       "exteriorCladding.cutoutAdd × count"),
];

// ── Build workbook ───────────────────────────────────────────────────────────

const wb = XLSX.utils.book_new();

// ── Sheet 1: Input Fields ────────────────────────────────────────────────────
const inputWs = XLSX.utils.json_to_sheet(inputRows, {
  header: ["Project Type","Mode","Field Name","Question / Label","Input Type","Options / Range","Drives Pricing Config","Notes"],
});
inputWs["!cols"] = [
  { wch: 18 },  // Project Type
  { wch: 10 },  // Mode
  { wch: 22 },  // Field Name
  { wch: 40 },  // Question / Label
  { wch: 18 },  // Input Type
  { wch: 50 },  // Options / Range
  { wch: 58 },  // Drives Pricing Config
  { wch: 36 },  // Notes
];
XLSX.utils.book_append_sheet(wb, inputWs, "📋 Input Fields");

// Group rows by Project Type — one sheet per type
const byType = {};
for (const row of rows) {
  const t = row["Project Type"];
  if (!byType[t]) byType[t] = [];
  byType[t].push(row);
}

const sheetOrder = [
  "GLOBAL", "kitchen", "bathroom", "fullHome", "addition", "flooring",
  "windowsDoors", "lighting", "lowVoltage", "roofing",
  "outdoorKitchen", "pool", "patioPergola", "exteriorCladding",
];

const sheetNames = {
  GLOBAL: "🌐 Global",
  kitchen: "🍳 Kitchen",
  bathroom: "🚿 Bathroom",
  fullHome: "🏠 Full Home",
  addition: "🔨 Addition",
  flooring: "🪵 Flooring",
  windowsDoors: "🪟 Windows & Doors",
  lighting: "💡 Lighting",
  lowVoltage: "📡 Low Voltage",
  roofing: "🏗️ Roofing",
  outdoorKitchen: "🔥 Outdoor Kitchen",
  pool: "🏊 Pool",
  patioPergola: "☀️ Patio-Pergola",
  exteriorCladding: "🧱 Ext Cladding",
};

for (const type of sheetOrder) {
  const data = byType[type] ?? [];
  const ws = XLSX.utils.json_to_sheet(data, {
    header: ["Project Type", "Config Field", "Option / Key", "Description", "Value (Low)", "Value (High)", "Unit", "Mode"],
  });

  // Column widths
  ws["!cols"] = [
    { wch: 18 },  // Project Type
    { wch: 26 },  // Config Field
    { wch: 22 },  // Option / Key
    { wch: 52 },  // Description
    { wch: 14 },  // Value (Low)
    { wch: 14 },  // Value (High)
    { wch: 14 },  // Unit
    { wch: 10 },  // Mode
  ];

  XLSX.utils.book_append_sheet(wb, ws, sheetNames[type] ?? type);
}

// ── Write file ───────────────────────────────────────────────────────────────

const outPath = path.join(os.homedir(), "Desktop", "JMK_Pricing.xlsx");
XLSX.writeFile(wb, outPath);
console.log(`✅  Saved to: ${outPath}`);
