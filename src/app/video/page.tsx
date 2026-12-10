import { GrigliaVideo } from "@/components/video";
import { IconaYouTube } from "@/components/social";
import { videoYoutube, YOUTUBE_CANALE } from "@/lib/video";
import { metadatiPagina } from "@/lib/metadati";

// La pagina è statica e si rigenera al massimo ogni 10 minuti
// (AGGIORNAMENTO_VIDEO in src/lib/video.ts): un video nuovo, o tolto, sul
// canale compare o sparisce qui entro una ventina di minuti, senza rifare
// il deploy.
export const revalidate = 600;

export const metadata = metadatiPagina({
  titolo: "Video",
  descrizione:
    "Dibattiti, interviste e incontri delle sedi Rethink, sul canale YouTube della rete.",
  percorso: "/video",
});

export default async function VideoPage() {
  // Solo gli ultimi cinque: gli altri sono sul canale e, divisi per sede,
  // nelle pagine di sede.
  const video = (await videoYoutube()).slice(0, 5);

  return (
    <>
      <section className="bg-[#1A1814] text-white py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <p className="text-[#FFBF00] text-sm font-semibold uppercase tracking-widest mb-4">Video</p>
          <h1
            className="text-4xl sm:text-5xl font-bold leading-tight"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Rivedi i nostri incontri
          </h1>
          <p className="text-gray-300 mt-4 text-lg">
            Dibattiti, interviste e incontri organizzati dalle sedi Rethink,
            registrati e pubblicati sul nostro canale YouTube.
          </p>
          <a
            href={YOUTUBE_CANALE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 mt-8 bg-[#FFBF00] text-[#1A1814] px-6 py-3 rounded-md font-bold hover:bg-[#E6AC00] transition-colors"
          >
            <IconaYouTube className="w-5 h-5" />
            Iscriviti al canale YouTube
          </a>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 bg-[#F9F9F7]">
        <div className="max-w-6xl mx-auto">
          <h2
            className="text-2xl font-bold mb-8"
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          >
            Ultimi video
          </h2>
          {video.length > 0 ? (
            <GrigliaVideo video={video} />
          ) : (
            <div className="bg-white border border-[#E0E0E0] rounded-lg p-8 max-w-2xl">
              <p className="text-[#1A1814] font-semibold">I video non si caricano, per ora.</p>
              <p className="text-[#4A4A4A] mt-2 leading-relaxed">
                Li trovi tutti sul{" "}
                <a
                  href={YOUTUBE_CANALE}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1A1814] underline"
                >
                  canale YouTube di Rethink
                </a>
                .
              </p>
            </div>
          )}
          {video.length > 0 && (
            <div className="text-center mt-10">
              <a
                href={YOUTUBE_CANALE}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1A1814] font-bold hover:underline border-b-2 border-[#FFBF00] pb-0.5"
              >
                Tutti i video su YouTube →
              </a>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
