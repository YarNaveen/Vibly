"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Play, Sparkles, Wand2 } from "lucide-react";
import { useApi } from "@/lib/client";
import { PosterCanvas, SAMPLE_DATA, TEMPLATES, type FormatId, type PosterData } from "@/components/poster/engine";
import { SAMPLES, svgUrl } from "../../showcase";
import { cx } from "@/components/ui";

type CommunityItem = { id: string; url: string; mime: string; kind: string; title: string; business: string; industry: string; created_at: string };
type Item =
  | { type: "template"; key: string; template: string; format: FormatId; data: PosterData; category: string; media: "image" | "video"; title: string }
  | { type: "community"; key: string; item: CommunityItem; category: string; media: "image" | "video"; title: string };

const CATEGORIES = [
  { id: "all", label: "Recommended" }, { id: "jewellery", label: "Jewellery" }, { id: "restaurant", label: "Food" }, { id: "fashion", label: "Fashion" },
  { id: "real_estate", label: "Real Estate" }, { id: "gym", label: "Fitness" }, { id: "salon", label: "Beauty" }, { id: "festival", label: "Festival" },
  { id: "sale", label: "Sale & Offers" }, { id: "launch", label: "New Launch" }, { id: "general", label: "Creative Ad" },
];

export default function ExplorePage() {
  const [media, setMedia] = useState<"all" | "video" | "image">("all");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<"new" | "popular">("new");
  const community = useApi<{ items: CommunityItem[] }>("/api/explore");

  const items: Item[] = useMemo(() => {
    const t: Item[] = [];
    // Sample campaigns in their natural format + every template re-styled for other industries.
    SAMPLES.forEach((s, i) => {
      const data = SAMPLE_DATA({ ...s.data, backgroundUrl: svgUrl(s.prompt, s.format) });
      t.push({ type: "template", key: `s${i}`, template: s.template, format: s.format, data, category: s.industry, media: s.format === "9:16" && i % 2 ? "video" : "image", title: data.headline });
      const alt = TEMPLATES[(i + 3) % TEMPLATES.length];
      const altFormat: FormatId = (["9:16", "1:1", "4:5", "4:5"] as FormatId[])[i % 4];
      t.push({ type: "template", key: `a${i}`, template: alt.id, format: altFormat, data: { ...data, backgroundUrl: svgUrl(s.prompt + alt.id, altFormat) }, category: s.industry, media: altFormat === "9:16" ? "video" : "image", title: `${data.headline} · ${alt.name}` });
    });
    const c: Item[] = (community.data?.items || []).map((it) => ({ type: "community", key: it.id, item: it, category: it.industry, media: it.mime.startsWith("video/") ? "video" : "image", title: it.title }));
    const merged = sort === "new" ? [...c, ...t] : [...t, ...c];
    return merged.filter((x) => {
      if (media !== "all" && x.media !== media) return false;
      if (cat === "all") return true;
      if (cat === "festival") return /diwali|festive|festival|wedding/i.test(x.title + (x.type === "template" ? x.data.badge : ""));
      if (cat === "sale") return x.type === "template" ? /off|sale|buy/i.test(x.data.offer + x.data.headline) : /sale|off/i.test(x.title);
      if (cat === "launch") return /new|launch|collection|arrival/i.test(x.title + (x.type === "template" ? x.data.badge : ""));
      return x.category === cat;
    });
  }, [community.data, media, cat, sort]);

  return (
    <div className="dark -mx-5 -mb-8 min-h-full bg-[#07080b] px-5 pb-10 pt-2 text-white md:-mx-8 md:px-8">
      <div className="sticky top-0 z-10 -mx-5 bg-[#07080b]/95 px-5 pb-3 pt-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex items-center gap-6">
          <button onClick={() => setSort(sort === "new" ? "popular" : "new")} className="flex items-center gap-1 text-sm font-semibold capitalize">{sort} <ChevronDown className="size-4" /></button>
          <span className="h-5 w-px bg-white/15" />
          {(["all", "video", "image"] as const).map((m) => (
            <button key={m} onClick={() => setMedia(m)} className={cx("text-sm capitalize", media === m ? "font-semibold text-white underline decoration-2 underline-offset-8" : "text-white/60 hover:text-white")}>{m === "all" ? "All" : m === "video" ? "Videos" : "Images"}</button>
          ))}
          <Link href="/create/poster" className="ml-auto hidden items-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 px-4 py-2 text-sm font-semibold sm:flex"><Wand2 className="size-4" /> Create yours</Link>
        </div>
        <div className="no-scrollbar mt-4 flex gap-6 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={cx("shrink-0 pb-1 text-sm", cat === c.id ? "border-b-2 border-white font-semibold text-white" : "text-white/60 hover:text-white")}>{c.label}</button>
          ))}
        </div>
      </div>

      <div className="masonry mt-4">
        {items.map((x) => (
          <ExploreCard key={x.key} x={x} />
        ))}
      </div>
      {!items.length && <p className="py-20 text-center text-white/50">Nothing here yet — publish your best work from the Library to share it.</p>}
    </div>
  );
}

function ExploreCard({ x }: { x: Item }) {
  const href = x.type === "template" ? (x.media === "video" ? `/create/video?format=${x.format === "9:16" ? "9:16" : "1:1"}` : `/create/poster?template=${x.template}&format=${x.format}`) : "#";
  return (
    <Link href={href} className="group relative block overflow-hidden rounded-xl bg-white/5">
      {x.type === "template" ? (
        <div className={cx("pointer-events-none", x.media === "video" && "[&_img]:animate-none")}>
          <div className={x.media === "video" ? "transition duration-[4000ms] group-hover:scale-110" : ""}>
            <PosterCanvas template={x.template} format={x.format} data={x.data} />
          </div>
        </div>
      ) : x.media === "video" ? (
        <video src={x.item.url} muted loop playsInline className="w-full" onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => e.currentTarget.pause()} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={x.item.url} alt={x.title} className="w-full" />
      )}
      {x.media === "video" && <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-black shadow-lg transition group-hover:scale-110"><Play className="ml-0.5 size-5 fill-black" /></span>}
      <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 to-transparent p-3 pt-10 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
        <p className="truncate text-sm font-semibold">{x.title}</p>
        <p className="flex items-center gap-1 text-xs text-white/70">
          {x.type === "template" ? <><Sparkles className="size-3" /> Use this template</> : <>by {x.item.business}</>}
        </p>
      </div>
    </Link>
  );
}
