const dateFmt = new Intl.DateTimeFormat("sv-SE", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat("sv-SE", { month: "long", year: "numeric", timeZone: "UTC" });

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(`${iso}T12:00:00Z`)).replace(".", "");
}

export function formatMonth(iso: string): string {
  return monthFmt.format(new Date(`${iso}T12:00:00Z`));
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString("sv-SE");
}
