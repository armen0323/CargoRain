"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { geoService } from "@/services/geo.service";
import { useSettingsStore } from "@/store/settings.store";

const DEBOUNCE_MS = 300;
// Never show more than this many suggestions
export const MAX_SUGGESTIONS = 10;

// A search result in the shape the cargo API takes, plus its parts for display
export type PlaceSuggestion = PlaceLocation & {
  title: string; // settlement name
  subtitle: string; // region, country
};

export const geoPlaceToLocation = (place: GeoPlace, address = place.label): PlaceLocation => ({
  lat: place.lat,
  lng: place.lng,
  place_id: place.geoPlaceId,
  address,
});

const toSuggestion = (place: GeoPlace): PlaceSuggestion => ({
  ...geoPlaceToLocation(place),
  title: place.settlementName || place.label,
  subtitle: [place.regionName, place.countryName].filter((part) => part && part !== place.settlementName).join(", "),
});

// Settlement search as you type (GET /geo/search), debounced ~300 ms
// (mobile: components/select-location/useSearchAddress.ts)
export default function useSearchAddress() {
  const locale = useSettingsStore((s) => s.locale);
  const [inputText, setInputText] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(inputText.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [inputText]);

  const { data, isFetching, error } = useQuery<GeoPlace[], ApiError>({
    // Names come back in the request language, so it's part of the key
    queryKey: ["geo", "search", query, locale],
    queryFn: ({ signal }) => geoService.search(query, MAX_SUGGESTIONS, signal),
    enabled: query.length > 0,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const predictions: PlaceSuggestion[] = query.length > 0 ? (data ?? []).slice(0, MAX_SUGGESTIONS).map(toSuggestion) : [];

  return {
    inputText,
    onInputChange: setInputText,
    predictions,
    hasQuery: inputText.trim().length > 0,
    // Still typing, or waiting for the server
    isSearching: isFetching || inputText.trim() !== query,
    error: error ?? undefined,
    reset: () => {
      setInputText("");
      setQuery("");
    },
  };
}
