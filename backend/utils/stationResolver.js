// utils/stationResolver.js
// Comprehensive mapping of Indian cities to Railway Station Codes and Airport IATA codes

const CITY_CODES = {
  // Major Metro Cities
  delhi: { rail: "NDLS", flight: "DEL", name: "New Delhi", fullName: "New Delhi" },
  "new delhi": { rail: "NDLS", flight: "DEL", name: "New Delhi", fullName: "New Delhi" },
  mumbai: { rail: "CSMT", flight: "BOM", name: "Mumbai", fullName: "Mumbai" },
  bombay: { rail: "CSMT", flight: "BOM", name: "Mumbai", fullName: "Mumbai" },
  kolkata: { rail: "HWH", flight: "CCU", name: "Kolkata", fullName: "Kolkata" },
  calcutta: { rail: "HWH", flight: "CCU", name: "Kolkata", fullName: "Kolkata" },
  chennai: { rail: "MAS", flight: "MAA", name: "Chennai", fullName: "Chennai" },
  madras: { rail: "MAS", flight: "MAA", name: "Chennai", fullName: "Chennai" },
  bangalore: { rail: "SBC", flight: "BLR", name: "Bangalore", fullName: "Bangalore" },
  bengaluru: { rail: "SBC", flight: "BLR", name: "Bangalore", fullName: "Bangalore" },
  hyderabad: { rail: "SC", flight: "HYD", name: "Hyderabad", fullName: "Hyderabad" },

  // Tier-1 Cities
  pune: { rail: "PUNE", flight: "PNQ", name: "Pune", fullName: "Pune" },
  ahmedabad: { rail: "ADI", flight: "AMD", name: "Ahmedabad", fullName: "Ahmedabad" },
  jaipur: { rail: "JP", flight: "JAI", name: "Jaipur", fullName: "Jaipur" },
  lucknow: { rail: "LKO", flight: "LKO", name: "Lucknow", fullName: "Lucknow" },
  chandigarh: { rail: "CDG", flight: "IXC", name: "Chandigarh", fullName: "Chandigarh" },
  bhopal: { rail: "BPL", flight: "BHO", name: "Bhopal", fullName: "Bhopal" },
  indore: { rail: "INDB", flight: "IDR", name: "Indore", fullName: "Indore" },
  nagpur: { rail: "NGP", flight: "NAG", name: "Nagpur", fullName: "Nagpur" },
  surat: { rail: "ST", flight: "STV", name: "Surat", fullName: "Surat" },
  kochi: { rail: "ERS", flight: "COK", name: "Kochi", fullName: "Kochi" },
  cochin: { rail: "ERS", flight: "COK", name: "Kochi", fullName: "Kochi" },
  guwahati: { rail: "GHY", flight: "GAU", name: "Guwahati", fullName: "Guwahati" },
  bhubaneswar: { rail: "BBS", flight: "BBI", name: "Bhubaneswar", fullName: "Bhubaneswar" },
  thiruvananthapuram: { rail: "TVC", flight: "TRV", name: "Thiruvananthapuram", fullName: "Thiruvananthapuram" },
  trivandrum: { rail: "TVC", flight: "TRV", name: "Thiruvananthapuram", fullName: "Thiruvananthapuram" },
  coimbatore: { rail: "CBE", flight: "CJB", name: "Coimbatore", fullName: "Coimbatore" },
  visakhapatnam: { rail: "VSKP", flight: "VTZ", name: "Visakhapatnam", fullName: "Visakhapatnam" },
  vizag: { rail: "VSKP", flight: "VTZ", name: "Visakhapatnam", fullName: "Visakhapatnam" },
  vadodara: { rail: "BRC", flight: "BDQ", name: "Vadodara", fullName: "Vadodara" },
  baroda: { rail: "BRC", flight: "BDQ", name: "Vadodara", fullName: "Vadodara" },
  amritsar: { rail: "ASR", flight: "ATQ", name: "Amritsar", fullName: "Amritsar" },

  // Tier-2 Cities
  ranchi: { rail: "RNC", flight: "IXR", name: "Ranchi", fullName: "Ranchi" },
  patna: { rail: "PNBE", flight: "PAT", name: "Patna", fullName: "Patna" },
  varanasi: { rail: "BSB", flight: "VNS", name: "Varanasi", fullName: "Varanasi" },
  banaras: { rail: "BSB", flight: "VNS", name: "Varanasi", fullName: "Varanasi" },
  allahabad: { rail: "ALD", flight: "IXD", name: "Prayagraj", fullName: "Prayagraj" },
  prayagraj: { rail: "ALD", flight: "IXD", name: "Prayagraj", fullName: "Prayagraj" },
  agra: { rail: "AGC", flight: "AGR", name: "Agra", fullName: "Agra" },
  jodhpur: { rail: "JU", flight: "JDH", name: "Jodhpur", fullName: "Jodhpur" },
  udaipur: { rail: "UDZ", flight: "UDR", name: "Udaipur", fullName: "Udaipur" },
  goa: { rail: "MAO", flight: "GOI", name: "Goa", fullName: "Goa" },
  panaji: { rail: "MAO", flight: "GOI", name: "Goa", fullName: "Goa" },
  madurai: { rail: "MDU", flight: "IXM", name: "Madurai", fullName: "Madurai" },
  mangalore: { rail: "MAQ", flight: "IXE", name: "Mangalore", fullName: "Mangalore" },
  jammu: { rail: "JAT", flight: "IXJ", name: "Jammu", fullName: "Jammu" },
  srinagar: { rail: null, flight: "SXR", name: "Srinagar", fullName: "Srinagar" },
  leh: { rail: null, flight: "IXL", name: "Leh", fullName: "Leh" },
  dehradun: { rail: "DDN", flight: "DED", name: "Dehradun", fullName: "Dehradun" },
  haridwar: { rail: "HW", flight: null, name: "Haridwar", fullName: "Haridwar" },
  raipur: { rail: "R", flight: "RPR", name: "Raipur", fullName: "Raipur" },
  aurangabad: { rail: "AWB", flight: "IXU", name: "Aurangabad", fullName: "Aurangabad" },
  nashik: { rail: "NK", flight: null, name: "Nashik", fullName: "Nashik" },
  rajkot: { rail: "RJT", flight: "RAJ", name: "Rajkot", fullName: "Rajkot" },
  hubli: { rail: "UBL", flight: "HBX", name: "Hubli", fullName: "Hubli" },
  mysore: { rail: "MYS", flight: "MYQ", name: "Mysore", fullName: "Mysore" },
  tirupati: { rail: "TPTY", flight: "TIR", name: "Tirupati", fullName: "Tirupati" },
  vijayawada: { rail: "BZA", flight: "VGA", name: "Vijayawada", fullName: "Vijayawada" },
  siliguri: { rail: "NJP", flight: "IXB", name: "Siliguri", fullName: "Siliguri" },
  bagdogra: { rail: "NJP", flight: "IXB", name: "Siliguri", fullName: "Siliguri" },
  imphal: { rail: null, flight: "IMF", name: "Imphal", fullName: "Imphal" },
  dibrugarh: { rail: "DBRG", flight: "DIB", name: "Dibrugarh", fullName: "Dibrugarh" },
  jorhat: { rail: "JHT", flight: "JRH", name: "Jorhat", fullName: "Jorhat" },
  port blair: { rail: null, flight: "IXZ", name: "Port Blair", fullName: "Port Blair" },

  // Railway Junctions (Hubs - for breakpoint logic)
  mughal sarai: { rail: "MGS", flight: null, name: "Mughal Sarai", fullName: "Pt. DD Upadhyaya Jn." },
  "pt deen dayal": { rail: "DDU", flight: null, name: "DDU Jn.", fullName: "Pt. DD Upadhyaya Jn." },
  ddu: { rail: "DDU", flight: null, name: "DDU Jn.", fullName: "Pt. DD Upadhyaya Jn." },
  mgs: { rail: "MGS", flight: null, name: "Mughal Sarai Jn.", fullName: "Mughal Sarai Jn." },
  katni: { rail: "KTE", flight: null, name: "Katni", fullName: "Katni" },
  itarsi: { rail: "ET", flight: null, name: "Itarsi", fullName: "Itarsi" },
  jhansi: { rail: "JHS", flight: null, name: "Jhansi", fullName: "Jhansi" },
  mathura: { rail: "MTJ", flight: null, name: "Mathura", fullName: "Mathura" },
  gwalior: { rail: "GWL", flight: "GWL", name: "Gwalior", fullName: "Gwalior" },
  kalyan: { rail: "KYN", flight: null, name: "Kalyan", fullName: "Kalyan" },
  kharagpur: { rail: "KGP", flight: null, name: "Kharagpur", fullName: "Kharagpur" },
  vijayawada: { rail: "BZA", flight: "VGA", name: "Vijayawada", fullName: "Vijayawada" },
  shoranur: { rail: "SRR", flight: null, name: "Shoranur", fullName: "Shoranur" },
  jolarpettai: { rail: "JTJ", flight: null, name: "Jolarpettai", fullName: "Jolarpettai" },
};

