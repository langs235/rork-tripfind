// Timing Validator — pure deterministic logic, no AI.
// Verifies that every proposed outbound journey is physically possible
// given real-world check-in deadlines, layover minimums, and user preferences.
// A bundle that fails validation is discarded before reaching the user.

// ── Constants ──────────────────────────────────────────────────────────────────

export const TIMING_BUFFERS = {
  INTERNATIONAL_CHECKIN_CLOSE_MINUTES: 120,
  DOMESTIC_CHECKIN_CLOSE_MINUTES: 60,
  AIRPORT_SAFETY_BUFFER_MINUTES: 30,
  BAGGAGE_CLAIM_MINUTES: 30,
  CUSTOMS_MINUTES: 20,
  MIN_LAYOVER_DOMESTIC_MINUTES: 45,
  MIN_LAYOVER_INTERNATIONAL_MINUTES: 90,
  WALK_TO_STOP_BUFFER_MINUTES: 10,
  STATION_BUFFER_MINUTES: 15,
  STANDARD_CHECKIN_HOUR: 15,
  STANDARD_CHECKOUT_HOUR: 11,
  OVERNIGHT_REQUIRED_HOUR: 5,
} as const;

// ── Enums ──────────────────────────────────────────────────────────────────────

export type SegmentType = 'ground' | 'flight' | 'walking' | 'wait';
export type TransportMode = 'bus' | 'train' | 'shuttle' | 'walk' | 'flight' | 'ferry' | 'taxi';
export type FlightType = 'domestic' | 'international';

export type TimingErrorCode =
  | 'MISSED_FLIGHT_CHECKIN'
  | 'IMPOSSIBLE_LAYOVER'
  | 'GROUND_TRANSPORT_TOO_LATE'
  | 'IMPOSSIBLE_GROUND_CONNECTION'
  | 'OVERNIGHT_REQUIRED_NOT_ALLOWED'
  | 'NO_SEGMENTS';

export type TimingWarningCode =
  | 'TIGHT_CHECKIN'
  | 'TIGHT_LAYOVER'
  | 'TIGHT_GROUND_CONNECTION'
  | 'EARLY_MORNING_DEPARTURE'
  | 'OVERNIGHT_SUGGESTED'
  | 'LATE_HOTEL_ARRIVAL'
  | 'EARLY_HOTEL_ARRIVAL'
  | 'LONG_TOTAL_JOURNEY'
  | 'ESTIMATED_SEGMENTS'
  | 'RETURN_JOURNEY_NOT_VALIDATED';

// ── Segment types ──────────────────────────────────────────────────────────────

export interface TimingSegment {
  segment_number: number;
  type: SegmentType;
  mode: TransportMode;
  from: string;
  to: string;
  departure_datetime: string;  // MUST include UTC offset: "2026-07-10T09:30:00+02:00"
  arrival_datetime: string;
  duration_minutes: number;
  is_estimated?: boolean;
}

export interface FlightSegment extends TimingSegment {
  type: 'flight';
  flight_number: string;
  from_iata: string;
  to_iata: string;
  from_country: string;
  to_country: string;
  flight_type: FlightType;
}

// ── Journey ────────────────────────────────────────────────────────────────────

export interface JourneyTimeline {
  journey_date: string;
  origin_name: string;
  destination_name: string;
  hotel_name: string;
  segments: TimingSegment[];
  is_multi_city?: boolean;
  city_legs?: CityLeg[];
}

export interface CityLeg {
  city_name: string;
  segments: TimingSegment[];
}

// ── User preferences relevant to timing ───────────────────────────────────────

export interface UserTimingPreferences {
  overnight_ok: boolean;
  avoid_early_flights: boolean;
  max_travel_hours: number | null;
  mobility: string;
}

// ── Validation result types ────────────────────────────────────────────────────

export interface TimingError {
  code: TimingErrorCode;
  message: string;
  segment_number?: number;
  minutes_short?: number;
  suggested_fix?: string;
}

export interface TimingWarning {
  code: TimingWarningCode;
  message: string;
  segment_number?: number;
}

export interface TimingValidationResult {
  is_valid: boolean;
  errors: TimingError[];
  warnings: TimingWarning[];
  must_leave_origin_by: string;
  arrives_airport_by: string;
  arrives_hotel_by: string;
  total_journey_duration_minutes: number;
  requires_overnight_before_flight: boolean;
  overnight_location?: string;
}

