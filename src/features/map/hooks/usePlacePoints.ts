import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { useMemo } from "react";
import { geoService } from "@/services/geo.service";

// A place as board lists send it: named, without coordinates
export interface NamedPlace {
  place_id?: string;
  address: string;
  settlement?: string | null;
  region?: string | null;
  countryCode?: string | null;
}

const SEARCH_LIMIT = 10;

const placeName = (place: NamedPlace) => (place.settlement || place.address.split(",")[0]).trim();

// The same settlement gets the same id, so its posts share one pin and one request
export const getPlaceId = (place: NamedPlace) => place.place_id || [placeName(place), place.region, place.countryCode].join("|");

// Only a settlement that is surely the same one: by id, else by its name within the country.
// A wrong pin is worse than none
const findPoint = async (place: NamedPlace, signal: AbortSignal): Promise<GeoPoint | null> => {
  const name = placeName(place);
  if (!name) return null;
  const results = await geoService.search(name, SEARCH_LIMIT, signal);
  const named = results.filter((r) => r.settlementName === name && (!place.countryCode || r.countryCode === place.countryCode));
  const match = results.find((r) => r.geoPlaceId === place.place_id) ?? named.find((r) => r.regionName === place.region) ?? named[0];
  return match ? { lat: match.lat, lng: match.lng } : null;
};

const combine = (results: UseQueryResult<GeoPoint | null>[]) => ({ points: results.map((r) => r.data), isPending: results.some((r) => r.isPending) });

// Board lists don't send coordinates yet, so each settlement is looked up once (GET /geo/search)
// and kept for the session. Not the post's details: opening those counts as a view
export const usePlacePoints = (places: NamedPlace[]) => {
  const unique = useMemo(() => [...new Map(places.map((place) => [getPlaceId(place), place])).entries()], [places]);
  const { points, isPending } = useQueries({
    queries: unique.map(([id, place]) => ({
      queryKey: ["geo", "place-point", id],
      queryFn: ({ signal }: { signal: AbortSignal }) => findPoint(place, signal),
      staleTime: Infinity,
      gcTime: 60 * 60 * 1000,
      retry: 1,
    })),
    combine,
  });
  const byId = useMemo(() => new Map(unique.map(([id], index) => [id, points[index] ?? null])), [unique, points]);
  return { byId, isPending };
};
