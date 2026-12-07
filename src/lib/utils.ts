/** Egypt mobile → tel:+20… href */
export function telEgyptHref(phone: string) {
  const digits = phone.replace(/\s+/g, "");
  const body = digits.startsWith("0") ? digits.slice(1) : digits;
  return `tel:+20${body}`;
}

/** Openable Maps link (skips embed URLs which only work inside iframes) */
export function mapsHref(address: string, mapUrl?: string | null) {
  if (mapUrl && !mapUrl.includes("/maps/embed")) return mapUrl;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
