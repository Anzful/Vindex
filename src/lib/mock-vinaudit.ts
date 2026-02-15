import type { VinReportData } from "@/lib/types";

const MAKES = ["Toyota", "Honda", "Ford", "BMW", "Mercedes-Benz", "Chevrolet"];
const MODELS: Record<string, string[]> = {
  Toyota: ["Camry", "Corolla", "RAV4", "Highlander"],
  Honda: ["Civic", "Accord", "CR-V", "Pilot"],
  Ford: ["F-150", "Mustang", "Explorer", "Escape"],
  BMW: ["3 Series", "5 Series", "X3", "X5"],
  "Mercedes-Benz": ["C-Class", "E-Class", "GLC", "GLE"],
  Chevrolet: ["Silverado", "Equinox", "Malibu", "Tahoe"],
};

function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return () => {
    hash = (hash * 16807) % 2147483647;
    return (hash - 1) / 2147483646;
  };
}

export function mockVinAuditFetch(vin: string): VinReportData {
  const rand = seededRandom(vin);

  const make = MAKES[Math.floor(rand() * MAKES.length)];
  const modelList = MODELS[make];
  const model = modelList[Math.floor(rand() * modelList.length)];
  const year = 2010 + Math.floor(rand() * 15);
  const mileage = Math.floor(rand() * 150000) + 10000;
  const hasAccidents = rand() > 0.6;
  const hasRecalls = rand() > 0.5;

  const titleRecords = Array.from({ length: Math.floor(rand() * 3) + 1 }, () => ({
    date: `${2015 + Math.floor(rand() * 10)}-${String(Math.floor(rand() * 12) + 1).padStart(2, "0")}-${String(Math.floor(rand() * 28) + 1).padStart(2, "0")}`,
    state: ["CA", "TX", "FL", "NY", "IL"][Math.floor(rand() * 5)],
    odometer: Math.floor(rand() * mileage),
    title_type: ["Clean", "Clean", "Clean", "Rebuilt"][Math.floor(rand() * 4)],
  }));

  const accidentRecords = hasAccidents
    ? Array.from({ length: Math.floor(rand() * 2) + 1 }, () => ({
        date: `${2018 + Math.floor(rand() * 7)}-${String(Math.floor(rand() * 12) + 1).padStart(2, "0")}-${String(Math.floor(rand() * 28) + 1).padStart(2, "0")}`,
        severity: ["Minor", "Moderate", "Minor"][Math.floor(rand() * 3)],
        description: [
          "Rear-end collision, minor bumper damage",
          "Side impact in parking lot",
          "Front fender dent from low-speed contact",
        ][Math.floor(rand() * 3)],
        location: ["Los Angeles, CA", "Houston, TX", "Miami, FL", "Chicago, IL"][
          Math.floor(rand() * 4)
        ],
      }))
    : [];

  const recallRecords = hasRecalls
    ? Array.from({ length: Math.floor(rand() * 2) + 1 }, () => ({
        date: `${2019 + Math.floor(rand() * 6)}-${String(Math.floor(rand() * 12) + 1).padStart(2, "0")}-01`,
        component: ["Airbag", "Brake System", "Fuel System", "Electrical"][
          Math.floor(rand() * 4)
        ],
        description: [
          "Potential airbag inflator defect",
          "Brake fluid leak under certain conditions",
          "Fuel pump may fail unexpectedly",
          "Electrical short in wiring harness",
        ][Math.floor(rand() * 4)],
        remedy: "Dealer replacement at no cost",
      }))
    : [];

  const score = hasAccidents ? (rand() > 0.5 ? 72 : 65) : rand() > 0.3 ? 92 : 85;

  return {
    vin,
    year,
    make,
    model,
    trim: ["SE", "LE", "XLE", "Sport", "Limited"][Math.floor(rand() * 5)],
    engine: `${(rand() * 2 + 1.5).toFixed(1)}L ${Math.floor(rand() * 2) + 4}-Cylinder`,
    transmission: rand() > 0.3 ? "Automatic" : "Manual",
    drivetrain: ["FWD", "RWD", "AWD"][Math.floor(rand() * 3)],
    fuel_type: ["Gasoline", "Gasoline", "Hybrid", "Diesel"][Math.floor(rand() * 4)],
    mileage,
    title_records: titleRecords,
    accident_records: accidentRecords,
    recall_records: recallRecords,
    overall_score: score,
  };
}
