// Descarcarea unei melodii gratuite (Openverse / Jamendo) ca fisier, cu textul de mentionat.

export const LICENSE_NAMES = { cc0: 'CC0 (liber)', pdm: 'Domeniu public', by: 'CC BY', 'by-sa': 'CC BY-SA' };

export function needsCredit(license) {
  return license !== 'cc0' && license !== 'pdm';
}

/** Intoarce { file, credit } (credit = null daca nu trebuie mentionat autorul). */
export async function downloadTrack(r) {
  const res = await fetch(r.url);
  if (!res.ok) throw new Error(res.status);
  const blob = await res.blob();
  const name = `${r.title} – ${r.creator || 'necunoscut'}.mp3`;
  const file = new File([blob], name, { type: blob.type || 'audio/mpeg' });
  const credit = needsCredit(r.license)
    ? `Muzică: „${r.title}” de ${r.creator || 'necunoscut'} (${(LICENSE_NAMES[r.license] || r.license.toUpperCase())} ${r.license_version || ''}) ${r.foreign_landing_url || ''}`.replace(/\s+/g, ' ').trim()
    : null;
  return { file, credit };
}
