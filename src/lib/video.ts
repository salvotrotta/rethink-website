/**
 * Video del canale YouTube nazionale (youtube.com/@rethink_university),
 * letti dai feed RSS pubblici del canale (per /video e la home) e delle
 * playlist di sede (per le pagine di sede, campo "youtube" in sedi.json):
 * niente chiavi né API a pagamento. Ogni feed contiene gli ultimi 15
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
export const AGGIORNAMENTO_VIDEO = 1800;

export type Video = {
  id: string;
  titolo: string;
  /** ISO 8601 */
  pubblicato: string;
  url: string;
  miniatura: string;
};

export type Playlist = {
  id: string;
  titolo: string;
  url: string;
  video: Video[];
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

/**
 * Ultimi video del canale, dal più recente. Non lancia mai: se YouTube non
 * risponde restituisce un elenco vuoto, perché non deve rompere la pagina
 * né la build.
 */
export async function videoYoutube(): Promise<Video[]> {
  const xml = await feed(`channel_id=${CANALE_ID}`);
  return xml ? videoDaFeed(xml) : [];
}

/**
 * Playlist di una sede, dal campo "youtube" di sedi.json: l'indirizzo
 * della playlist sul canale nazionale (youtube.com/playlist?list=...).
 * Restituisce null se l'indirizzo non è valido, se YouTube non risponde o
 * se la playlist non ha video pubblici: allora la pagina di sede non
 * mostra la sezione.
 */
export async function playlistYoutube(indirizzo: string): Promise<Playlist | null> {
  let id: string | null = null;
  try {
    id = new URL(indirizzo).searchParams.get("list");
  } catch {}
  if (!id || !/^[\w-]+$/.test(id)) {
    console.warn(`[video] indirizzo di playlist non valido: ${indirizzo}`);
    return null;
  }
  const xml = await feed(`playlist_id=${id}`);
  if (!xml) return null;
  const video = videoDaFeed(xml);
  // Il primo <title> del feed è il nome della playlist.
  const titolo = campo(xml.split("<entry>")[0], "title");
  if (!titolo || video.length === 0) return null;
  return { id, titolo, url: `https://www.youtube.com/playlist?list=${id}`, video };
}
