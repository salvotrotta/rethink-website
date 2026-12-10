import Image from "next/image";
import { CalendarDays } from "lucide-react";

import type { Video } from "@/lib/video";
import { IconaYouTube } from "@/components/social";

function dataVideo(iso: string) {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

/** Scheda di un video: si apre su YouTube, in una nuova scheda. */
export function SchedaVideo({ video }: { video: Video }) {
  return (
    <article className="group relative flex flex-col rounded-lg overflow-hidden border bg-white border-[#E0E0E0] hover:border-[#1A1814] transition">
      <div className="relative aspect-[16/9] bg-[#1A1814]">
        <Image
          src={video.miniatura}
          alt=""
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
        {/* Il pulsante "play" dice che è un video; si accende al passaggio. */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/25 transition-colors">
          <span className="w-14 h-14 rounded-full bg-[#1A1814]/85 group-hover:bg-[#FFBF00] flex items-center justify-center transition-colors">
            <svg viewBox="0 0 24 24" className="w-6 h-6 ml-1 fill-white group-hover:fill-[#1A1814]" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <h3 className="text-lg font-bold leading-snug mb-3 text-[#1A1814]">
          {/* Il link copre tutta la scheda (after:inset-0). */}
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group-hover:underline underline-offset-4 after:absolute after:inset-0"
          >
            {video.titolo}
          </a>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-3 text-sm text-[#4A4A4A]">
          <p className="flex items-center gap-1.5">
            <CalendarDays aria-hidden className="w-4 h-4 shrink-0 text-[#1A1814]" />
            {dataVideo(video.pubblicato)}
          </p>
          <IconaYouTube className="w-5 h-5 shrink-0 text-[#1A1814]/40 group-hover:text-[#FF0000] transition-colors" />
        </div>
      </div>
    </article>
  );
}

export function GrigliaVideo({ video }: { video: Video[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {video.map((v) => (
        <SchedaVideo key={v.id} video={v} />
      ))}
    </div>
  );
}
