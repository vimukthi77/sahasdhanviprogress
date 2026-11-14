import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = "mongodb+srv://jayasooriyashehan4_db_user:JY8UQn40EM5N1md8@cluster0.r9pzx4s.mongodb.net/powerplant_pm?retryWrites=true&w=majority";

const SEED_ITEMS = [
  { itemNumber: 1, itemNumberFormatted: "01", name: "LPG Storage Tank", quantity: 2, capacity: "5000 m³", diameter: "21.5 m", height: "14.4 m", category: "Tanks", plotX: 85.5, plotY: 45.0, shape: "circle", threeD: { x: 42, y: 3.5, z: -5, scaleX: 6, scaleY: 7, scaleZ: 6, type: "tank", color: "#38bdf8" } },
  { itemNumber: 2, itemNumberFormatted: "02", name: "LPG Treated Tank", quantity: 1, capacity: "1500 m³", diameter: "14 m", height: "11.5 m", category: "Tanks", plotX: 79.5, plotY: 40.5, shape: "circle", threeD: { x: 35, y: 3, z: -10, scaleX: 4.5, scaleY: 6, scaleZ: 4.5, type: "tank", color: "#38bdf8" } },
  { itemNumber: 3, itemNumberFormatted: "03", name: "Effluent Treatment Plant", quantity: 1, category: "Water Treatment", plotX: 78.0, plotY: 60.0, shape: "rect", threeD: { x: 34, y: 2, z: 12, scaleX: 7, scaleY: 4, scaleZ: 6, type: "building", color: "#0284c7" } },
  { itemNumber: 4, itemNumberFormatted: "04", name: "Fuel Oil Treatment Plant", quantity: 1, category: "Fuel System", plotX: 78.0, plotY: 53.0, shape: "rect", threeD: { x: 34, y: 2, z: 4, scaleX: 6, scaleY: 4, scaleZ: 5, type: "building", color: "#f59e0b" } },
  { itemNumber: 5, itemNumberFormatted: "05", name: "Central Monitoring Basin", quantity: 1, capacity: "250 m³", height: "3 m", category: "Water Treatment", plotX: 88.5, plotY: 63.5, shape: "rect", threeD: { x: 46, y: 1.5, z: 15, scaleX: 5, scaleY: 3, scaleZ: 4, type: "box", color: "#06b6d4" } },
  { itemNumber: 6, itemNumberFormatted: "06", name: "Oily Water Settling Tank", quantity: 1, capacity: "25 m³", height: "2.5 m", category: "Tanks", plotX: 86.0, plotY: 63.5, shape: "rect", threeD: { x: 43, y: 1.25, z: 15, scaleX: 3, scaleY: 2.5, scaleZ: 3, type: "tank", color: "#64748b" } },
  { itemNumber: 7, itemNumberFormatted: "07", name: "Fire Water Tank", quantity: 1, capacity: "1500 m³", diameter: "14 m", height: "11.5 m", category: "Tanks", plotX: 67.0, plotY: 35.5, shape: "circle", threeD: { x: 22, y: 3, z: -16, scaleX: 4.5, scaleY: 6, scaleZ: 4.5, type: "tank", color: "#ef4444" } },
  { itemNumber: 8, itemNumberFormatted: "08", name: "Sampling Container", quantity: 1, category: "Auxiliary", plotX: 52.0, plotY: 51.5, shape: "rect", threeD: { x: 3, y: 1.5, z: 2, scaleX: 3, scaleY: 2, scaleZ: 2, type: "box", color: "#94a3b8" } },
  { itemNumber: 9, itemNumberFormatted: "09", name: "Auxiliary Boiler", quantity: 1, category: "Boiler & Steam", plotX: 72.5, plotY: 52.0, shape: "rect", threeD: { x: 27, y: 3, z: 2, scaleX: 5, scaleY: 6, scaleZ: 4, type: "box", color: "#ea580c" } },
  { itemNumber: 10, itemNumberFormatted: "10", name: "Ammonia Dosing Unit", quantity: 1, category: "Chemical System", plotX: 61.5, plotY: 45.0, shape: "rect", threeD: { x: 15, y: 1.5, z: -6, scaleX: 3, scaleY: 2.5, scaleZ: 2, type: "box", color: "#a855f7" } },
  { itemNumber: 11, itemNumberFormatted: "11", name: "HRSG", quantity: 1, category: "Boiler & Steam", plotX: 68.5, plotY: 41.5, shape: "rect", threeD: { x: 24, y: 6, z: -10, scaleX: 9, scaleY: 12, scaleZ: 6, type: "building", color: "#0284c7" } },
  { itemNumber: 12, itemNumberFormatted: "12", name: "Boiler Feed Water Pump 1", quantity: 1, category: "Boiler & Steam", plotX: 57.5, plotY: 49.5, shape: "rect", threeD: { x: 10, y: 1, z: 0, scaleX: 2.5, scaleY: 1.5, scaleZ: 2, type: "box", color: "#3b82f6" } },
  { itemNumber: 13, itemNumberFormatted: "13", name: "Boiler Blow Down Vessel", quantity: 1, category: "Boiler & Steam", plotX: 63.2, plotY: 41.0, shape: "circle", threeD: { x: 17, y: 2, z: -10, scaleX: 2, scaleY: 3.5, scaleZ: 2, type: "cylinder", color: "#64748b" } },
  { itemNumber: 14, itemNumberFormatted: "14", name: "Pipe Bridge", quantity: 1, category: "Pipelines & Corridors", plotX: 51.5, plotY: 49.0, shape: "rect", threeD: { x: 2, y: 3, z: -1, scaleX: 12, scaleY: 1, scaleZ: 1.5, type: "pipeline", color: "#f59e0b" } },
  { itemNumber: 15, itemNumberFormatted: "15", name: "Boiler Feed Water Pump 2", quantity: 1, category: "Boiler & Steam", plotX: 58.5, plotY: 49.5, shape: "rect", threeD: { x: 11.5, y: 1, z: 0, scaleX: 2.5, scaleY: 1.5, scaleZ: 2, type: "box", color: "#3b82f6" } },
  { itemNumber: 16, itemNumberFormatted: "16", name: "Gas Final Filter and Pressure Station", quantity: 1, category: "Gas System", plotX: 35.0, plotY: 35.0, shape: "rect", threeD: { x: -20, y: 2, z: -18, scaleX: 5, scaleY: 3, scaleZ: 4, type: "box", color: "#10b981" } },
  { itemNumber: 17, itemNumberFormatted: "17", name: "Bypass Stack", quantity: 1, category: "Boiler & Steam", plotX: 58.5, plotY: 36.5, shape: "circle", threeD: { x: 11, y: 9, z: -16, scaleX: 2, scaleY: 18, scaleZ: 2, type: "tower", color: "#cbd5e1" } },
  { itemNumber: 18, itemNumberFormatted: "18", name: "Condensate Extraction Pumps", quantity: 1, category: "Boiler & Steam", plotX: 52.5, plotY: 70.0, shape: "rect", threeD: { x: 3, y: 1, z: 22, scaleX: 2.5, scaleY: 1.5, scaleZ: 2, type: "box", color: "#3b82f6" } },
  { itemNumber: 19, itemNumberFormatted: "19", name: "Steam Turbine", quantity: 1, category: "Power Generation", plotX: 47.5, plotY: 67.5, shape: "rect", threeD: { x: -3, y: 2.5, z: 19, scaleX: 6, scaleY: 4, scaleZ: 4, type: "cylinder", color: "#38bdf8" } },
  { itemNumber: 20, itemNumberFormatted: "20", name: "CCW Pump", quantity: 2, category: "Cooling System", plotX: 65.5, plotY: 53.0, shape: "rect", threeD: { x: 19, y: 1.5, z: 3, scaleX: 3, scaleY: 2, scaleZ: 2.5, type: "box", color: "#06b6d4" } },
  { itemNumber: 21, itemNumberFormatted: "21", name: "Cooling Tower", quantity: 1, category: "Cooling System", plotX: 65.0, plotY: 70.0, shape: "rect", threeD: { x: 18, y: 4.5, z: 22, scaleX: 11, scaleY: 7, scaleZ: 7, type: "building", color: "#0284c7" } },
  { itemNumber: 22, itemNumberFormatted: "22", name: "Main Cooling Water Forebay", quantity: 1, category: "Cooling System", plotX: 71.5, plotY: 70.0, shape: "rect", threeD: { x: 26, y: 1.5, z: 22, scaleX: 6, scaleY: 2, scaleZ: 5, type: "box", color: "#0284c7" } },
  { itemNumber: 23, itemNumberFormatted: "23", name: "Admin & Control Building", quantity: 1, category: "Buildings", plotX: 43.5, plotY: 59.5, shape: "rect", threeD: { x: -9, y: 3, z: 10, scaleX: 8, scaleY: 6, scaleZ: 6, type: "building", color: "#475569" } },
  { itemNumber: 24, itemNumberFormatted: "24", name: "Gas Turbine", quantity: 1, category: "Power Generation", plotX: 43.0, plotY: 44.0, shape: "rect", threeD: { x: -9, y: 2.5, z: -7, scaleX: 7, scaleY: 4, scaleZ: 4, type: "cylinder", color: "#f59e0b" } },
  { itemNumber: 25, itemNumberFormatted: "25", name: "Black Start Generator House", quantity: 1, category: "Buildings", plotX: 40.0, plotY: 44.0, shape: "rect", threeD: { x: -14, y: 2, z: -7, scaleX: 4, scaleY: 3.5, scaleZ: 3.5, type: "building", color: "#64748b" } },
  { itemNumber: 26, itemNumberFormatted: "26", name: "Power Control Centre GT", quantity: 1, category: "Electrical", plotX: 44.0, plotY: 48.0, shape: "rect", threeD: { x: -8, y: 2, z: -2, scaleX: 4, scaleY: 3, scaleZ: 3, type: "box", color: "#8b5cf6" } },
  { itemNumber: 27, itemNumberFormatted: "27", name: "Gas Turbine Generator", quantity: 1, category: "Power Generation", plotX: 46.5, plotY: 44.0, shape: "rect", threeD: { x: -4, y: 2.5, z: -7, scaleX: 5, scaleY: 4, scaleZ: 3.5, type: "cylinder", color: "#38bdf8" } },
  { itemNumber: 28, itemNumberFormatted: "28", name: "SFC Transformer (GT)", quantity: 1, category: "Electrical", plotX: 43.0, plotY: 53.0, shape: "rect", threeD: { x: -9, y: 1.5, z: 3, scaleX: 2.5, scaleY: 2.5, scaleZ: 2, type: "box", color: "#8b5cf6" } },
  { itemNumber: 29, itemNumberFormatted: "29", name: "GCB Circuit Breaker", quantity: 1, category: "Electrical", plotX: 40.5, plotY: 51.0, shape: "rect", threeD: { x: -13, y: 1.5, z: 1, scaleX: 2, scaleY: 2, scaleZ: 2, type: "box", color: "#8b5cf6" } },
  { itemNumber: 30, itemNumberFormatted: "30", name: "Fire Fighting Container", quantity: 1, category: "Safety", plotX: 72.0, plotY: 35.5, shape: "rect", threeD: { x: 26, y: 1.5, z: -16, scaleX: 4, scaleY: 2.5, scaleZ: 2, type: "box", color: "#ef4444" } },
  { itemNumber: 31, itemNumberFormatted: "31", name: "Unit Auxiliary Transformer", quantity: 2, category: "Electrical", plotX: 37.0, plotY: 55.0, shape: "rect", threeD: { x: -17, y: 2, z: 5, scaleX: 3, scaleY: 3, scaleZ: 3, type: "box", color: "#8b5cf6" } },
  { itemNumber: 32, itemNumberFormatted: "32", name: "Main Transformer Gas Turbine", quantity: 1, category: "Transformers & Switchyard", plotX: 36.0, plotY: 49.0, shape: "rect", threeD: { x: -19, y: 3, z: -1, scaleX: 5, scaleY: 4.5, scaleZ: 4, type: "box", color: "#8b5cf6" } },
  { itemNumber: 33, itemNumberFormatted: "33", name: "SFC Transformer (ST)", quantity: 1, category: "Electrical", plotX: 43.0, plotY: 54.5, shape: "rect", threeD: { x: -9, y: 1.5, z: 5, scaleX: 2.5, scaleY: 2.5, scaleZ: 2, type: "box", color: "#8b5cf6" } },
  { itemNumber: 34, itemNumberFormatted: "34", name: "SFC Circuit Breaker", quantity: 1, category: "Electrical", plotX: 41.5, plotY: 72.0, shape: "rect", threeD: { x: -11, y: 1.5, z: 24, scaleX: 2, scaleY: 2, scaleZ: 2, type: "box", color: "#8b5cf6" } },
  { itemNumber: 35, itemNumberFormatted: "35", name: "Station LV Transformers", quantity: 4, category: "Transformers & Switchyard", plotX: 40.0, plotY: 62.0, shape: "rect", threeD: { x: -14, y: 2, z: 13, scaleX: 3, scaleY: 2.5, scaleZ: 2.5, type: "box", color: "#8b5cf6" } },
  { itemNumber: 36, itemNumberFormatted: "36", name: "Gas Bottle Storage", quantity: 1, category: "Storage", plotX: 44.0, plotY: 39.0, shape: "rect", threeD: { x: -8, y: 1.5, z: -13, scaleX: 3, scaleY: 2, scaleZ: 2.5, type: "box", color: "#64748b" } },
  { itemNumber: 37, itemNumberFormatted: "37", name: "Workshop Building", quantity: 1, category: "Buildings", plotX: 46.0, plotY: 60.0, shape: "rect", threeD: { x: -5, y: 2.5, z: 10, scaleX: 6, scaleY: 4, scaleZ: 5, type: "building", color: "#475569" } },
  { itemNumber: 38, itemNumberFormatted: "38", name: "Excitation Transformer (ST)", quantity: 1, category: "Electrical", plotX: 40.0, plotY: 65.0, shape: "rect", threeD: { x: -14, y: 1.5, z: 16, scaleX: 2.5, scaleY: 2, scaleZ: 2, type: "box", color: "#8b5cf6" } },
  { itemNumber: 39, itemNumberFormatted: "39", name: "Main Transformer Steam Turbine", quantity: 1, category: "Transformers & Switchyard", plotX: 36.5, plotY: 72.0, shape: "rect", threeD: { x: -19, y: 3, z: 24, scaleX: 5, scaleY: 4.5, scaleZ: 4, type: "box", color: "#8b5cf6" } },
  { itemNumber: 40, itemNumberFormatted: "40", name: "OPC Fuel Line", quantity: 1, category: "Pipelines & Corridors", plotX: 35.0, plotY: 26.0, shape: "rect", threeD: { x: -20, y: 1, z: -28, scaleX: 18, scaleY: 0.8, scaleZ: 1.5, type: "pipeline", color: "#f59e0b" } },
  { itemNumber: 41, itemNumberFormatted: "41", name: "Diesel Storage Tank (Black Starter)", quantity: 1, category: "Tanks", plotX: 38.0, plotY: 44.0, shape: "circle", threeD: { x: -16.5, y: 2, z: -7, scaleX: 2.5, scaleY: 3, scaleZ: 2.5, type: "tank", color: "#f59e0b" } },
  { itemNumber: 42, itemNumberFormatted: "42", name: "Water Treatment Plant", quantity: 1, category: "Water Treatment", plotX: 78.0, plotY: 68.0, shape: "rect", threeD: { x: 34, y: 2.5, z: 20, scaleX: 7, scaleY: 4, scaleZ: 5, type: "building", color: "#0284c7" } },
  { itemNumber: 43, itemNumberFormatted: "43", name: "Pre-Treatment Plant Flocculator", quantity: 1, category: "Water Treatment", plotX: 78.0, plotY: 74.0, shape: "rect", threeD: { x: 34, y: 2, z: 27, scaleX: 5, scaleY: 3, scaleZ: 4, type: "box", color: "#06b6d4" } },
  { itemNumber: 44, itemNumberFormatted: "44", name: "BFW Pressure Tank", quantity: 1, capacity: "1550 (approx.)", height: "2.5 m", category: "Tanks", plotX: 82.5, plotY: 74.0, shape: "rect", threeD: { x: 39, y: 1.5, z: 27, scaleX: 3, scaleY: 2.5, scaleZ: 3, type: "tank", color: "#38bdf8" } },
  { itemNumber: 45, itemNumberFormatted: "45", name: "DM Water Storage Tank", quantity: 1, capacity: "600 m³", diameter: "14 m", height: "4.5 m", category: "Tanks", plotX: 87.0, plotY: 73.0, shape: "circle", threeD: { x: 44, y: 2.5, z: 26, scaleX: 4, scaleY: 4, scaleZ: 4, type: "tank", color: "#38bdf8" } },
  { itemNumber: 46, itemNumberFormatted: "46", name: "Fence / Boundary Wall", quantity: 1, category: "Civil Infrastructure", plotX: 50.0, plotY: 29.0, shape: "rect", threeD: { x: 0, y: 1, z: 0, scaleX: 60, scaleY: 1.5, scaleZ: 40, type: "box", color: "#94a3b8" } },
  { itemNumber: 47, itemNumberFormatted: "47", name: "Guard House", quantity: 1, category: "Buildings", plotX: 28.5, plotY: 26.5, shape: "rect", threeD: { x: -28, y: 1.5, z: -27, scaleX: 3, scaleY: 2.5, scaleZ: 3, type: "building", color: "#64748b" } },
  { itemNumber: 48, itemNumberFormatted: "48", name: "Sludge Storage Tank", quantity: 1, capacity: "20 m³", diameter: "2000 mm", category: "Tanks", plotX: 78.0, plotY: 46.0, shape: "circle", threeD: { x: 34, y: 1.5, z: -4, scaleX: 2.5, scaleY: 2.5, scaleZ: 2.5, type: "tank", color: "#78716c" } },
  { itemNumber: 49, itemNumberFormatted: "49", name: "220kV Power Evacuation Cable", quantity: 1, category: "Electrical", plotX: 26.0, plotY: 50.0, shape: "rect", threeD: { x: -30, y: 0.5, z: 0, scaleX: 12, scaleY: 0.5, scaleZ: 2, type: "pipeline", color: "#8b5cf6" } },
  { itemNumber: 50, itemNumberFormatted: "50", name: "220kV Power Evacuation Cable", quantity: 1, category: "Electrical", plotX: 26.0, plotY: 71.0, shape: "rect", threeD: { x: -30, y: 0.5, z: 23, scaleX: 12, scaleY: 0.5, scaleZ: 2, type: "pipeline", color: "#8b5cf6" } },
  { itemNumber: 51, itemNumberFormatted: "51", name: "GBT Tank", quantity: 1, category: "Tanks", plotX: 55.5, plotY: 63.0, shape: "circle", threeD: { x: 7, y: 2, z: 14, scaleX: 3, scaleY: 3, scaleZ: 3, type: "tank", color: "#0284c7" } },
  { itemNumber: 52, itemNumberFormatted: "52", name: "Sea Water Intake Pipe Line", quantity: 1, category: "Pipelines & Corridors", plotX: 51.0, plotY: 79.0, shape: "rect", threeD: { x: 1, y: 0.5, z: 32, scaleX: 16, scaleY: 0.8, scaleZ: 1.2, type: "pipeline", color: "#0284c7" } },
  { itemNumber: 53, itemNumberFormatted: "53", name: "Sea Water Outfall Pipe Line", quantity: 1, category: "Pipelines & Corridors", plotX: 53.0, plotY: 79.0, shape: "rect", threeD: { x: 4, y: 0.5, z: 32, scaleX: 16, scaleY: 0.8, scaleZ: 1.2, type: "pipeline", color: "#06b6d4" } },
  { itemNumber: 54, itemNumberFormatted: "54", name: "Air Compressor", quantity: 3, category: "Auxiliary", plotX: 68.0, plotY: 52.0, shape: "rect", threeD: { x: 22, y: 1.5, z: 2, scaleX: 3.5, scaleY: 2, scaleZ: 2.5, type: "box", color: "#94a3b8" } },
  { itemNumber: 55, itemNumberFormatted: "55", name: "Gas Line", quantity: 1, category: "Pipelines & Corridors", plotX: 21.0, plotY: 44.0, shape: "rect", threeD: { x: -36, y: 0.8, z: -7, scaleX: 10, scaleY: 0.8, scaleZ: 1, type: "pipeline", color: "#10b981" } },
  { itemNumber: 56, itemNumberFormatted: "56", name: "MCC Panel Room (MPT)", quantity: 1, category: "Electrical", plotX: 45.0, plotY: 62.0, shape: "rect", threeD: { x: -6.5, y: 2, z: 13, scaleX: 4, scaleY: 3, scaleZ: 3, type: "building", color: "#8b5cf6" } },
  { itemNumber: 57, itemNumberFormatted: "57", name: "Acid Storage and Neutralization Pit", quantity: 1, category: "Chemical System", plotX: 86.0, plotY: 66.5, shape: "rect", threeD: { x: 43, y: 1, z: 19, scaleX: 4, scaleY: 2, scaleZ: 3, type: "box", color: "#eab308" } },
  { itemNumber: 58, itemNumberFormatted: "58", name: "SMBS Tank", quantity: 1, capacity: "1000 (approx.)", height: "2.5 m", category: "Tanks", plotX: 81.0, plotY: 74.0, shape: "rect", threeD: { x: 37, y: 1.5, z: 27, scaleX: 2.5, scaleY: 2.5, scaleZ: 2.5, type: "tank", color: "#06b6d4" } },
  { itemNumber: 59, itemNumberFormatted: "59", name: "Unloading Area", quantity: 1, category: "Logistics", plotX: 34.0, plotY: 38.0, shape: "rect", threeD: { x: -21, y: 0.5, z: -14, scaleX: 6, scaleY: 0.5, scaleZ: 5, type: "box", color: "#64748b" } },
  { itemNumber: 60, itemNumberFormatted: "60", name: "Gas Filter Skid", quantity: 1, category: "Gas System", plotX: 39.0, plotY: 35.0, shape: "rect", threeD: { x: -15, y: 1.5, z: -17, scaleX: 3.5, scaleY: 2.5, scaleZ: 3, type: "box", color: "#10b981" } },
  { itemNumber: 61, itemNumberFormatted: "61", name: "Neutral Grounding Cabinet (ST)", quantity: 1, category: "Electrical", plotX: 43.0, plotY: 65.0, shape: "rect", threeD: { x: -9.5, y: 1.5, z: 16, scaleX: 2, scaleY: 2, scaleZ: 1.5, type: "box", color: "#8b5cf6" } },
  { itemNumber: 62, itemNumberFormatted: "62", name: "Fuel Settling Tank", quantity: 1, capacity: "100 m³", height: "4 m", category: "Tanks", plotX: 82.0, plotY: 66.0, shape: "circle", threeD: { x: 38.5, y: 2, z: 18, scaleX: 3, scaleY: 3.5, scaleZ: 3, type: "tank", color: "#f59e0b" } },
  { itemNumber: 63, itemNumberFormatted: "63", name: "Flash Tank", quantity: 3, category: "Boiler & Steam", plotX: 53.0, plotY: 67.0, shape: "circle", threeD: { x: 3.5, y: 1.5, z: 18, scaleX: 2, scaleY: 2.5, scaleZ: 2, type: "cylinder", color: "#64748b" } },
  { itemNumber: 64, itemNumberFormatted: "64", name: "Diesel Tank for Auxiliary Boiler", quantity: 1, capacity: "5 m³", diameter: "2 m", height: "2 m", category: "Tanks", plotX: 74.5, plotY: 53.0, shape: "circle", threeD: { x: 29.5, y: 1.5, z: 3, scaleX: 2, scaleY: 2, scaleZ: 2, type: "tank", color: "#f59e0b" } },
  { itemNumber: 65, itemNumberFormatted: "65", name: "220 kV TX Line to Substation", quantity: 1, category: "Electrical", plotX: 79.0, plotY: 80.0, shape: "rect", threeD: { x: 35, y: 4, z: 34, scaleX: 8, scaleY: 6, scaleZ: 2, type: "tower", color: "#8b5cf6" } },
  { itemNumber: 66, itemNumberFormatted: "66", name: "LPC Tank & Skid", quantity: 1, category: "Tanks", plotX: 42.0, plotY: 34.0, shape: "rect", threeD: { x: -11, y: 2, z: -19, scaleX: 4, scaleY: 3, scaleZ: 3, type: "box", color: "#06b6d4" } },
  { itemNumber: 67, itemNumberFormatted: "67", name: "Boiler Circulation Pump 2nd", quantity: 1, category: "Boiler & Steam", plotX: 59.0, plotY: 38.0, shape: "rect", threeD: { x: 12, y: 1, z: -14, scaleX: 2.5, scaleY: 1.5, scaleZ: 2, type: "box", color: "#3b82f6" } },
  { itemNumber: 68, itemNumberFormatted: "68", name: "Clear Water Tank", quantity: 1, category: "Tanks", plotX: 82.0, plotY: 69.0, shape: "circle", threeD: { x: 38.5, y: 2, z: 21, scaleX: 3.5, scaleY: 3, scaleZ: 3.5, type: "tank", color: "#0284c7" } },
  { itemNumber: 69, itemNumberFormatted: "69", name: "Construction Power Distribution System", quantity: 1, category: "Electrical", plotX: 33.0, plotY: 53.0, shape: "rect", threeD: { x: -23, y: 1.5, z: 4, scaleX: 4, scaleY: 2.5, scaleZ: 3, type: "box", color: "#8b5cf6" } },
  { itemNumber: 70, itemNumberFormatted: "70", name: "Gas Turbine Hall", quantity: 1, category: "Power Generation", plotX: 46.5, plotY: 38.0, shape: "rect", threeD: { x: -4, y: 5, z: -14, scaleX: 14, scaleY: 9, scaleZ: 8, type: "building", color: "#334e68" } },
  { itemNumber: 71, itemNumberFormatted: "71", name: "Steam Turbine Hall", quantity: 1, category: "Power Generation", plotX: 44.0, plotY: 74.0, shape: "rect", threeD: { x: -8, y: 5, z: 26, scaleX: 14, scaleY: 9, scaleZ: 8, type: "building", color: "#334e68" } },
];

