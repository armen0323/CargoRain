// A settlement from GET /geo/search or /geo/reverse; names come in the request language
interface GeoPlace {
  geoPlaceId: string; // sent as `place_id` when adding a load
  lat: number;
  lng: number;
  label: string; // "Gyumri, Shirak, Armenia"
  settlementName: string;
  placeType?: string; // city | town | village | hamlet
  regionName?: string | null;
  regionId?: string | null;
  countryCode?: string | null;
  countryName?: string | null;
  timezone?: string | null;
  population?: number | null;
}

interface GeoSearchResponse {
  results: GeoPlace[];
  dataVersion?: string | null;
}

// `result` is null when there's no settlement within 30 km of the tapped point
interface GeoReverseResponse {
  result: GeoPlace | null;
  distanceM: number | null;
  point?: {
    regionName?: string | null;
    countryCode?: string | null;
    countryName?: string | null;
    timezone?: string | null;
  };
}

interface GeoPoint {
  lat: number;
  lng: number;
}

// POST /geo/route — truck route along roads. `geometry` is an encoded polyline, precision 6.
// status "no_route": distance, duration and geometry are null
interface GeoRoute {
  status: "ok" | "no_route";
  distanceM: number | null;
  durationS: number | null;
  geometry: string | null;
}