// ── Internal overnight result ──────────────────────────────────────────────────

interface OvernightResult {
  requires_overnight: boolean;
  overnight_location?: string;
  errors: TimingError[];
  warnings: TimingWarning[];
}

// ── Main entry point ───────────────────────────────────────────────────────────

export function validateJourneyTiming(
  journey: JourneyTimeline,
  userPreferences: UserTimingPreferences,
): TimingValidationResult {
  const errors: TimingError[] = [];
  const warnings: TimingWarning[] = [];

  const sortedSegments = [...journey.segments].sort(
    (a, b) => new Date(a.departure_datetime).getTime() - new Date(b.departure_datetime).getTime(),
  );

  if (sortedSegments.length === 0) {
    return {
      is_valid: false,
      errors: [{
        code: 'NO_SEGMENTS',
        message: 'Journey has no segments. Cannot validate timing.',
        suggested_fix: 'Ensure the route planner has generated at least one transport segment.',
      }],
      warnings: [],
      must_leave_origin_by: '??:??',
      arrives_airport_by: '??:??',
      arrives_hotel_by: '??:??',
      total_journey_duration_minutes: 0,
      requires_overnight_before_flight: false,
    };
  }

  const checkinResult = validateFlightCheckin(sortedSegments);
  const layoverResult = validateLayovers(sortedSegments);
  const groundResult = validateGroundConnections(sortedSegments);
  const overnightResult = checkOvernightRequirement(sortedSegments, userPreferences);
  const hotelResult = validateHotelArrival(sortedSegments);
  const generalWarnings = checkGeneralWarnings(sortedSegments, userPreferences);

  errors.push(
    ...checkinResult.errors,
    ...layoverResult.errors,
    ...groundResult.errors,
    ...overnightResult.errors,
    ...hotelResult.errors,
  );
  warnings.push(
    ...checkinResult.warnings,
    ...layoverResult.warnings,
    ...groundResult.warnings,
    ...overnightResult.warnings,
    ...hotelResult.warnings,
    ...generalWarnings,
  );

  warnings.push({
    code: 'RETURN_JOURNEY_NOT_VALIDATED',
    message: 'Only the outbound journey is validated here. Return journey timing should be validated separately.',
  });

  const firstSegment = sortedSegments[0];
  const lastSegment = sortedSegments[sortedSegments.length - 1];

  return {
    is_valid: errors.length === 0,
    errors,
    warnings,
    must_leave_origin_by: formatLocalTime(firstSegment.departure_datetime),
    arrives_airport_by: getAirportArrivalTime(sortedSegments),
    arrives_hotel_by: formatLocalTime(lastSegment.arrival_datetime),
    total_journey_duration_minutes: calculateTotalJourneyMinutes(sortedSegments),
    requires_overnight_before_flight: overnightResult.requires_overnight,
    overnight_location: overnightResult.overnight_location,
  };
}

// ── Check 1: Flight check-in ───────────────────────────────────────────────────

function validateFlightCheckin(
  segments: TimingSegment[],
): { errors: TimingError[]; warnings: TimingWarning[] } {
  const errors: TimingError[] = [];
  const warnings: TimingWarning[] = [];

  const flightSegments = segments.filter((s) => s.type === 'flight') as FlightSegment[];
  if (flightSegments.length === 0) return { errors, warnings };

  const outboundFlight = flightSegments[0];
  const flightDeparture = new Date(outboundFlight.departure_datetime);

  const checkinDeadlineMinutes = outboundFlight.flight_type === 'domestic'
    ? TIMING_BUFFERS.DOMESTIC_CHECKIN_CLOSE_MINUTES
    : TIMING_BUFFERS.INTERNATIONAL_CHECKIN_CLOSE_MINUTES;

  const mustArriveAtAirportBy = new Date(
    flightDeparture.getTime() -
    (checkinDeadlineMinutes + TIMING_BUFFERS.AIRPORT_SAFETY_BUFFER_MINUTES) * 60 * 1000,
  );

  const groundBeforeFlight = segments.filter((s) =>
    (s.type === 'ground' || s.type === 'walking') &&
    new Date(s.arrival_datetime).getTime() <= flightDeparture.getTime()
  );

  if (groundBeforeFlight.length === 0) return { errors, warnings };

  const lastGround = groundBeforeFlight[groundBeforeFlight.length - 1];
  const userArrivesAtAirport = new Date(lastGround.arrival_datetime);

  const minutesBeforeDeadline = Math.floor(
    (mustArriveAtAirportBy.getTime() - userArrivesAtAirport.getTime()) / 60000,
  );

  if (minutesBeforeDeadline < 0) {
    errors.push({
      code: 'MISSED_FLIGHT_CHECKIN',
      message: `Arriving at airport at ${formatLocalTime(lastGround.arrival_datetime)} but check-in deadline is ${formatLocalTime(mustArriveAtAirportBy.toISOString())}. ${Math.abs(minutesBeforeDeadline)} minutes too late.`,
      segment_number: lastGround.segment_number,
      minutes_short: Math.abs(minutesBeforeDeadline),
      suggested_fix: 'Take an earlier connection or choose a later flight departure.',
    });
  } else if (minutesBeforeDeadline < 20) {
    warnings.push({
      code: 'TIGHT_CHECKIN',
      message: `Only ${minutesBeforeDeadline} minutes between airport arrival and check-in deadline. Very tight.`,
      segment_number: lastGround.segment_number,
    });
  }

  return { errors, warnings };
}

