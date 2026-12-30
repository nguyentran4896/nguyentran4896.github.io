export function formatDate(d: string, locale = "en-US") {
  if (!d) return ""
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return d
  return date.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" })
}
