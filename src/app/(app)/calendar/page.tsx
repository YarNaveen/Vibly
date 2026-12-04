"use client";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles, Send, Trash2, Plus } from "lucide-react";
import { api, useApi } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetPicker } from "@/components/assets";
import { Button, Card, Field, Input, Modal, PageHeader, Select, StatusBadge, Textarea, cx, useToast } from "@/components/ui";

type Post = { id: string; platform: string; caption: string; scheduled_at: string; status: string; asset_id: string | null; asset_url: string | null; asset_mime: string | null; error: string | null };
const PLAT_COLOR: Record<string, string> = { instagram: "bg-pink-500", facebook: "bg-blue-600", youtube: "bg-red-600", whatsapp: "bg-emerald-500", linkedin: "bg-sky-700" };

export default function CalendarPage() {
  const { refresh } = useMe();
  const toast = useToast();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const d = useApi<{ posts: Post[] }>(`/api/calendar?month=${month}`);
  const [planning, setPlanning] = useState(false);
  const [count, setCount] = useState(12);
  const [edit, setEdit] = useState<Partial<Post> & { when?: string } | null>(null);
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const shift = (n: number) => { const dt = new Date(y, m - 1 + n, 1); setMonth(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`); };

  const plan = async () => {
    setPlanning(true);
    try {
      const r = await api<{ strategy: string; created: number }>("/api/calendar/plan", { body: { month, posts: count } });
      toast(`${r.created} posts planned. ${r.strategy}`);
      void d.reload(); void refresh();
    } catch (e) { toast(e instanceof Error ? e.message : "Planning failed", "error"); }
    finally { setPlanning(false); }
  };
  const saveEdit = async () => {
    if (!edit) return;
    setBusy(true);
    try {
      const body = { platform: edit.platform, caption: edit.caption, scheduled_at: new Date(edit.when!).toISOString(), asset_id: edit.asset_id ?? null, status: edit.status === "scheduled" ? "scheduled" : "draft" };
      if (edit.id) await api(`/api/calendar/${edit.id}`, { method: "PATCH", body });
      else await api("/api/calendar", { body });
      setEdit(null); void d.reload();
    } catch (e) { toast(e instanceof Error ? e.message : "Save failed", "error"); }
    finally { setBusy(false); }
  };
  const publish = async () => {
    if (!edit?.id) return;
    setBusy(true);
    try { await api(`/api/calendar/${edit.id}/publish`, { method: "POST" }); toast("Published!"); setEdit(null); void d.reload(); }
    catch (e) { toast(e instanceof Error ? e.message : "Publish failed", "error"); }
    finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader title="Content Calendar" subtitle="Your AI social media manager plans the month — you approve before anything is published" icon={<CalendarDays className="size-5 text-orange-500" />}
        actions={<>
          <Select value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-32">{[8, 12, 16, 20].map((n) => <option key={n} value={n}>{n} posts</option>)}</Select>
          <Button icon={<Sparkles className="size-4" />} loading={planning} onClick={() => void plan()}>Plan month with AI</Button>
          <Button variant="secondary" icon={<Plus className="size-4" />} onClick={() => setEdit({ platform: "instagram", caption: "", when: `${month}-15T11:00`, status: "draft" })}>Add post</Button>
        </>} />
      <Card className="p-4">
        <div className="mb-4 flex items-center justify-between">
          <button onClick={() => shift(-1)} className="rounded-lg p-2 hover:bg-panel-2"><ChevronLeft className="size-5" /></button>
          <p className="font-display text-lg font-semibold">{first.toLocaleString(undefined, { month: "long", year: "numeric" })}</p>
          <button onClick={() => shift(1)} className="rounded-lg p-2 hover:bg-panel-2"><ChevronRight className="size-5" /></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((x) => <div key={x} className="py-1">{x}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: offset }).map((_, i) => <div key={"e" + i} />)}
          {Array.from({ length: days }, (_, i) => i + 1).map((day) => {
            const posts = (d.data?.posts || []).filter((p) => new Date(p.scheduled_at).getDate() === day);
            return (
              <div key={day} className="min-h-[110px] rounded-xl border border-line p-1.5">
                <button onClick={() => setEdit({ platform: "instagram", caption: "", when: `${month}-${String(day).padStart(2, "0")}T11:00`, status: "draft" })} className="mb-1 w-full text-left text-xs font-medium text-muted hover:text-ink">{day}</button>
                <div className="space-y-1">
                  {posts.map((p) => (
                    <button key={p.id} onClick={() => setEdit({ ...p, when: new Date(new Date(p.scheduled_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) })} className="flex w-full items-center gap-1.5 rounded-lg bg-panel-2 px-1.5 py-1 text-left text-[11px] hover:ring-1 hover:ring-brand">
                      <span className={cx("size-2 shrink-0 rounded-full", PLAT_COLOR[p.platform] || "bg-zinc-400")} />
                      <span className={cx("truncate", p.status === "published" && "line-through opacity-60")}>{p.caption.split("\n")[0] || p.platform}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <Modal open={edit !== null} onClose={() => setEdit(null)} title={edit?.id ? "Edit post" : "New post"}>
        {edit && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Platform"><Select value={edit.platform} onChange={(e) => setEdit({ ...edit, platform: e.target.value })}>{Object.keys(PLAT_COLOR).map((p) => <option key={p}>{p}</option>)}</Select></Field>
              <Field label="Date & time"><Input type="datetime-local" value={edit.when} onChange={(e) => setEdit({ ...edit, when: e.target.value })} /></Field>
            </div>
            <Field label="Caption"><Textarea value={edit.caption} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} className="min-h-[120px]" /></Field>
            <Field label="Design">
              <button onClick={() => setPicker(true)} className="flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-line text-sm text-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {edit.asset_url ? (edit.asset_mime?.startsWith("video/") ? <video src={edit.asset_url} className="h-full" muted /> : <img src={edit.asset_url} alt="" className="h-full object-contain" />) : "Attach an approved poster or video"}
              </button>
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.status === "scheduled"} onChange={(e) => setEdit({ ...edit, status: e.target.checked ? "scheduled" : "draft" })} /> Approved for scheduling</label>
            {edit.status && <div className="flex items-center gap-2"><StatusBadge status={edit.status} />{edit.error && <span className="text-xs text-red-500">{edit.error}</span>}</div>}
            <div className="flex justify-between gap-2 pt-2">
              <div>{edit.id && <Button variant="ghost" icon={<Trash2 className="size-4" />} onClick={async () => { await api(`/api/calendar/${edit.id}`, { method: "DELETE" }); setEdit(null); void d.reload(); }}>Delete</Button>}</div>
              <div className="flex gap-2">
                {edit.id && edit.asset_id && <Button variant="secondary" icon={<Send className="size-4" />} loading={busy} onClick={() => void publish()}>Publish now</Button>}
                <Button loading={busy} onClick={() => void saveEdit()}>Save</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <AssetPicker open={picker} onClose={() => setPicker(false)} kinds="poster,video" accept="image/*,video/*" title="Attach design" onPick={(a) => a[0] && edit && setEdit({ ...edit, asset_id: a[0].id, asset_url: a[0].url, asset_mime: a[0].mime })} />
    </div>
  );
}
