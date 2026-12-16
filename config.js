// Site settings. Change these without touching the rest of the code.
window.SITE_CONFIG = {
  // Cost estimates used in the price math (yearly, as a share of home price).
  propertyTaxRate: 0.022, // about 2.2% a year, typical for Cuyahoga County
  insuranceRate: 0.004,   // about 0.4% a year

  // USDA loan rules.
  housingRatio: 0.29,     // house payment up to 29% of income
  totalDebtRatio: 0.41,   // house payment plus all debts up to 41% of income
  usdaUpfrontFee: 0.01,   // 1% guarantee fee, added to the loan
  usdaAnnualFee: 0.0035,  // 0.35% yearly fee, paid monthly
  loanYears: 30,
  maxHomePrice: 324700,  // USDA Direct area loan limit (Lake, Geauga, Ashtabula and most Ohio counties, effective 2-10-2026)

  // USDA check: Census turns the address into a map point, USDA's map says if
  // that point is inside an area that is NOT eligible.
  censusGeocoderUrl: "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress",
  usdaIneligibleLayerUrl: "https://rdgdwe.sc.egov.usda.gov/arcgis/rest/services/Eligibility/Eligibility/MapServer/4"
};