// ── Check 2: Layovers ──────────────────────────────────────────────────────────

function validateLayovers(
  segments: TimingSegment[],
): { errors: TimingError[]; warnings: TimingWarning[] } {
  const errors: TimingError[] = [];
  const warnings: TimingWarning[] = [];

  const flightSegments = segments.filter((s) => s.type === 'flight') as FlightSegment[];

  for (let i = 0; i < flightSegments.length - 1; i++) {
    const arriving = flightSegments[i];
    const departing = flightSegments[i + 1];

    const landingTime = new Date(arriving.arrival_datetime);
    const nextDeparture = new Date(departing.departure_datetime);
    const layoverMinutes = Math.floor((nextDeparture.getTime() - landingTime.getTime()) / 60000);

    const isInternational =
      !arriving.to_country ||
      !departing.from_country ||
      arriving.from_country !== departing.to_country ||
      arriving.to_country !== departing.from_country;

    const minLayover = isInternational
      ? TIMING_BUFFERS.MIN_LAYOVER_INTERNATIONAL_MINUTES
      : TIMING_BUFFERS.MIN_LAYOVER_DOMESTIC_MINUTES;

    const layoverAirport = arriving.to_iata;

    if (layoverMinutes < minLayover) {
      errors.push({
        code: 'IMPOSSIBLE_LAYOVER',
        message: `Layover at ${layoverAirport} is ${layoverMinutes} min but minimum required is ${minLayover} min (${isInternational ? 'international' : 'domestic'}).`,
        segment_number: departing.segment_number,
        minutes_short: minLayover - layoverMinutes,
        suggested_fix: 'Choose a later connecting flight or a different routing.',
      });
    } else if (layoverMinutes < minLayover + 30) {
      warnings.push({
        code: 'TIGHT_LAYOVER',
        message: `Layover at ${layoverAirport} is ${layoverMinutes} min. Tight but meets the minimum of ${minLayover} min.`,
        segment_number: departing.segment_number,
      });
    }
  }

  return { errors, warnings };
}

// ── Check 3: Ground connections ────────────────────────────────────────────────

function validateGroundConnections(
  segments: TimingSegment[],
): { errors: TimingError[]; warnings: TimingWarning[] } {
  const errors: TimingError[] = [];
  const warnings: TimingWarning[] = [];

  for (let i = 0; i < segments.length - 1; i++) {
    const current = segments[i];
    const next = segments[i + 1];

    if (current.type !== 'ground' && current.type !== 'walking') continue;
    if (next.type === 'flight') continue; // handled by validateFlightCheckin

    const currentArrival = new Date(current.arrival_datetime);
    const nextDeparture = new Date(next.departure_datetime);
    const gapMinutes = Math.floor((nextDeparture.getTime() - currentArrival.getTime()) / 60000);

    if (gapMinutes <= 0) {
      errors.push({
        code: 'IMPOSSIBLE_GROUND_CONNECTION',
        message: `${current.mode} from ${current.from} arrives at ${formatLocalTime(current.arrival_datetime)} but next connection departs at ${formatLocalTime(next.departure_datetime)}. ${Math.abs(gapMinutes)} minutes overlap — physically impossible.`,
        segment_number: current.segment_number,
        minutes_short: Math.abs(gapMinutes) + TIMING_BUFFERS.STATION_BUFFER_MINUTES,
        suggested_fix: `Take an earlier ${current.mode} or find a different connection.`,
      });
    } else if (gapMinutes < TIMING_BUFFERS.STATION_BUFFER_MINUTES) {
      warnings.push({
        code: 'TIGHT_GROUND_CONNECTION',
        message: `Only ${gapMinutes} minutes between ${current.mode} arrival and next departure at ${next.from}. Very tight.`,
        segment_number: current.segment_number,
      });
    }
  }

  return { errors, warnings };
}

