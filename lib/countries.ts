export const destinationCountries = [
  "Antigua and Barbuda",
  "Argentina",
  "Bahamas",
  "Barbados",
  "Belize",
  "Bolivia",
  "Brazil",
  "Cayman Islands",
  "Chile",
  "Colombia",
  "Costa Rica",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "El Salvador",
  "Grenada",
  "Guatemala",
  "Guyana",
  "Haiti",
  "Honduras",
  "Jamaica",
  "Mexico",
  "Nicaragua",
  "Panama",
  "Paraguay",
  "Peru",
  "Puerto Rico",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Suriname",
  "Trinidad and Tobago",
  "Turks and Caicos",
  "Uruguay",
  "Venezuela",
  "Other",
] as const;

export const popularDestinations = [
  "Mexico",
  "Colombia",
  "Chile",
  "Peru",
  "Dominican Republic",
  "Panama",
  "Ecuador",
  "Guatemala",
  "Costa Rica",
  "Jamaica",
  "Bahamas",
  "Trinidad and Tobago",
] as const;

/** Countries that drive on the left, so right-hand-drive vehicles are listed first. */
export const rhdDestinations = new Set<string>([
  "Antigua and Barbuda",
  "Bahamas",
  "Barbados",
  "Cayman Islands",
  "Dominica",
  "Grenada",
  "Guyana",
  "Jamaica",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Vincent and the Grenadines",
  "Suriname",
  "Trinidad and Tobago",
  "Turks and Caicos",
]);

export function prefersRhd(country: string) {
  return rhdDestinations.has(country);
}

export function isDestinationCountry(value: string) {
  return (destinationCountries as readonly string[]).includes(value);
}
