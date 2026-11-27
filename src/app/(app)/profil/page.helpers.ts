/** "studenoga 2026." (genitive month, as Croatian dates need after "od"). */
export function memberSince(iso: string) {
  const parts = new Intl.DateTimeFormat('hr', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zagreb' }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('month')} ${get('year')}.`;
}
