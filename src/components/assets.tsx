"use client";
import { useEffect, useRef, useState } from "react";
import { Upload, Check, Film, Music, ImageIcon } from "lucide-react";
import { api, uploadFile, type AssetView } from "@/lib/client";
import { Button, Modal, Spinner, cx, useToast } from "./ui";

export function AssetThumb({ asset, className }: { asset: Pick<AssetView, "url" | "mime" | "title">; className?: string }) {
  if (asset.mime.startsWith("video/")) return <video src={`${asset.url}#t=0.5`} preload="metadata" className={cx("h-full w-full object-cover", className)} muted playsInline loop onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => e.currentTarget.pause()} />;
  if (asset.mime.startsWith("audio/")) return <div className={cx("grid h-full w-full place-items-center bg-panel-2", className)}><Music className="size-8 text-muted" /></div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={asset.url} alt={asset.title} className={cx("h-full w-full object-cover", className)} />;
}

/** Choose images/videos from the library or upload new ones. */
export function AssetPicker({ open, onClose, onPick, kinds = "upload,product,image,logo,poster", multiple, title = "Choose media", accept = "image/*" }: {
  open: boolean; onClose: () => void; onPick: (assets: AssetView[]) => void; kinds?: string; multiple?: boolean; title?: string; accept?: string;
}) {
  const [assets, setAssets] = useState<AssetView[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  useEffect(() => {
    if (open) void api<{ assets: AssetView[] }>(`/api/assets?kind=${kinds}`).then((r) => setAssets(r.assets));
  }, [open, kinds]);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const added: AssetView[] = [];
      for (const f of Array.from(files)) added.push((await uploadFile(f, { kind: "upload" })).asset);
      setAssets((a) => [...added, ...(a || [])]);
      setSelected((s) => (multiple ? [...added.map((a) => a.id), ...s] : [added[0].id]));
    } catch (e) {
      toast(e instanceof Error ? e.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : multiple ? [...s, id] : [id]));
  return (
    <Modal open={open} onClose={onClose} title={title} wide>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">Use your real product photos — the AI never redesigns your product.</p>
        <Button variant="secondary" icon={<Upload className="size-4" />} loading={uploading} onClick={() => fileRef.current?.click()}>Upload</Button>
        <input ref={fileRef} type="file" accept={accept} multiple className="hidden" onChange={(e) => void upload(e.target.files)} />
      </div>
      {!assets ? <div className="grid h-40 place-items-center"><Spinner /></div> : assets.length === 0 ? (
        <button onClick={() => fileRef.current?.click()} className="flex h-48 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-line text-muted hover:bg-panel-2">
          <ImageIcon className="mb-2 size-8" /> Upload your first photo
        </button>
      ) : (
        <div className="grid max-h-[55vh] grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4 md:grid-cols-5 scrollbar-thin">
          {assets.map((a) => (
            <button key={a.id} onClick={() => toggle(a.id)} className={cx("relative aspect-square overflow-hidden rounded-xl border-2 transition", selected.includes(a.id) ? "border-brand" : "border-transparent hover:border-line")}>
              <AssetThumb asset={a} />
              {a.mime.startsWith("video/") && <Film className="absolute left-2 top-2 size-4 text-white drop-shadow" />}
              {selected.includes(a.id) && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-brand text-white"><Check className="size-4" /></span>}
              <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 px-2 pb-1 pt-4 text-left text-[10px] text-white">{a.title || a.kind}</span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button disabled={!selected.length} onClick={() => { onPick((assets || []).filter((a) => selected.includes(a.id))); setSelected([]); onClose(); }}>Use {selected.length > 1 ? `${selected.length} items` : "selected"}</Button>
      </div>
    </Modal>
  );
}
