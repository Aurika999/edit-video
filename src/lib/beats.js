// Gaseste ritmul unei melodii (bataile tobei), ca efectele sa vina "pe beat",
// si momentul in care melodia "porneste tare" (ca la clipurile de pe TikTok).
//
// Pe scurt: pastram doar basii (toba mare), masuram cat de tare e sunetul la fiecare
// ~12 ms, vedem din cat in cat se repeta loviturile (tempo) si unde cad (faza).

const HOP = 512; // esantioane intre doua masuratori
const MAX_SECONDS = 120; // analizam doar primele 2 minute (destul si mai rapid)

/** Intoarce { bpm, period, phase, drop } in secunde din melodie, sau null daca nu se poate. */
export async function detectBeats(file) {
  try {
    const data = await file.arrayBuffer();
    const tmp = new OfflineAudioContext(1, 1, 22050);
    const full = await tmp.decodeAudioData(data);
    const sr = 22050;
    const len = Math.min(full.length, Math.floor(full.sampleRate * MAX_SECONDS));
    const secs = len / full.sampleRate;

    // Doar basii, pe un singur canal, la 22 kHz.
    const off = new OfflineAudioContext(1, Math.ceil(secs * sr), sr);
    const src = off.createBufferSource();
    src.buffer = full;
    const lp = off.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 160;
    src.connect(lp).connect(off.destination);
    src.start();
    const bass = (await off.startRendering()).getChannelData(0);

    // Cat de tare e fiecare bucata mica (energie) si cat creste fata de cea dinainte (lovitura).
    const n = Math.floor(bass.length / HOP);
    const energy = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = i * HOP, e = j + HOP; j < e; j++) s += bass[j] * bass[j];
      energy[i] = Math.log1p(1000 * Math.sqrt(s / HOP));
    }
    const onset = new Float32Array(n);
    for (let i = 1; i < n; i++) onset[i] = Math.max(0, energy[i] - energy[i - 1]);

    const fps = sr / HOP;
    // Tempo: din cat in cat se repeta loviturile (intre 75 si 175 de batai pe minut),
    // preferand tempo-urile obisnuite (in jur de 120).
    let best = 0, bestLag = 0;
    const minLag = Math.floor((60 / 175) * fps), maxLag = Math.ceil((60 / 75) * fps);
    const score = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) {
      let s = 0;
      for (let i = lag; i < n; i++) s += onset[i] * onset[i - lag];
      score[lag] = s / (n - lag);
    }
    for (let lag = minLag; lag <= maxLag; lag++) {
      const bpm = (60 * fps) / lag;
      const w = Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.6) ** 2);
      if (score[lag] * w > best) { best = score[lag] * w; bestLag = lag; }
    }
    if (!bestLag || best <= 0) return null;
    // Tempo-ul exact si faza (unde cad bataile) le cautam impreuna, foarte fin:
    // o mica greseala de tempo s-ar aduna de-a lungul melodiei.
    let lagF = bestLag, bestP = 0, bestSum = -1;
    for (let L = bestLag - 1; L <= bestLag + 1; L += 0.01) {
      for (let p = 0; p < L; p += 0.5) {
        let s = 0;
        for (let k = p; k < n - 1; k += L) {
          const i = Math.floor(k), f = k - i;
          s += onset[i] * (1 - f) + onset[i + 1] * f;
        }
        if (s > bestSum) { bestSum = s; lagF = L; bestP = p; }
      }
    }
    const period = lagF / fps, phase = bestP / fps;

    // "Drop"-ul: prima bataie de unde melodia e aproape la volumul maxim timp de cateva secunde.
    const win = Math.round(4 * fps);
    const smooth = new Float32Array(n);
    let run = 0;
    for (let i = 0; i < n; i++) {
      run += energy[i] - (i >= win ? energy[i - win] : 0);
      smooth[i] = run / Math.min(i + 1, win);
    }
    let max = 0;
    for (let i = win; i < n; i++) max = Math.max(max, smooth[i]);
    let drop = 0;
    for (let i = win; i < n; i++) if (smooth[i] >= 0.9 * max) { drop = (i - win) / fps; break; }
    // aliniat la o bataie si nu prea tarziu (sa ramana melodie destula)
    drop = Math.max(0, phase + Math.round((drop - phase) / period) * period);
    if (drop > full.duration - 20) drop = 0;

    return { bpm: Math.round(60 / period), period, phase, drop };
  } catch {
    return null;
  }
}

/** Unde e momentul t din melodie fata de batai: { since, index } (secunde de la ultima bataie). */
export function beatAt(beat, songT) {
  const k = Math.floor((songT - beat.phase) / beat.period);
  return { since: songT - (beat.phase + k * beat.period), index: k };
}