// Hub stations used for breakpoint logic
const MAJOR_HUBS = [
  { rail: "NDLS", name: "New Delhi", region: "north" },
  { rail: "HWH", name: "Howrah", region: "east" },
  { rail: "CSMT", name: "Mumbai CST", region: "west" },
  { rail: "MAS", name: "Chennai", region: "south" },
  { rail: "NGP", name: "Nagpur", region: "central" },
  { rail: "SC", name: "Secunderabad", region: "south_central" },
  { rail: "BZA", name: "Vijayawada", region: "south_east" },
  { rail: "SBC", name: "Bangalore", region: "south" },
  { rail: "ALD", name: "Prayagraj", region: "north_east" },
  { rail: "MGS", name: "Mughal Sarai", region: "north_east" },
  { rail: "DDU", name: "DDU Jn.", region: "north_east" },
  { rail: "BSB", name: "Varanasi", region: "north_east" },
  { rail: "PNBE", name: "Patna", region: "east" },
  { rail: "KGP", name: "Kharagpur", region: "east" },
  { rail: "GHY", name: "Guwahati", region: "north_east_india" },
  { rail: "BPL", name: "Bhopal", region: "central" },
  { rail: "ET", name: "Itarsi", region: "central" },
  { rail: "KTE", name: "Katni", region: "central" },
  { rail: "JHS", name: "Jhansi", region: "north_central" },
  { rail: "ADI", name: "Ahmedabad", region: "west" },
  { rail: "BRC", name: "Vadodara", region: "west" },
  { rail: "ST", name: "Surat", region: "west" },
  { rail: "LKO", name: "Lucknow", region: "north" },
  { rail: "CNB", name: "Kanpur", region: "north" },
  { rail: "MTJ", name: "Mathura", region: "north" },
];

