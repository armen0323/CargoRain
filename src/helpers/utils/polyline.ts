// Decodes a Google-style encoded polyline into [lng, lat] pairs (GeoJSON order).
// The geo API encodes with precision 6, so the default factor is 1e6 — not the usual 1e5.
export const decodePolyline = (
  encoded: string,
  precision = 6,
): [number, number][] => {
  const factor = 10 ** precision;
  const coordinates: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  const nextValue = () => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    lat += nextValue();
    lng += nextValue();
    coordinates.push([lng / factor, lat / factor]);
  }
  return coordinates;
};
