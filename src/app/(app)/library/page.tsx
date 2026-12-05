"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Clapperboard, Download, Eye, FileAudio, Globe, Image as ImageIcon, MoreHorizontal, Palette, RefreshCw, Trash2, Upload, Film, Megaphone } from "lucide-react";
import { api, download, uploadFile, useApi, type AssetView } from "@/lib/client";
import { AssetThumb } from "@/components/assets";
import { Badge, Card, Empty, Spinner, StatusBadge, cx, useToast } from "@/components/ui";
import { useMe } from "@/components/shell";
import { AgentSpot } from "@/components/agent";

const FILTERS = [
  { id: "all", label: "All", kinds: [] as string[] },
  { id: "posters", label: "Posters", kinds: ["poster"] },
  { id: "videos", label: "Videos", kinds: ["video"] },
  { id: "images", label: "Images", kinds: ["image"] },
  { id: "clips", label: "Clips", kinds: ["clip"] },
  { id: "uploads", label: "Uploads", kinds: ["upload", "product", "logo"] },
  { id: "audio", label: "Audio", kinds: ["audio"] },
] as const;
type F = (typeof FILTERS)[number]["id"];

const ICON: Record<string, typeof Palette> = { poster: Palette, video: Clapperboard, clip: Film, image: ImageIcon, audio: FileAudio };
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

