"use client";
import { useRef, useState } from "react";
import { Library, Upload, Trash2, Download, Globe } from "lucide-react";
import { api, useApi, uploadFile, download, timeAgo, type AssetView } from "@/lib/client";
import { AssetThumb } from "@/components/assets";
import { Button, Card, Input, PageHeader, StatusBadge, Tabs, Empty, Spinner, cx, useToast } from "@/components/ui";

const KINDS = { all: "", posters: "poster", videos: "video", images: "image", clips: "clip", uploads: "upload,product,logo", audio: "audio" } as const;
type K = keyof typeof KINDS;

export default function LibraryPage() {
  const [kind, setKind] = useState<K>("all");
  const [q, setQ] = useState("");
  const list = useApi<{ assets: AssetView[] }>(`/api/assets?${KINDS[kind] ? `kind=${KINDS[kind]}&` : ""}q=${encodeURIComponent(q)}`);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const toast = useToast();
  const upload = async (files: FileList | null) => {
    if (!files) return;
    setUploading(true);
    try { for (const f of Array.from(files)) await uploadFile(f, { kind: "upload" }); void list.reload(); }
    catch (e) { toast(e instanceof Error ? e.message : "Upload failed", "error"); }
    finally { setUploading(false); }
  };
  const remove = async (a: AssetView) => { await api(`/api/assets/${a.id}`, { method: "DELETE" }); void list.reload(); };
  const share = async (a: AssetView) => { await api(`/api/assets/${a.id}`, { method: "PATCH", body: { is_public: !a.is_public } }); void list.reload(); };
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Library" subtitle="Photos, logos, posters, videos and AI assets — all in one place" icon={<Library className="size-5" />}
        actions={<><Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="w-48" /><Button icon={<Upload className="size-4" />} loading={uploading} onClick={() => fileRef.current?.click()}>Upload</Button></>} />
      <input ref={fileRef} type="file" multiple accept="image/*,video/*,audio/*" className="hidden" onChange={(e) => void upload(e.target.files)} />
      <Tabs className="mb-5" value={kind} onChange={setKind} items={(Object.keys(KINDS) as K[]).map((k) => ({ value: k, label: k[0].toUpperCase() + k.slice(1) }))} />
      {list.loading && !list.data ? <div className="grid h-40 place-items-center"><Spinner /></div> : !list.data?.assets.length ? <Empty title="Nothing here yet" text="Upload product photos or create posters and videos." /> : (
        <div className="masonry">
          {list.data.assets.map((a) => (
            <Card key={a.id} className="group overflow-hidden">
              <div className="relative">{a.mime.startsWith("audio/") ? <audio src={a.url} controls className="w-full p-2" /> : <AssetThumb asset={a} className="!h-auto" />}
                <span className="absolute left-2 top-2 flex gap-1"><span className="rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] uppercase text-white">{a.kind}</span>{["poster", "video"].includes(a.kind) && <StatusBadge status={a.status} />}</span>
              </div>
              <div className="flex items-center justify-between gap-2 p-2.5">
                <div className="min-w-0"><p className="truncate text-xs font-medium">{a.title || a.kind}</p><p className="text-[11px] text-muted">{timeAgo(a.created_at)}</p></div>
                <div className="flex shrink-0 gap-0.5 opacity-60 group-hover:opacity-100">
                  <button onClick={() => download(a.url, a.title || "file")} className="rounded p-1 hover:bg-panel-2"><Download className="size-3.5" /></button>
                  {["poster", "video"].includes(a.kind) && <button onClick={() => void share(a)} title="Share to Explore" className="rounded p-1 hover:bg-panel-2"><Globe className={cx("size-3.5", a.is_public ? "text-brand" : "")} /></button>}
                  <button onClick={() => void remove(a)} className="rounded p-1 hover:bg-panel-2 hover:text-red-500"><Trash2 className="size-3.5" /></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
