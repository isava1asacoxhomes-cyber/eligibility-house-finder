// Site settings. Change these without touching the rest of the code.
window.SITE_CONFIG = {
  // Where the homes come from.
  // Leave as null to use the sample homes in data/sample-homes.json.
  // When the IDX feed is connected, this becomes the helper's web address.
  listingsUrl: null,

  // Cost estimates used in the price range math (yearly, as a share of home price).
  propertyTaxRate: 0.022, // about 2.2% a year, typical for Cuyahoga County
  insuranceRate: 0.004,   // about 0.4% a year
  pmiRate: 0.006,         // mortgage insurance when down payment is under 20%

  // Lender guidelines: housing cost up to 28% of income, all debts up to 36%.
  housingRatio: 0.28,
  totalDebtRatio: 0.36,
  loanYears: 30,

  // Homes up to this much over the max price show as "Stretch".
  stretchPercent: 0.10,

  // USDA check: Census turns the address into a map point, USDA's map says if
  // that point is inside an area that is NOT eligible.
  censusGeocoderUrl: "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress",
  usdaIneligibleLayerUrl: "https://rdgdwe.sc.egov.usda.gov/arcgis/rest/services/Eligibility/Eligibility/MapServer/4"
};