const SEED_USERS = [
  { name: "System Administrator", email: "admin@lakdhanavi.com", role: "super_admin", department: "All", designation: "Lead Systems Administrator" },
  { name: "Eng. Jayasuriya Shehan", email: "project.manager@lakdhanavi.com", role: "project_manager", department: "Management", designation: "Project Director & Manager" },
  { name: "Eng. Nimal Fernando", email: "plant.manager@lakdhanavi.com", role: "plant_manager", department: "Management", designation: "Chief Plant Manager" },
  { name: "Eng. Samantha Perera", email: "civil.head@lakdhanavi.com", role: "department_head", department: "Civil", designation: "Head of Civil Engineering" },
  { name: "Eng. Rohan Wickramasinghe", email: "mech.head@lakdhanavi.com", role: "department_head", department: "Mechanical", designation: "Head of Mechanical Engineering" },
  { name: "Eng. Anura Bandara", email: "elec.head@lakdhanavi.com", role: "department_head", department: "Electrical", designation: "Head of Electrical & C&I" },
  { name: "Kasun Silva", email: "civil.engineer@lakdhanavi.com", role: "responsible_person", department: "Civil", designation: "Senior Civil Structural Engineer" },
  { name: "Dinesh Ratnayake", email: "mech.engineer@lakdhanavi.com", role: "responsible_person", department: "Mechanical", designation: "Piping & Equipment Specialist" },
  { name: "Pradeep Gunawardena", email: "elec.engineer@lakdhanavi.com", role: "responsible_person", department: "Electrical", designation: "Substation & HV Engineer" },
  { name: "Project Stakeholder", email: "viewer@lakdhanavi.com", role: "viewer", department: "All", designation: "Executive Client Representative" },
];

