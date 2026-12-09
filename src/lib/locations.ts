/** Used ONLY to keep suggestions working if /locations is empty or unreachable. The API list always wins. */
export const FALLBACK_LOCATIONS = ["Nairobi", "Nakuru", "Naivasha", "Nyeri", "Nanyuki", "Narok", "Nandi Hills", "Njoro", "Mombasa", "Kisumu", "Eldoret", "Thika", "Meru", "Embu", "Machakos", "Kitale", "Kakamega", "Kericho", "Bungoma", "Busia", "Kisii", "Migori", "Garissa", "Malindi", "Voi", "Nyahururu", "Karatina", "Isiolo", "Kitui", "Naro Moru"];

export function rankMatches(all: string[], q: string, limit = 8) {
  const s = q.trim().toLowerCase();
  if (!s) return all.slice(0, limit);
  const starts = all.filter((l) => l.toLowerCase().startsWith(s));
  const words = all.filter((l) => !l.toLowerCase().startsWith(s) && l.toLowerCase().split(/\s+/).some((w) => w.startsWith(s)));
  const contains = all.filter((l) => !starts.includes(l) && !words.includes(l) && l.toLowerCase().includes(s));
  return [...starts, ...words, ...contains].slice(0, limit);
}
