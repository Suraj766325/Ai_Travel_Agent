// utils/travelApi.js
// Wrappers for IRCTC and AeroDataBox RapidAPI calls

const axios = require("axios");

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const IRCTC_HOST = process.env.IRCTC_API_HOST || "irctc-api2.p.rapidapi.com";
const AERODATABOX_HOST =
  process.env.AERODATABOX_API_HOST || "aerodatabox.p.rapidapi.com";

// ─── Train Availability ───────────────────────────────────────────────────────

async function checkTrainAvailability(source, destination, date) {
  try {
    const response = await axios.get(
      "https://irctc-api2.p.rapidapi.com/trainAvailability",
      {
        params: { source, destination, date },
        headers: {
          "x-rapidapi-key": RAPIDAPI_KEY,
          "x-rapidapi-host": IRCTC_HOST,
        },
        timeout: 10000,
      }
    );
    return { success: true, data: response.data };
  } catch (error) {
    const status = error.response?.status;
    if (status === 404) {
      return { success: false, error: "NO_TRAINS_FOUND", data: [] };
    }
    if (status === 401 || status === 403) {
      return { success: false, error: "API_AUTH_ERROR", data: [] };
    }
    return {
      success: false,
      error: "API_ERROR",
      message: error.message,
      data: [],
    };
  }
}

// ─── Flight Details ───────────────────────────────────────────────────────────

async function getFlightDetails(flightNumber) {
  try {
    const response = await axios.get(
      `https://aerodatabox.p.rapidapi.com/flights/number/${flightNumber}`,
      {
        headers: {
          "x-rapidapi-key": RAPIDAPI_KEY,
          "x-rapidapi-host": AERODATABOX_HOST,
        },
        timeout: 10000,
      }
    );
    return { success: true, data: response.data };
  } catch (error) {
    const status = error.response?.status;
    if (status === 404) {
      return {
        success: false,
        error: "FLIGHT_NOT_FOUND",
        message: `Flight ${flightNumber} not found`,
      };
    }
    return {
      success: false,
      error: "API_ERROR",
      message: error.message,
    };
  }
}

// ─── Breakpoint / Connecting Route Logic ─────────────────────────────────────

/**
 * Parse time string "HH:MM" to minutes since midnight
 */
function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Calculate connection time buffer in minutes between two trains
 * Returns minutes of layover
 */
function calculateLayover(arrivalTime, departureTime) {
  const arr = timeToMinutes(arrivalTime);
  let dep = timeToMinutes(departureTime);
  // Handle overnight crossings
  if (dep < arr) dep += 24 * 60;
  return dep - arr;
}

/**
 * Main breakpoint algorithm:
 * - Try hub stations between source and destination
 * - Fetch Leg1 and Leg2 trains in parallel
 * - Filter pairs where layover >= 3 hours (180 min)
 */
async function findConnectingRoutes(source, destination, date, hubs) {
  const MIN_LAYOVER_MINUTES = 180; // 3 hours
  const connecting = [];

  // Run all hub searches in parallel
  const hubSearches = hubs.map(async (hub) => {
    try {
      const [leg1Result, leg2Result] = await Promise.all([
        checkTrainAvailability(source, hub.rail, date),
        checkTrainAvailability(hub.rail, destination, date),
      ]);

      if (!leg1Result.success || !leg2Result.success) return null;

      const leg1Trains = normalizeTrains(leg1Result.data);
      const leg2Trains = normalizeTrains(leg2Result.data);

      if (!leg1Trains.length || !leg2Trains.length) return null;

      const validPairs = [];

      for (const t1 of leg1Trains) {
        for (const t2 of leg2Trains) {
          const layover = calculateLayover(t1.arrivalTime, t2.departureTime);
          if (layover >= MIN_LAYOVER_MINUTES) {
            validPairs.push({
              hub: hub.name,
              hubCode: hub.rail,
              leg1: t1,
              leg2: t2,
              layoverMinutes: layover,
              layoverHours: (layover / 60).toFixed(1),
            });
          }
        }
      }

      return validPairs.length > 0 ? { hub: hub.name, pairs: validPairs } : null;
    } catch (e) {
      return null;
    }
  });

  const results = await Promise.all(hubSearches);

  for (const result of results) {
    if (result && result.pairs.length > 0) {
      connecting.push(...result.pairs.slice(0, 2)); // max 2 pairs per hub
    }
  }

  return connecting;
}

/**
 * Normalize train data from API to a consistent shape
 */
function normalizeTrains(apiData) {
  if (!apiData) return [];

  // Handle different API response shapes
  const trains = Array.isArray(apiData)
    ? apiData
    : apiData.trains || apiData.data || apiData.result || [];

  return trains.map((t) => ({
    trainNumber: t.train_number || t.trainNumber || t.number || "N/A",
    trainName: t.train_name || t.trainName || t.name || "Unknown Train",
    departureTime: t.departure_time || t.departureTime || t.std || "N/A",
    arrivalTime: t.arrival_time || t.arrivalTime || t.sta || "N/A",
    duration: t.duration || t.travel_time || "N/A",
    daysOfRun: t.days_of_run || t.daysOfRun || t.runs_on || [],
    classes: t.classes || t.available_classes || [],
    availability: t.availability || null,
    source: t.source || t.from || t.origin || null,
    destination: t.destination || t.to || null,
  }));
}

// ─── Mock data generator (fallback when API key not configured) ───────────────

function generateMockTrains(source, destination, date) {
  const mockTrains = [
    {
      trainNumber: "12301",
      trainName: "Howrah Rajdhani Express",
      departureTime: "16:55",
      arrivalTime: "10:05",
      duration: "17h 10m",
      daysOfRun: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      classes: ["1A", "2A", "3A"],
      availability: { "1A": 3, "2A": 12, "3A": 24 },
    },
    {
      trainNumber: "12381",
      trainName: "Poorva Express",
      departureTime: "20:15",
      arrivalTime: "14:30",
      duration: "18h 15m",
      daysOfRun: ["Mon", "Wed", "Fri", "Sun"],
      classes: ["2A", "3A", "SL"],
      availability: { "2A": 5, "3A": 18, SL: 42 },
    },
    {
      trainNumber: "12303",
      trainName: "Poorva Express (Via Gaya)",
      departureTime: "08:00",
      arrivalTime: "06:10",
      duration: "22h 10m",
      daysOfRun: ["Tue", "Thu", "Sat"],
      classes: ["2A", "3A", "SL"],
      availability: { "2A": 0, "3A": 7, SL: 31 },
    },
  ];
  return mockTrains;
}

function generateMockFlights(sourceCode, destCode) {
  return [
    {
      flightNumber: "AI201",
      airline: "Air India",
      departure: "07:00",
      arrival: "09:15",
      duration: "2h 15m",
      price: "₹4,500 - ₹8,200",
    },
    {
      flightNumber: "6E301",
      airline: "IndiGo",
      departure: "11:30",
      arrival: "13:45",
      duration: "2h 15m",
      price: "₹3,800 - ₹6,500",
    },
  ];
}

module.exports = {
  checkTrainAvailability,
  getFlightDetails,
  findConnectingRoutes,
  normalizeTrains,
  generateMockTrains,
  generateMockFlights,
  calculateLayover,
};
