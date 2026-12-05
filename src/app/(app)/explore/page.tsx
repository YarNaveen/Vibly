"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown, Play, Sparkles, Wand2 } from "lucide-react";
import { useApi } from "@/lib/client";
import { PosterCanvas, SAMPLE_DATA, TEMPLATES, type FormatId, type PosterData } from "@/components/poster/engine";
import { SAMPLES, svgUrl } from "../../showcase";
import { Button, cx } from "@/components/ui";
import { AgentHero } from "@/components/agent";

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
    <div className="mx-auto max-w-[1440px] pb-8">
      <AgentHero tour="explore-hero" title="Explore" subtitle="Templates and inspiration from every industry. Click any design to make it yours"
        tips={["Pick a design from your own industry first. It already matches what your customers expect.", "Every template opens with your logo, colours and business name already applied.", "Video templates open in the Video Generator in the right size for Reels."]}>
        <Link href="/create/poster"><Button icon={<Wand2 className="size-4" />}>Create your own</Button></Link>
        <Link href="/create/video"><Button variant="secondary" icon={<Play className="size-4" />}>Make a video</Button></Link>
      </AgentHero>

      <div className="glass sticky top-0 z-10 mb-4 rounded-[24px] !bg-white/90 px-4 py-3 backdrop-blur-xl dark:!bg-[#141a2b]/90">
        <div data-tour="explore-filters" className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-2xl bg-[#eef1f8] p-1 dark:bg-white/5">
            {(["all", "video", "image"] as const).map((m) => (
              <button key={m} onClick={() => setMedia(m)} className={cx("rounded-xl px-4 py-1.5 text-[13px] transition", media === m ? "bg-white text-[#3d63c9] shadow-sm dark:bg-white/15 dark:text-white" : "text-muted hover:text-ink")}>{m === "all" ? "All" : m === "video" ? "Videos" : "Images"}</button>
            ))}
          </div>
          <button onClick={() => setSort(sort === "new" ? "popular" : "new")} className="flex items-center gap-1 rounded-2xl border border-[#e4e7f1] bg-white px-3.5 py-2 text-[13px] capitalize dark:border-white/10 dark:bg-white/5">{sort === "new" ? "Newest" : "Popular"} <ChevronDown className="size-4" /></button>
          <span className="ml-auto text-[12.5px] text-muted">{items.length} designs</span>
        </div>
        <div data-tour="explore-cats" className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={cx("shrink-0 rounded-full px-3.5 py-1.5 text-[13px] transition", cat === c.id ? "btn-blue" : "border border-[#e4e7f1] bg-white text-[#525a70] hover:border-[#b9cbf7] hover:text-ink dark:border-white/10 dark:bg-white/5 dark:text-white/80")}>{c.label}</button>
          ))}
        </div>
      </div>

      <div data-tour="explore-grid" className="masonry">
        {items.map((x) => (
          <ExploreCard key={x.key} x={x} />
        ))}
      </div>
      {!items.length && <p className="py-20 text-center text-muted">Nothing here yet. Publish your best work from the Library to share it.</p>}
    </div>
  );
}

function ExploreCard({ x }: { x: Item }) {
  const href = x.type === "template" ? (x.media === "video" ? `/create/video?format=${x.format === "9:16" ? "9:16" : "1:1"}` : `/create/poster?template=${x.template}&format=${x.format}`) : "#";
  return (
    <Link href={href} className="group relative block overflow-hidden rounded-[22px] border border-white bg-white shadow-[0_12px_30px_-22px_rgba(56,72,130,.6)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_45px_-24px_rgba(56,72,130,.7)] dark:border-white/10 dark:bg-white/5">
      {x.type === "template" ? (
        <div className={cx("pointer-events-none", x.media === "video" && "[&_img]:animate-none")}>
          <div className={x.media === "video" ? "transition duration-[4000ms] group-hover:scale-110" : ""}>
            <PosterCanvas template={x.template} format={x.format} data={x.data} />
          </div>
        </div>
      ) : x.media === "video" ? (
        <video src={`${x.item.url}#t=0.5`} preload="metadata" muted loop playsInline className="w-full" onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => e.currentTarget.pause()} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={x.item.url} alt={x.title} className="w-full" />
      )}
      {x.media === "video" && <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-black shadow-lg transition group-hover:scale-110"><Play className="ml-0.5 size-5 fill-black" /></span>}
      <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
        <p className="truncate text-sm font-semibold">{x.title}</p>
        <p className="flex items-center gap-1 text-xs text-white/70">
          {x.type === "template" ? <><Sparkles className="size-3" /> Use this template</> : <>by {x.item.business}</>}
        </p>
      </div>
    </Link>
  );
}