// Suggest candidate hubs between two station codes
function suggestHubs(sourceCode, destCode) {
  // Simple heuristic: return geographically intermediate hubs
  // In production, this would use actual geographic coordinates
  const hubCandidates = MAJOR_HUBS.filter(
    (h) => h.rail !== sourceCode && h.rail !== destCode
  );
  // Return top 4 candidate hubs for searching
  return hubCandidates.slice(0, 4);
}

function resolveCity(cityName) {
  if (!cityName) return null;
  const normalized = cityName.toLowerCase().trim();

  // Direct match
  if (CITY_CODES[normalized]) return CITY_CODES[normalized];

  // Partial match
  for (const [key, value] of Object.entries(CITY_CODES)) {
    if (key.includes(normalized) || normalized.includes(key)) {
      return value;
    }
  }

  // Try matching by rail code directly
  for (const [key, value] of Object.entries(CITY_CODES)) {
    if (value.rail && value.rail.toLowerCase() === normalized) {
      return value;
    }
    if (value.flight && value.flight.toLowerCase() === normalized) {
      return value;
    }
  }

  return null;
}

function getAllCities() {
  const seen = new Set();
  return Object.values(CITY_CODES).filter((c) => {
    if (seen.has(c.name)) return false;
    seen.add(c.name);
    return true;
  });
}

module.exports = { resolveCity, suggestHubs, MAJOR_HUBS, getAllCities };