// ── Check 4: Overnight detection ───────────────────────────────────────────────

function checkOvernightRequirement(
  segments: TimingSegment[],
  userPreferences: UserTimingPreferences,
): OvernightResult {
  const errors: TimingError[] = [];
  const warnings: TimingWarning[] = [];

  if (segments.length === 0) return { requires_overnight: false, errors, warnings };

  const firstSegment = segments[0];
  const departureHour = new Date(firstSegment.departure_datetime).getHours();

  if (departureHour < TIMING_BUFFERS.OVERNIGHT_REQUIRED_HOUR) {
    if (!userPreferences.overnight_ok) {
      errors.push({
        code: 'OVERNIGHT_REQUIRED_NOT_ALLOWED',
        message: `This journey requires leaving at ${formatLocalTime(firstSegment.departure_datetime)}, which means overnight travel. Your preferences exclude overnight travel.`,
        segment_number: firstSegment.segment_number,
        suggested_fix: 'Choose a later flight or allow overnight travel in your preferences.',
      });
    } else {
      warnings.push({
        code: 'OVERNIGHT_SUGGESTED',
        message: `This journey requires leaving at ${formatLocalTime(firstSegment.departure_datetime)}. Consider staying near the departure point the night before.`,
        segment_number: firstSegment.segment_number,
      });
    }
    return {
      requires_overnight: true,
      overnight_location: firstSegment.from,
      errors,
      warnings,
    };
  }

  if (departureHour < 6 && userPreferences.avoid_early_flights) {
    warnings.push({
      code: 'EARLY_MORNING_DEPARTURE',
      message: `Departure at ${formatLocalTime(firstSegment.departure_datetime)} is early morning. You prefer to avoid early departures.`,
      segment_number: firstSegment.segment_number,
    });
  }

  return { requires_overnight: false, errors, warnings };
}

// ── Check 5: Hotel arrival ─────────────────────────────────────────────────────

function validateHotelArrival(
  segments: TimingSegment[],
): { errors: TimingError[]; warnings: TimingWarning[] } {
  const errors: TimingError[] = [];
  const warnings: TimingWarning[] = [];

  const lastSegment = segments[segments.length - 1];
  if (!lastSegment) return { errors, warnings };

  const hotelArrival = new Date(lastSegment.arrival_datetime);
  const hotelArrivalHour = hotelArrival.getHours();

  if (hotelArrivalHour < TIMING_BUFFERS.STANDARD_CHECKIN_HOUR) {
    warnings.push({
      code: 'EARLY_HOTEL_ARRIVAL',
      message: `Arriving at hotel at ${formatLocalTime(lastSegment.arrival_datetime)}, before standard check-in at ${TIMING_BUFFERS.STANDARD_CHECKIN_HOUR}:00. You may need to store luggage and wait.`,
    });
  }

  if (hotelArrivalHour >= 23) {
    warnings.push({
      code: 'LATE_HOTEL_ARRIVAL',
      message: `Arriving at hotel at ${formatLocalTime(lastSegment.arrival_datetime)}. Very late — confirm hotel allows late check-in.`,
    });
  }

  if (hotelArrivalHour >= 0 && hotelArrivalHour < 6) {
    const arrivalDateStr = hotelArrival.toISOString().slice(0, 10);
    const firstDateStr = new Date(segments[0].departure_datetime).toISOString().slice(0, 10);
    if (arrivalDateStr !== firstDateStr) {
      warnings.push({
        code: 'LATE_HOTEL_ARRIVAL',
        message: `Arriving at hotel after midnight (${formatLocalTime(lastSegment.arrival_datetime)}). This is the next calendar day — ensure your booking covers this night.`,
      });
    }
  }

  return { errors, warnings };
}

// ── Check 6: General warnings ──────────────────────────────────────────────────