/** Library: every poster, video, image and upload, with a detail panel like a document viewer. */
export default function LibraryPage() {
  const { me } = useMe();
  const toast = useToast();
  const list = useApi<{ assets: AssetView[] }>("/api/assets");
  const [filter, setFilter] = useState<F>("all");
  const [newest, setNewest] = useState(true);
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<"preview" | "details">("preview");
  const [menu, setMenu] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const assets = useMemo(() => list.data?.assets || [], [list.data]);
  const count = (id: F) => { const k = FILTERS.find((f) => f.id === id)!.kinds; return k.length ? assets.filter((a) => (k as readonly string[]).includes(a.kind)).length : assets.length; };
  const shown = useMemo(() => {
    const k = FILTERS.find((f) => f.id === filter)!.kinds as readonly string[];
    const xs = k.length ? assets.filter((a) => k.includes(a.kind)) : assets;
    return [...xs].sort((a, b) => (newest ? 1 : -1) * b.created_at.localeCompare(a.created_at));
  }, [assets, filter, newest]);
  const current = shown.find((a) => a.id === sel) || shown[0];

  const upload = async (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    try { for (const f of Array.from(files)) await uploadFile(f, { kind: "upload" }); toast("Uploaded"); void list.reload(); }
    catch (e) { toast(e instanceof Error ? e.message : "Upload failed", "error"); }
    finally { setUploading(false); }
  };
  const remove = async (a: AssetView) => { await api(`/api/assets/${a.id}`, { method: "DELETE" }); setMenu(null); void list.reload(); };
  const share = async (a: AssetView) => { await api(`/api/assets/${a.id}`, { method: "PATCH", body: { is_public: !a.is_public } }); setMenu(null); toast(a.is_public ? "Removed from Explore" : "Shared to Explore"); void list.reload(); };

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <AgentSpot size={76} className="-my-2" />
          <div className="min-w-0">
            <h1 className="font-light-display text-[40px] leading-tight">Library</h1>
            <p className="mt-0.5 text-[14px] text-muted">Review, download and share the posters, videos and images your AI team made.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => void list.reload()} className="glass grid size-11 place-items-center rounded-2xl" title="Refresh"><RefreshCw className={cx("size-4", list.loading && "animate-spin")} /></button>
          <button onClick={() => fileRef.current?.click()} className="btn-blue flex items-center gap-2 rounded-2xl px-5 py-2.5 text-[14.5px]">{uploading ? <Spinner className="size-4 text-white" /> : <Upload className="size-4" />} Upload</button>
        </div>
      </div>
      <input ref={fileRef} type="file" multiple accept="image/*,video/*,audio/*" className="hidden" onChange={(e) => void upload(e.target.files)} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_620px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            {FILTERS.map((f) => (
              <button key={f.id} onClick={() => { setFilter(f.id); setSel(null); }} className={cx("rounded-2xl px-4 py-2.5 text-[14px] transition", filter === f.id ? "btn-blue" : "glass hover:bg-white")}>
                {f.label} <span className={filter === f.id ? "ml-1 text-white/80" : "ml-1 text-muted"}>{count(f.id)}</span>
              </button>
            ))}
            <button onClick={() => setNewest((n) => !n)} className="glass ml-auto flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[14px]">Date ({newest ? "Newest" : "Oldest"}) <ChevronDown className={cx("size-4 transition", !newest && "rotate-180")} /></button>
          </div>

          {list.loading && !list.data ? <div className="grid h-40 place-items-center"><Spinner /></div> : !shown.length ? (
            <Empty title="Nothing here yet" text="Upload product photos, or create posters and videos with your AI team." action={<Link href="/create/poster" className="btn-blue rounded-2xl px-5 py-2.5 text-sm">Create a poster</Link>} />
          ) : (
            <div className="space-y-3">
              {shown.map((a) => {
                const active = current?.id === a.id;
                const Icon = ICON[a.kind] || ImageIcon;
                const review = ["review", "draft"].includes(a.status);
                return (
                  <Card key={a.id} className={cx("flex items-center gap-4 p-4 transition", active && "ring-2 ring-[#5b8def]/40")}>
                    <button onClick={() => { setSel(a.id); setTab("preview"); }} className={cx("relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl", active ? "btn-blue" : "border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/10")}>
                      {a.mime.startsWith("image/") || a.mime.startsWith("video/") ? <AssetThumb asset={a} className="!h-full !w-full object-cover" /> : <Icon className="size-5" />}
                    </button>
                    <button onClick={() => { setSel(a.id); setTab("preview"); }} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-[17px]">{a.title || a.kind}</p>
                      <p className="mt-0.5 flex items-center gap-3 text-[12.5px] text-muted">{fmtDate(a.created_at)} <span className="capitalize">{a.kind}</span>{["poster", "video"].includes(a.kind) && <StatusBadge status={a.status} />}</p>
                    </button>
                    <button onClick={() => { setSel(a.id); setTab("preview"); }} className={cx("hidden rounded-2xl px-4 py-2 text-[14px] sm:block", review ? "btn-blue" : "border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/10")}>{review ? "Review" : "View"}</button>
                    <div className="relative">
                      <button onClick={() => setMenu(menu === a.id ? null : a.id)} className="grid size-10 place-items-center rounded-2xl border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/10" aria-label="More"><MoreHorizontal className="size-4" /></button>
                      {menu === a.id && (
                        <div className="page-in solid-pop absolute right-0 top-12 z-30 w-52 rounded-2xl p-1.5">
                          <MenuItem icon={Eye} label="Preview" onClick={() => { setSel(a.id); setTab("preview"); setMenu(null); }} />
                          <MenuItem icon={Download} label="Download" onClick={() => { download(a.url, a.title || "file"); setMenu(null); }} />
                          {["poster", "video"].includes(a.kind) && <MenuItem icon={Globe} label={a.is_public ? "Remove from Explore" : "Share to Explore"} onClick={() => void share(a)} />}
                          <MenuItem icon={Trash2} label="Delete" danger onClick={() => void remove(a)} />
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {current && (
          <Card className="sticky top-0 flex h-fit max-h-[calc(100vh-60px)] flex-col p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-[26px] font-light leading-tight"><span className="truncate">{current.title || current.kind}</span><Badge tone={current.status === "approved" ? "green" : "blue"}>{current.status}</Badge></p>
                <p className="mt-1 text-[13px] text-muted">{fmtDate(current.created_at)} · {me.business.name || "Your business"}</p>
              </div>
              <a href={current.url} target="_blank" rel="noreferrer" className="grid size-10 shrink-0 place-items-center rounded-2xl border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/10" title="Open full size"><ArrowUpRight className="size-4 text-[#4c74d9]" /></a>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-white bg-white/70 p-1 dark:border-white/10 dark:bg-white/5">
              {(["preview", "details"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={cx("rounded-xl py-2.5 text-[14px] capitalize", tab === t ? "btn-blue" : "text-ink/80")}>{t}</button>)}
            </div>
            <div className="mt-4 min-h-0 flex-1 overflow-y-auto scrollbar-thin">
              {tab === "preview" ? (
                <div className="grid place-items-center rounded-3xl border border-white bg-white/80 p-4 dark:border-white/10 dark:bg-white/5">
                  {current.mime.startsWith("video/") ? <video src={current.url} controls className="max-h-[52vh] rounded-2xl" />
                    : current.mime.startsWith("audio/") ? <audio src={current.url} controls className="w-full" />
                    // eslint-disable-next-line @next/next/no-img-element
                    : <img src={current.url} alt={current.title} className="max-h-[52vh] rounded-2xl object-contain" />}
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    ["Type", current.kind],
                    ["Created", new Date(current.created_at).toLocaleString()],
                    ["Status", current.status],
                    ["Size", current.width && current.height ? `${current.width} × ${current.height}` : "—"],
                    ["Length", current.duration ? `${Math.round(current.duration)} seconds` : "—"],
                    ["Shared to Explore", current.is_public ? "Yes" : "Not yet"],
                    ["Campaign", current.campaign_id ? "Part of a campaign" : "—"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between rounded-2xl border border-white bg-white/80 px-5 py-4 text-[14px] dark:border-white/10 dark:bg-white/5"><span className="text-muted">{k}</span><span className="capitalize">{v}</span></div>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-5 grid grid-cols-4 gap-2.5">
              <PanelBtn icon={Download} label="Download" onClick={() => download(current.url, current.title || "file")} />
              <PanelBtn icon={Globe} label={current.is_public ? "Unshare" : "Share"} onClick={() => void share(current)} />
              <PanelBtn icon={Trash2} label="Delete" onClick={() => void remove(current)} />
              {current.campaign_id
                ? <Link href={`/campaigns/${current.campaign_id}`} className="btn-blue flex items-center justify-center gap-2 rounded-2xl py-3 text-[14px]"><Megaphone className="size-4" /> Campaign</Link>
                : <Link href="/campaigns?new=1" className="btn-blue flex items-center justify-center gap-2 rounded-2xl py-3 text-[14px]"><Megaphone className="size-4" /> Use</Link>}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, danger }: { icon: typeof Eye; label: string; onClick: () => void; danger?: boolean }) {
  return <button onClick={onClick} className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] hover:bg-white dark:hover:bg-white/10", danger && "text-red-600")}><Icon className="size-4" />{label}</button>;
}
function PanelBtn({ icon: Icon, label, onClick }: { icon: typeof Eye; label: string; onClick: () => void }) {
  return <button onClick={onClick} className="flex items-center justify-center gap-2 rounded-2xl border border-white bg-white/85 py-3 text-[14px] shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/10"><Icon className="size-4 text-[#4c74d9]" />{label}</button>;
}
