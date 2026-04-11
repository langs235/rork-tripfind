/**
 * Fallback booking URL builders.
 * Used when n8n does not return explicit transport_booking_url / stay_booking_url.
 */

export function buildFlightSearchUrl(params: {
  destinationName: string;
  destinationCountry: string;
  departureAirport?: string;
  startDate?: string;
}): string {
  const { destinationName, destinationCountry, departureAirport } = params;

  // Google search shows the Flights widget at the top — works with any city name
  let q = `flights to ${destinationName} ${destinationCountry}`;
  if (departureAirport) q = `flights from ${departureAirport} to ${destinationName} ${destinationCountry}`;

  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function buildHotelSearchUrl(params: {
  destinationName: string;
  destinationCountry: string;
  startDate?: string;
  endDate?: string;
  adults?: number;
}): string {
  const { destinationName, destinationCountry, startDate, endDate, adults = 1 } = params;

  const ss = encodeURIComponent(`${destinationName}, ${destinationCountry}`);
  let url = `https://www.booking.com/searchresults.html?ss=${ss}&no_rooms=1&group_adults=${adults}`;

  if (startDate) url += `&checkin=${startDate.slice(0, 10)}`;
  if (endDate)   url += `&checkout=${endDate.slice(0, 10)}`;

  return url;
}