function checkGeneralWarnings(
  segments: TimingSegment[],
  userPreferences: UserTimingPreferences,
): TimingWarning[] {
  const warnings: TimingWarning[] = [];

  const totalMinutes = calculateTotalJourneyMinutes(segments);

  if (userPreferences.max_travel_hours !== null && totalMinutes > userPreferences.max_travel_hours * 60) {
    warnings.push({
      code: 'LONG_TOTAL_JOURNEY',
      message: `Total journey time is ${Math.round(totalMinutes / 60)} hours, which exceeds your maximum of ${userPreferences.max_travel_hours} hours.`,
    });
  } else if (totalMinutes > 12 * 60) {
    warnings.push({
      code: 'LONG_TOTAL_JOURNEY',
      message: `Total journey time is ${Math.round(totalMinutes / 60)} hours. This is a long travel day.`,
    });
  }

  if (segments.some((s) => s.is_estimated)) {
    warnings.push({
      code: 'ESTIMATED_SEGMENTS',
      message: 'Some journey segments use estimated times. Verify exact schedules with local operators before booking.',
    });
  }

  return warnings;
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatLocalTime(isoDatetime: string): string {
  try {
    const match = isoDatetime.match(/T(\d{2}:\d{2})/);
    if (match) return match[1];
    return new Date(isoDatetime).toTimeString().slice(0, 5);
  } catch {
    return '??:??';
  }
}

function calculateTotalJourneyMinutes(segments: TimingSegment[]): number {
  if (segments.length === 0) return 0;
  const first = new Date(segments[0].departure_datetime);
  const last = new Date(segments[segments.length - 1].arrival_datetime);
  return Math.floor((last.getTime() - first.getTime()) / 60000);
}

function getAirportArrivalTime(segments: TimingSegment[]): string {
  const firstFlightIndex = segments.findIndex((s) => s.type === 'flight');
  if (firstFlightIndex <= 0) return '??:??';

  const lastGroundBeforeFlight = segments
    .slice(0, firstFlightIndex)
    .filter((s) => s.type === 'ground' || s.type === 'walking')
    .pop();

  if (!lastGroundBeforeFlight) return '??:??';
  return formatLocalTime(lastGroundBeforeFlight.arrival_datetime);
}

export function calculateRequiredDepartureTime(
  originToAirportMinutes: number,
  flightDepartureDatetime: string,
  flightType: FlightType,
): Date {
  const flightDeparture = new Date(flightDepartureDatetime);

  const checkinBuffer = flightType === 'domestic'
    ? TIMING_BUFFERS.DOMESTIC_CHECKIN_CLOSE_MINUTES
    : TIMING_BUFFERS.INTERNATIONAL_CHECKIN_CLOSE_MINUTES;

  const mustArriveAtAirportBy = new Date(
    flightDeparture.getTime() -
    (checkinBuffer + TIMING_BUFFERS.AIRPORT_SAFETY_BUFFER_MINUTES) * 60 * 1000,
  );

  return new Date(
    mustArriveAtAirportBy.getTime() -
    (originToAirportMinutes + TIMING_BUFFERS.WALK_TO_STOP_BUFFER_MINUTES) * 60 * 1000,
  );
}

export function isConnectionRealistic(
  arrivalDatetime: string,
  departureDatetime: string,
  connectionType: 'domestic' | 'international' | 'ground',
): boolean {
  const arrival = new Date(arrivalDatetime);
  const departure = new Date(departureDatetime);
  const gapMinutes = Math.floor((departure.getTime() - arrival.getTime()) / 60000);

  const minimums: Record<string, number> = {
    domestic: TIMING_BUFFERS.MIN_LAYOVER_DOMESTIC_MINUTES,
    international: TIMING_BUFFERS.MIN_LAYOVER_INTERNATIONAL_MINUTES,
    ground: TIMING_BUFFERS.STATION_BUFFER_MINUTES,
  };

  return gapMinutes > 0 && gapMinutes >= minimums[connectionType];
}

export function getEarliestHotelArrival(
  flightArrivalDatetime: string,
  airportToHotelMinutes: number,
  isInternational: boolean,
): Date {
  const landing = new Date(flightArrivalDatetime);

  const postLandingBuffer = isInternational
    ? TIMING_BUFFERS.BAGGAGE_CLAIM_MINUTES + TIMING_BUFFERS.CUSTOMS_MINUTES
    : TIMING_BUFFERS.BAGGAGE_CLAIM_MINUTES;

  return new Date(
    landing.getTime() + (postLandingBuffer + airportToHotelMinutes) * 60 * 1000,
  );
}
