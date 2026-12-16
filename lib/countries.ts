export const destinationCountries = [
  "Argentina",
  "Bahamas",
  "Barbados",
  "Belize",
  "Bolivia",
  "Brazil",
  "Chile",
  "Colombia",
  "Costa Rica",
  "Dominican Republic",
  "Ecuador",
  "El Salvador",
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
  "Suriname",
  "Trinidad and Tobago",
  "Uruguay",
  "Venezuela",
  "Other",
] as const;

export function isDestinationCountry(value: string) {
  return (destinationCountries as readonly string[]).includes(value);
}
