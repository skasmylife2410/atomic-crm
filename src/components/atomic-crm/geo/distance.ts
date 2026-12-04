import { NEARBY_ZIPS } from "./nearbyZips";

const EARTH_RADIUS_MILES = 3958.8;

const centroids = new Map(
  NEARBY_ZIPS.map(([zip, lat, lng]) => [zip, { lat, lng }] as const),
);

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Five-digit ZIP from "60638", "60638-1234" or " 60638 "; undefined otherwise. */
export const normalizeZip = (zip?: string | null): string | undefined =>
  zip?.trim().match(/^\d{5}/)?.[0];

/** Great-circle miles between two ZIP centroids; undefined when either is unknown. */
export const milesBetweenZips = (
  a?: string | null,
  b?: string | null,
): number | undefined => {
  const from = centroids.get(normalizeZip(a) ?? "");
  const to = centroids.get(normalizeZip(b) ?? "");
  if (!from || !to) return undefined;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
};

/** Radius choices offered in the filters, in miles. */
export const DISTANCE_PRESETS = [2, 5, 10, 20] as const;

/** Every known ZIP whose centroid is within `miles` of `from`, `from` included. */
export const zipsWithin = (miles: number, from: string): string[] =>
  NEARBY_ZIPS.flatMap(([zip]) =>
    (milesBetweenZips(from, zip) ?? Infinity) <= miles ? [zip] : [],
  );

/** PostgREST `@in` value for the ZIPs within `miles` of `from`. */
export const zipsWithinFilter = (miles: number, from: string): string =>
  `(${zipsWithin(miles, from).join(",")})`;
