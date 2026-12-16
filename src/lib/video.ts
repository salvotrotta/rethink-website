/**
 * Video del canale YouTube nazionale (youtube.com/@rethink_university) e
 * delle sedi, letti dai feed RSS pubblici: il canale nazionale e i canali
 * propri delle sedi (campo "youtubeCanale" in sedi.json) per /video e la
 * home; per la pagina di una sede, la sua playlist sul canale nazionale
 * (campo "youtube") e il suo canale. Niente chiavi né API a pagamento. Ogni feed contiene gli ultimi 15
 * video pubblici; quelli privati o non in elenco non ci sono, quindi non
 * compaiono sul sito. Una playlist che ha solo video così resta fuori.
 *
 * Privacy: come per gli eventi Luma, i feed li legge il server quando
 * rigenera la pagina e le miniature passano da next/image. Il browser di
 * chi visita contatta YouTube solo quando clicca un video, che si apre su
 * youtube.com: sul sito non incorporiamo il lettore.
 *
 * Se un feed non risponde la sua parte resta vuota e la pagina rimanda
 * al canale.
 */

import sedi from "@/data/sedi.json";

export const YOUTUBE_CANALE = "https://www.youtube.com/@rethink_university";
// ID del canale. Per ritrovarlo: nel sorgente della pagina del canale è il
// campo "externalId" (inizia con UC).
const CANALE_ID = "UC4f5lm-OOwMCMrtlwIT7NYA";

/**
 * Video da non mostrare anche se YouTube li mette nel feed (per esempio
 * una diretta di prova, o un video appena reso non in elenco che il feed
 * riporta ancora per un po'). L'ID è la parte dopo "v=" nell'indirizzo.
 */
const NASCOSTI = new Set([
  "HUv-2DZ43Fc", // "Live streaming di Rethink Italia": non in elenco
]);

/**
 * Ogni quanto (secondi) il sito rilegge i feed. Come per gli eventi, le
 * pagine che mostrano video ripetono questo valore in `revalidate`.
 */
export const AGGIORNAMENTO_VIDEO = 600;

export type Video = {
  id: string;
  titolo: string;
  /** ISO 8601 */
  pubblicato: string;
  url: string;
  miniatura: string;
};

const ENTITA: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function testo(valore: string): string {
  return valore
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ENTITA[e])
    .trim();
}

function campo(voce: string, tag: string): string | null {
  const m = voce.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  return m ? testo(m[1]) : null;
}

export function videoDaFeed(xml: string): Video[] {
  const video: Video[] = [];
  for (const [, voce] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = campo(voce, "yt:videoId");
    const titolo = campo(voce, "title");
    const pubblicato = campo(voce, "published");
    // Gli ID YouTube sono di 11 caratteri: scartiamo tutto il resto, così
    // nell'indirizzo della miniatura non può finire niente di strano.
    if (!id || !/^[\w-]{11}$/.test(id) || NASCOSTI.has(id) || !titolo || !pubblicato) continue;
    video.push({
      id,
      titolo,
      pubblicato,
      url: `https://www.youtube.com/watch?v=${id}`,
      // hqdefault esiste sempre (maxresdefault no); è 4:3 con le bande
      // nere, che la scheda in 16:9 taglia via con object-cover.
      miniatura: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }
  return video.sort((a, b) => b.pubblicato.localeCompare(a.pubblicato));
}

/** Testo del feed, o null se YouTube non risponde. */
async function feed(parametro: string): Promise<string | null> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?${parametro}`, {
      headers: { "User-Agent": "rethinkuni.it (sito Rethink)" },
      next: { revalidate: AGGIORNAMENTO_VIDEO },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (errore) {
    console.warn(`[video] feed YouTube ${parametro} non disponibile:`, errore);
    return null;
  }
}

/** Unisce più elenchi togliendo i doppioni, dal più recente. */
function unisci(elenchi: Video[][]): Video[] {
  const perId = new Map(elenchi.flat().map((v) => [v.id, v] as const));
  return [...perId.values()].sort((a, b) => b.pubblicato.localeCompare(a.pubblicato));
}

async function videoDa(parametro: string): Promise<Video[]> {
  const xml = await feed(parametro);
  return xml ? videoDaFeed(xml) : [];
}

/** ID del canale da youtube.com/channel/UC..., o null. */
function idCanale(indirizzo: string): string | null {
  const id = indirizzo.match(/youtube\.com\/channel\/(UC[\w-]{22})\b/)?.[1] ?? null;
  if (!id) console.warn(`[video] indirizzo di canale non valido: ${indirizzo}`);
  return id;
}

/** ID della playlist da youtube.com/playlist?list=..., o null. */
function idPlaylist(indirizzo: string): string | null {
  let id: string | null = null;
  try {
    id = new URL(indirizzo).searchParams.get("list");
  } catch {}
  if (!id || !/^[\w-]+$/.test(id)) {
    console.warn(`[video] indirizzo di playlist non valido: ${indirizzo}`);
    return null;
  }
  return id;
}

// Canali YouTube propri delle sedi (campo "youtubeCanale" in sedi.json):
// i loro video entrano negli ultimi video del sito insieme a quelli del
// canale nazionale, così non si vede solo il nazionale.
const CANALI_SEDE = sedi.flatMap((s) => {
  const id = s.youtubeCanale ? idCanale(s.youtubeCanale) : null;
  return id ? [id] : [];
});

/**
 * Ultimi video del canale nazionale e dei canali delle sedi, dal più
 * recente. Non lancia mai: se YouTube non risponde restituisce quello che
 * ha (anche niente), perché non deve rompere la pagina né la build.
 */
export async function videoYoutube(): Promise<Video[]> {
  const elenchi = await Promise.all(
    [CANALE_ID, ...CANALI_SEDE].map((id) => videoDa(`channel_id=${id}`)),
  );
  return unisci(elenchi);
}

export type VideoSede = {
  video: Video[];
  /** Indirizzo della playlist sul canale nazionale, se c'è. */
  playlist: string | null;
  /** Indirizzo del canale proprio della sede, se c'è. */
  canale: string | null;
};

/**
 * Video di una sede: la sua playlist sul canale nazionale (campo "youtube"
 * di sedi.json, youtube.com/playlist?list=...) più il suo canale, se ne ha
 * uno (campo "youtubeCanale", youtube.com/channel/UC...). Restituisce null
 * se non ci sono video pubblici: allora la pagina di sede non mostra la
 * sezione.
 */
export async function videoSede(sede: {
  youtube: string | null;
  youtubeCanale: string | null;
}): Promise<VideoSede | null> {
  const playlist = sede.youtube ? idPlaylist(sede.youtube) : null;
  const canale = sede.youtubeCanale ? idCanale(sede.youtubeCanale) : null;
  const elenchi = await Promise.all([
    playlist ? videoDa(`playlist_id=${playlist}`) : [],
    canale ? videoDa(`channel_id=${canale}`) : [],
  ]);
  const video = unisci(elenchi);
  if (video.length === 0) return null;
  return {
    video,
    playlist: playlist && `https://www.youtube.com/playlist?list=${playlist}`,
    canale: canale && sede.youtubeCanale,
  };
}