const CIVIL_ACTS = [
  { name: "Site Preparation & Surveying", weight: 10, order: 1 },
  { name: "Excavation & Earthwork", weight: 10, order: 2 },
  { name: "Piling & Substructure", weight: 15, order: 3 },
  { name: "Foundation Rebar & Formwork", weight: 20, order: 4 },
  { name: "Concrete Pouring & Curing", weight: 20, order: 5 },
  { name: "Superstructure & Steel Erection", weight: 15, order: 6 },
  { name: "Finishing & Handover", weight: 10, order: 7 },
];

const MECH_ACTS = [
  { name: "Engineering Design Review", weight: 10, order: 1 },
  { name: "Material Procurement & PO", weight: 15, order: 2 },
  { name: "Factory Inspection & FAT", weight: 15, order: 3 },
  { name: "Shipping, Port & Site Delivery", weight: 15, order: 4 },
  { name: "Equipment Foundation Erection", weight: 15, order: 5 },
  { name: "Alignment & Piping Hookup", weight: 15, order: 6 },
  { name: "Hydrotest & Commissioning Prep", weight: 15, order: 7 },
];

const ELEC_ACTS = [
  { name: "Single Line & Schematic Approval", weight: 10, order: 1 },
  { name: "Cable Tray & Trench Installation", weight: 15, order: 2 },
  { name: "Major Electrical Equipment Placement", weight: 20, order: 3 },
  { name: "Power & Control Cable Pulling", weight: 20, order: 4 },
  { name: "Termination & Gland Erection", weight: 15, order: 5 },
  { name: "Pre-Commissioning Testing", weight: 10, order: 6 },
  { name: "Energization & SAT Inspection", weight: 10, order: 7 },
];

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected successfully to Atlas!");

  const db = mongoose.connection.db;

  await db.collection("constructionitems").deleteMany({});
  await db.collection("constructionactivities").deleteMany({});
  await db.collection("deliverables").deleteMany({});
  await db.collection("users").deleteMany({});
  await db.collection("procurementrecords").deleteMany({});
  await db.collection("projectsettings").deleteMany({});
  await db.collection("notifications").deleteMany({});

  // 1. Users
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("Admin@12345", salt);
  const userDocs = SEED_USERS.map((u) => ({
    ...u,
    passwordHash,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
  const userResult = await db.collection("users").insertMany(userDocs);
  console.log("Seeded users:", userResult.insertedCount);

  // 2. 71 Equipment Items & Activities
  const itemsDocs = [];
  const activitiesDocs = [];

  for (const item of SEED_ITEMS) {
    let civilInit = 0;
    let mechInit = 0;
    let elecInit = 0;

    if ([1, 2, 7, 45].includes(item.itemNumber)) {
      civilInit = 85; mechInit = 60; elecInit = 25;
    } else if ([11, 24, 27, 70].includes(item.itemNumber)) {
      civilInit = 70; mechInit = 45; elecInit = 20;
    } else if ([19, 71].includes(item.itemNumber)) {
      civilInit = 55; mechInit = 30; elecInit = 15;
    } else if ([21, 22].includes(item.itemNumber)) {
      civilInit = 75; mechInit = 40; elecInit = 20;
    } else if ([23, 37, 47].includes(item.itemNumber)) {
      civilInit = 90; mechInit = 50; elecInit = 40;
    } else if ([46].includes(item.itemNumber)) {
      civilInit = 95; mechInit = 0; elecInit = 80;
    } else if ([32, 39, 49, 50].includes(item.itemNumber)) {
      civilInit = 60; mechInit = 40; elecInit = 50;
    } else {
      civilInit = (item.itemNumber % 4) * 20;
      mechInit = (item.itemNumber % 3) * 15;
      elecInit = (item.itemNumber % 5) * 10;
    }

    const dw = { civil: 35, mechanical: 40, electrical: 25 };
    const overall = Math.round(((civilInit * dw.civil + mechInit * dw.mechanical + elecInit * dw.electrical) / 100) * 10) / 10;
    let status = overall >= 100 ? "Completed" : overall > 0 ? "In Progress" : "Not Started";
    if ([3, 16, 52].includes(item.itemNumber)) status = "Delayed";

    const itemId = new mongoose.Types.ObjectId();
    itemsDocs.push({
      _id: itemId,
      itemNumber: item.itemNumber,
      itemNumberFormatted: item.itemNumberFormatted,
      name: item.name,
      category: item.category,
      quantity: item.quantity,
      capacity: item.capacity || "",
      diameter: item.diameter || "",
      height: item.height || "",
      description: `${item.name} (Item #${item.itemNumberFormatted})`,
      plotPosition: {
        x: item.plotX,
        y: item.plotY,
        width: item.shape === "rect" ? 4.5 : 3.5,
        height: item.shape === "rect" ? 3.5 : 3.5,
        radius: item.shape === "circle" ? 2.5 : 0,
        shape: item.shape,
      },
      threeDPosition: item.threeD,
      departmentWeights: dw,
      civilProgress: civilInit,
      mechanicalProgress: mechInit,
      electricalProgress: elecInit,
      overallProgress: overall,
      status,
      responsiblePersons: [
        { name: "Kasun Silva", department: "Civil", email: "civil.engineer@lakdhanavi.com" },
        { name: "Dinesh Ratnayake", department: "Mechanical", email: "mech.engineer@lakdhanavi.com" },
        { name: "Pradeep Gunawardena", department: "Electrical", email: "elec.engineer@lakdhanavi.com" },
      ],
      lastUpdatedDate: new Date(),
      updatedBy: "System Seed",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Activities
    CIVIL_ACTS.forEach((act) => {
      const comp = civilInit > 0 && act.order <= Math.ceil((civilInit / 100) * 7) ? 100 : 0;
      activitiesDocs.push({
        itemId,
        itemNumber: item.itemNumber,
        department: "Civil",
        name: act.name,
        weight: act.weight,
        completionPercentage: comp,
        status: comp === 100 ? "Completed" : comp > 0 ? "In Progress" : "Not Started",
        order: act.order,
        assignedTo: { name: "Kasun Silva", email: "civil.engineer@lakdhanavi.com" },
        lastUpdatedDate: new Date(),
        updatedBy: "System Seed",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    MECH_ACTS.forEach((act) => {
      const comp = mechInit > 0 && act.order <= Math.ceil((mechInit / 100) * 7) ? 100 : 0;
      activitiesDocs.push({
        itemId,
        itemNumber: item.itemNumber,
        department: "Mechanical",
        name: act.name,
        weight: act.weight,
        completionPercentage: comp,
        status: comp === 100 ? "Completed" : comp > 0 ? "In Progress" : "Not Started",
        order: act.order,
        assignedTo: { name: "Dinesh Ratnayake", email: "mech.engineer@lakdhanavi.com" },
        lastUpdatedDate: new Date(),
        updatedBy: "System Seed",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    ELEC_ACTS.forEach((act) => {
      const comp = elecInit > 0 && act.order <= Math.ceil((elecInit / 100) * 7) ? 100 : 0;
      activitiesDocs.push({
        itemId,
        itemNumber: item.itemNumber,
        department: "Electrical",
        name: act.name,
        weight: act.weight,
        completionPercentage: comp,
        status: comp === 100 ? "Completed" : comp > 0 ? "In Progress" : "Not Started",
        order: act.order,
        assignedTo: { name: "Pradeep Gunawardena", email: "elec.engineer@lakdhanavi.com" },
        lastUpdatedDate: new Date(),
        updatedBy: "System Seed",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });
  }

  await db.collection("constructionitems").insertMany(itemsDocs);
  await db.collection("constructionactivities").insertMany(activitiesDocs);
  console.log("Seeded 71 items and", activitiesDocs.length, "activities!");

  // 3. Master Deliverables (Civil, Mechanical, Electrical)
  const deliverablesDocs = [
    {
      department: "Civil",
      documentNumber: "LAK-CIV-SPE-001",
      name: "General Civil Technical Specification",
      system: "Civil Works",
      subSystem: "Site Preparation",
      category: "Technical Specifications",
      type: "Specification",
      responsibility: "Consultant / EPC",
      stage: "Detailed Engineering",
      weightFactor: 2.5,
      progressPercentage: 100,
      status: "Approved",
      currentRevision: "Rev 2",
      revisions: [
        { revNumber: "Rev 0", dtsNumber: "DTS-CIV-001", feedbackNumber: "FB-001", approvalStatus: "Comments Received" },
        { revNumber: "Rev 1", dtsNumber: "DTS-CIV-012", feedbackNumber: "FB-014", approvalStatus: "Approved" },
        { revNumber: "Rev 2", dtsNumber: "DTS-CIV-029", feedbackNumber: "FB-032", approvalStatus: "IFC" },
      ],
      issuedForConstruction: true,
      responsiblePerson: { name: "Kasun Silva", email: "civil.engineer@lakdhanavi.com" },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      department: "Civil",
      documentNumber: "LAK-CIV-CAL-002",
      name: "Foundation Calculation for HRSG & Bypass Stack",
      system: "Boiler Island",
      subSystem: "Foundation",
      category: "Design Calculations",
      type: "Calculation",
      responsibility: "Civil Design Team",
      stage: "Detailed Engineering",
      weightFactor: 4.0,
      progressPercentage: 85,
      status: "Under Client Review",
      currentRevision: "Rev 1",
      revisions: [
        { revNumber: "Rev 0", dtsNumber: "DTS-CIV-004", feedbackNumber: "FB-006", approvalStatus: "Comments Received" },
        { revNumber: "Rev 1", dtsNumber: "DTS-CIV-038", feedbackNumber: "FB-Pending", approvalStatus: "Under Review" },
      ],
      issuedForConstruction: false,
      responsiblePerson: { name: "Kasun Silva", email: "civil.engineer@lakdhanavi.com" },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      department: "Civil",
      documentNumber: "LAK-CIV-DWG-003",
      name: "LPG Tank Farm Foundation & Bund Wall Detail",
      system: "Fuel Storage",
      subSystem: "Tank Foundations",
      category: "Design Documents",
      type: "Drawing",
      responsibility: "Civil Design Team",
      stage: "Detailed Engineering",
      weightFactor: 3.5,
      progressPercentage: 70,
      status: "Revision Required",
      currentRevision: "Rev 1",
      revisions: [
        { revNumber: "Rev 0", dtsNumber: "DTS-CIV-010", feedbackNumber: "FB-011", approvalStatus: "Comments Received" },
        { revNumber: "Rev 1", dtsNumber: "DTS-CIV-044", feedbackNumber: "FB-052", approvalStatus: "Comments Received" },
      ],
      issuedForConstruction: false,
      responsiblePerson: { name: "Kasun Silva", email: "civil.engineer@lakdhanavi.com" },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      department: "Mechanical",
      documentNumber: "LAK-MEC-PID-001",
      name: "P&ID - Gas Turbine Fuel Supply & Pressure Regulating System",
      system: "Gas Turbine",
      subSystem: "Fuel Gas",
      category: "Design Documents",
      type: "P&ID",
      responsibility: "Mechanical Process",
      stage: "Detailed Engineering",
      weightFactor: 4.0,
      progressPercentage: 100,
      status: "Approved",
      currentRevision: "Rev 2",
      revisions: [
        { revNumber: "Rev 0", dtsNumber: "DTS-MEC-002", feedbackNumber: "FB-003", approvalStatus: "Comments Received" },
        { revNumber: "Rev 1", dtsNumber: "DTS-MEC-018", feedbackNumber: "FB-021", approvalStatus: "Approved" },
        { revNumber: "Rev 2", dtsNumber: "DTS-MEC-033", feedbackNumber: "FB-038", approvalStatus: "IFC" },
      ],
      issuedForConstruction: true,
      responsiblePerson: { name: "Dinesh Ratnayake", email: "mech.engineer@lakdhanavi.com" },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      department: "Electrical",
      documentNumber: "LAK-ELE-SLD-001",
      name: "Key Single Line Diagram - Overall Power Evacuation 220kV",
      system: "High Voltage Substation",
      subSystem: "220kV Switchyard",
      category: "Design Documents",
      type: "Single Line Diagram",
      responsibility: "Electrical Design",
      stage: "Detailed Engineering",
      weightFactor: 4.5,
      progressPercentage: 100,
      status: "Approved",
      currentRevision: "Rev 3",
      revisions: [
        { revNumber: "Rev 0", dtsNumber: "DTS-ELE-001", feedbackNumber: "FB-002", approvalStatus: "Comments Received" },
        { revNumber: "Rev 1", dtsNumber: "DTS-ELE-014", feedbackNumber: "FB-016", approvalStatus: "Comments Received" },
        { revNumber: "Rev 2", dtsNumber: "DTS-ELE-030", feedbackNumber: "FB-035", approvalStatus: "Approved" },
        { revNumber: "Rev 3", dtsNumber: "DTS-ELE-055", feedbackNumber: "FB-062", approvalStatus: "IFC" },
      ],
      issuedForConstruction: true,
      responsiblePerson: { name: "Pradeep Gunawardena", email: "elec.engineer@lakdhanavi.com" },
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  await db.collection("deliverables").insertMany(deliverablesDocs);
  console.log("Seeded master deliverables!");

  // 4. Project Settings
  await db.collection("projectsettings").insertOne({
    projectName: "Lakdhanavi Power Plant Project",
    projectCode: "LAK-350MW-CCPP",
    clientName: "Lakdhanavi Limited",
    contractorName: "Sahsdhanvi EPC",
    defaultDepartmentWeights: { civil: 35, mechanical: 40, electrical: 25 },
    plotPlanImageUrl: "/images/plot-plan.jpg",
    plotPlanDimensions: { width: 2000, height: 1100 },
    updatedBy: "System Setup",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("All collections seeded in MongoDB Atlas!");
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error("Seed error:", e);
  process.exit(1);
});
