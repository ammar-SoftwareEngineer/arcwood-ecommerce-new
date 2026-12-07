/** Egypt mobile → tel:+20… href */
export function telEgyptHref(phone: string) {
  const digits = phone.replace(/\s+/g, "");
  const body = digits.startsWith("0") ? digits.slice(1) : digits;
  return `tel:+20${body}`;
}
