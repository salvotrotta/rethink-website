/**
 * Video del canale YouTube nazionale (youtube.com/@rethink_university),
 * letti dal feed RSS pubblico del canale: niente chiavi né API a pagamento.
 * Il feed contiene gli ultimi 15 video pubblici; quelli privati o non in
 * elenco non ci sono, quindi non compaiono sul sito.
 *
 * Privacy: come per gli eventi Luma, il feed lo legge il server quando
 * rigenera la pagina e le miniature passano da next/image. Il browser di
 * chi visita contatta YouTube solo quando clicca un video, che si apre su
 * youtube.com: sul sito non incorporiamo il lettore.
 *
 * Se il feed non risponde la sezione resta vuota e rimanda al canale.
 */

export const YOUTUBE_CANALE = "https://www.youtube.com/@rethink_university";
// ID del canale. Per ritrovarlo: nel sorgente della pagina del canale è il
// campo "externalId" (inizia con UC).
const CANALE_ID = "UC4f5lm-OOwMCMrtlwIT7NYA";

/**
 * Ogni quanto (secondi) il sito rilegge il feed. Come per gli eventi, le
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
    if (!id || !/^[\w-]{11}$/.test(id) || !titolo || !pubblicato) continue;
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
  return video;
}

/**
 * Ultimi video del canale, dal più recente. Non lancia mai: se YouTube non
 * risponde restituisce un elenco vuoto, perché non deve rompere la pagina
 * né la build.
 */
export async function videoYoutube(): Promise<Video[]> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CANALE_ID}`, {
      headers: { "User-Agent": "rethinkuni.it (sito Rethink)" },
      next: { revalidate: AGGIORNAMENTO_VIDEO },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return videoDaFeed(await res.text()).sort((a, b) => b.pubblicato.localeCompare(a.pubblicato));
  } catch (errore) {
    console.warn("[video] feed YouTube non disponibile:", errore);
    return [];
  }
}
