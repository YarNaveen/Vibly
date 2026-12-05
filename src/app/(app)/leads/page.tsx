"use client";
import { useState } from "react";
import {
  AlertTriangle, Check, ExternalLink, Globe, Mail, MapPin, MessageCircle, Phone, Search, Send, Sparkles, Star, Target, Trash2, UserCheck, X,
} from "lucide-react";
import { api, timeAgo, useApi } from "@/lib/client";
import { Badge, Button, Card, Field, Input, Modal, PageHeader, Select, Textarea, cx, useToast } from "@/components/ui";
import { useMe } from "@/components/shell";

type Draft = { id: string; subject: string; body: string; channel: "email" | "manual"; needs_human: number } | null;
type LeadRow = {
  id: string; name: string; category: string; area: string; address: string; phone: string; email: string; website: string; maps_url: string;
  rating: number | null; reviews: number | null; gaps: string[]; score: number; status: string; demo: number; notes: string; token: string;
  last_contact_at: string | null; updated_at: string; draft: Draft; last: { direction: string; body: string; created_at: string } | null;
};
type Data = {
  leads: LeadRow[]; counts: Record<string, number>;
  config: { places: boolean; email: boolean; llm: boolean; inbound: boolean; publicUrl: string; company: string; from: string; address: string };
  sending: { sentToday: number; limit: number; waiting: number };
};
type Msg = { id: string; direction: "out" | "in"; channel: string; subject: string; body: string; status: string; intent: string | null; needs_human: number; author: string; external_id: string | null; error: string | null; created_at: string };
type Detail = { lead: LeadRow; messages: Msg[]; links: { sample: string; join: string } };

const TABS: { id: string; label: string }[] = [
  { id: "", label: "All" }, { id: "attention", label: "Needs you" }, { id: "new", label: "New" }, { id: "drafted", label: "Drafted" }, { id: "contacted", label: "Contacted" },
  { id: "replied", label: "Replied" }, { id: "interested", label: "Interested" }, { id: "onboarded", label: "Customers" }, { id: "not_interested", label: "Not interested" }, { id: "unsubscribed", label: "Unsubscribed" },
];
const STATUS_TONE: Record<string, "gray" | "blue" | "violet" | "amber" | "green" | "red" | "pink"> = {
  new: "gray", drafted: "violet", contacted: "blue", replied: "amber", interested: "pink", onboarded: "green", not_interested: "gray", unsubscribed: "red",
};
const SUGGESTIONS = ["Restaurants", "Jewellery shops", "Beauty salons", "Gyms", "Boutiques", "Hotels", "Bakeries", "Dental clinics"];

export default function LeadsPage() {
  const { me } = useMe();
  const toast = useToast();
  const [tab, setTab] = useState("");
  const [q, setQ] = useState("");
  const d = useApi<Data>(`/api/leads?status=${tab}&q=${encodeURIComponent(q)}`);
  const [find, setFind] = useState({ query: "", location: "", limit: "20" });
  const [busy, setBusy] = useState<string | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);

  if (me.user.role !== "admin") return <Card className="p-10 text-center">Leads is available to platform admins only.</Card>;

  const leads = d.data?.leads || [];
  const chosen = leads.filter((l) => sel.has(l.id));
  const canDraft = chosen.filter((l) => ["new", "drafted"].includes(l.status));
  const canSend = chosen.filter((l) => l.draft && l.draft.channel === "email" && !l.draft.needs_human);
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("search");
    try {
      const r = await api<{ found: number; added: number; skipped: number; demo: boolean }>("/api/leads/search", { body: { ...find, limit: Number(find.limit) } });
      toast(`${r.added} new businesses added${r.skipped ? `, ${r.skipped} already in your list` : ""}${r.demo ? " (sample data: add a Google Places key for real businesses)" : ""}`, "ok");
      setTab("new");
      void d.reload();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Search failed", "error");
    } finally {
      setBusy(null);
    }
  };
  const draft = async () => {
    setBusy("draft");
    try {
      const r = await api<{ drafted: number; errors: string[] }>("/api/leads/draft", { body: { ids: canDraft.map((l) => l.id) } });
      toast(`${r.drafted} messages written. Review them, then approve.${r.errors.length ? ` ${r.errors.length} failed.` : ""}`, r.errors.length ? "error" : "ok");
      setTab("drafted");
      void d.reload();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't write messages", "error");
    } finally {
      setBusy(null);
    }
  };
  const approve = async (ids: string[]) => {
    setBusy("send");
    try {
      const r = await api<{ sent: number; failed: number; waiting: number }>("/api/leads/approve", { body: { messageIds: ids } });
      toast(`${r.sent} sent${d.data?.config.email ? "" : " (simulated: no email service set up)"}${r.waiting ? `, ${r.waiting} waiting for tomorrow's limit` : ""}${r.failed ? `, ${r.failed} failed` : ""}`, r.failed ? "error" : "ok");
      setSel(new Set());
      void d.reload();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't send", "error");
    } finally {
      setBusy(null);
    }
  };

  const cfg = d.data?.config;
  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader title="Leads" subtitle="AI finds local businesses, writes to them and answers their replies. You approve every batch." icon={<Target className="size-5" />} />

      {/* Setup status */}
      {cfg && (
        <div className="mb-4 flex flex-wrap gap-2 text-[13px]">
          <Pill ok={cfg.places} on="Google Places connected" off="Sample businesses (add GOOGLE_PLACES_API_KEY)" />
          <Pill ok={cfg.email} on={`Sending as ${cfg.from}`} off="Emails simulated (add RESEND_API_KEY + OUTREACH_FROM)" />
          <Pill ok={cfg.llm} on="Claude writes messages" off="Template messages (add ANTHROPIC_API_KEY)" />
          <Pill ok={cfg.inbound} on="Replies arrive automatically" off="Log replies by hand (set INBOUND_EMAIL_SECRET)" />
          {cfg.email && !cfg.address && <Pill ok={false} on="" off="Add OUTREACH_ADDRESS (your business address in emails)" />}
          <span className="rounded-full bg-panel px-3 py-1.5 text-muted">Sent today {d.data?.sending.sentToday}/{d.data?.sending.limit}{d.data?.sending.waiting ? ` · ${d.data.sending.waiting} queued` : ""}</span>
        </div>
      )}

      {/* Find */}
      <Card className="p-5">
        <form onSubmit={search} className="grid gap-3 md:grid-cols-[1.2fr_1.2fr_140px_auto]">
          <Input required placeholder="Type of business, e.g. Restaurants" value={find.query} onChange={(e) => setFind({ ...find, query: e.target.value })} />
          <Input required placeholder="Area, e.g. Kukatpally, Hyderabad" value={find.location} onChange={(e) => setFind({ ...find, location: e.target.value })} />
          <Select value={find.limit} onChange={(e) => setFind({ ...find, limit: e.target.value })}>{["10", "20", "40", "60"].map((n) => <option key={n} value={n}>{n} results</option>)}</Select>
          <Button type="submit" variant="dark" loading={busy === "search"} icon={<Search className="size-4" />}>Find businesses</Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => <button key={s} onClick={() => setFind({ ...find, query: s })} className="rounded-full border border-line px-3 py-1 text-xs text-muted transition hover:border-ink/40 hover:text-ink">{s}</button>)}
        </div>
      </Card>

      {/* Pipeline */}
      <div className="mt-6 flex flex-wrap items-center gap-1.5">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => { setTab(t.id); setSel(new Set()); }} className={cx("flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm transition", tab === t.id ? "bg-[#232825] text-white" : "bg-panel text-muted hover:text-ink", t.id === "attention" && (d.data?.counts.attention || 0) > 0 && tab !== t.id && "text-amber-700")}>
            {t.label}<span className={cx("text-xs", tab === t.id ? "text-white/60" : "opacity-60")}>{d.data?.counts[t.id || "all"] ?? 0}</span>
          </button>
        ))}
        <Input className="ml-auto h-9 w-56" placeholder="Search leads" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {chosen.length > 0 && (
        <div className="sticky top-2 z-10 mt-3 flex flex-wrap items-center gap-2 rounded-full bg-[#232825] p-1.5 pl-5 text-sm text-white shadow-xl">
          <span>{chosen.length} selected</span>
          <span className="mx-1 h-4 w-px bg-white/20" />
          {canDraft.length > 0 && <Button size="sm" className="bg-white/15 text-white" loading={busy === "draft"} icon={<Sparkles className="size-3.5" />} onClick={() => void draft()}>Write messages ({canDraft.length})</Button>}
          {canSend.length > 0 && <Button size="sm" loading={busy === "send"} icon={<Send className="size-3.5" />} onClick={() => void approve(canSend.map((l) => l.draft!.id))}>Approve & send ({canSend.length})</Button>}
          <button onClick={() => setSel(new Set())} className="ml-auto grid size-8 place-items-center rounded-full hover:bg-white/10" aria-label="Clear selection"><X className="size-4" /></button>
        </div>
      )}

      <Card className="mt-3 overflow-hidden">
        {leads.length === 0 ? (
          <div className="px-6 py-16 text-center text-muted">{d.loading ? "Loading…" : tab ? "Nothing here yet." : "Search for a type of business and an area to find your first leads."}</div>
        ) : (
          <div className="divide-y divide-line">
            <div className="flex items-center gap-3 px-4 py-2.5 text-xs text-muted">
              <input type="checkbox" className="size-4 accent-[#232825]" checked={chosen.length === leads.length} onChange={(e) => setSel(e.target.checked ? new Set(leads.map((l) => l.id)) : new Set())} aria-label="Select all" />
              <span>Business</span><span className="ml-auto hidden md:block">Fit</span>
            </div>
            {leads.map((l) => (
              <div key={l.id} className={cx("flex items-start gap-3 px-4 py-3.5 transition hover:bg-panel-2", sel.has(l.id) && "bg-panel-2")}>
                <input type="checkbox" className="mt-1 size-4 accent-[#232825]" checked={sel.has(l.id)} onChange={() => toggle(l.id)} aria-label={`Select ${l.name}`} />
                <button onClick={() => setOpen(l.id)} className="min-w-0 flex-1 text-left">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{l.name}</span>
                    <Badge tone={STATUS_TONE[l.status] || "gray"}>{l.status.replace(/_/g, " ")}</Badge>
                    {l.draft?.needs_human ? <Badge tone="amber"><AlertTriangle className="size-3" />needs you</Badge> : null}
                    {l.rating != null && <span className="flex items-center gap-0.5 text-xs text-muted"><Star className="size-3 fill-amber-400 text-amber-400" />{l.rating} ({l.reviews})</span>}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted">{l.category} · {l.area} · {l.email || <span className="text-amber-700">no email: phone/WhatsApp</span>}</span>
                  {l.gaps.length > 0 && <span className="mt-1.5 flex flex-wrap gap-1">{l.gaps.slice(0, 3).map((g) => <span key={g} className="rounded-full bg-panel-2 px-2 py-0.5 text-[11px] text-muted">{g}</span>)}</span>}
                  {l.draft && <span className="mt-1.5 block truncate text-[13px]"><span className="text-muted">Draft: </span>{l.draft.subject || l.draft.body.slice(0, 80)}</span>}
                  {!l.draft && l.last && <span className="mt-1.5 block truncate text-[13px]"><span className="text-muted">{l.last.direction === "in" ? "They said" : "We said"} {timeAgo(l.last.created_at)}: </span>{l.last.body.slice(0, 100)}</span>}
                </button>
                <div className="hidden w-24 shrink-0 md:block">
                  <div className="h-1.5 overflow-hidden rounded-full bg-panel-2"><div className="h-full rounded-full bg-brand" style={{ width: `${l.score}%` }} /></div>
                  <p className="mt-1 text-right text-xs text-muted">{l.score}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {open && <LeadDrawer id={open} onClose={() => setOpen(null)} onChanged={() => void d.reload()} emailOn={Boolean(cfg?.email)} />}
    </div>
  );
}

function Pill({ ok, on, off }: { ok: boolean; on: string; off: string }) {
  return <span className={cx("flex items-center gap-1.5 rounded-full px-3 py-1.5", ok ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200")}>{ok ? <Check className="size-3.5" /> : <AlertTriangle className="size-3.5" />}{ok ? on : off}</span>;
}

function LeadDrawer({ id, onClose, onChanged, emailOn }: { id: string; onClose: () => void; onChanged: () => void; emailOn: boolean }) {
  const toast = useToast();
  const d = useApi<Detail>(`/api/leads/${id}`);
  const [busy, setBusy] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ subject: string; body: string } | null>(null);
  const [reply, setReply] = useState("");
  const [own, setOwn] = useState("");

  const run = async (key: string, fn: () => Promise<unknown>, done?: string) => {
    setBusy(key);
    try {
      await fn();
      if (done) toast(done, "ok");
      await d.reload();
      onChanged();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Something went wrong", "error");
    } finally {
      setBusy(null);
    }
  };

  const l = d.data?.lead;
  const draft = d.data?.messages.filter((m) => m.direction === "out" && (m.status === "draft" || m.status === "failed")).at(-1);
  const thread = d.data?.messages.filter((m) => m.status === "sent" || m.status === "received") || [];
  const withLink = (t: string) => t.replaceAll("{{SAMPLE_LINK}}", d.data?.links.sample || "");
  const waNum = (l?.phone || "").replace(/[^\d]/g, "").replace(/^0+/, "");
  const wa = waNum ? `https://wa.me/${waNum.length === 10 ? "91" + waNum : waNum}?text=${encodeURIComponent(withLink(draft?.body || ""))}` : "";

  return (
    <Modal open onClose={onClose} title={l?.name || "Lead"} wide>
      {!l || !d.data ? <div className="py-16 text-center text-muted">Loading…</div> : (
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          <div className="space-y-4 text-sm">
            {l.demo ? <p className="rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">Sample business for testing. Nothing is really sent.</p> : null}
            <div className="space-y-2">
              <p className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-muted" />{l.address || l.area}</p>
              {l.phone && <p className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0 text-muted" /><a href={`tel:${l.phone}`} className="hover:underline">{l.phone}</a></p>}
              <p className="flex gap-2"><Mail className="mt-0.5 size-4 shrink-0 text-muted" />{l.email || <span className="text-muted">No public email</span>}</p>
              {l.website && <p className="flex gap-2"><Globe className="mt-0.5 size-4 shrink-0 text-muted" /><a href={l.website} target="_blank" rel="noreferrer" className="truncate hover:underline">{l.website}</a></p>}
              {l.maps_url && <a href={l.maps_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-medium hover:underline">Open in Google Maps<ExternalLink className="size-3" /></a>}
            </div>
            {l.gaps.length > 0 && <div className="flex flex-wrap gap-1">{l.gaps.map((g) => <span key={g} className="rounded-full bg-panel-2 px-2 py-0.5 text-xs">{g}</span>)}</div>}
            <div className="flex flex-wrap gap-2">
              <a href={d.data.links.sample} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium">Sample page<ExternalLink className="size-3" /></a>
              <a href={d.data.links.join} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium">Sign-up link<ExternalLink className="size-3" /></a>
            </div>
            <Field label="Status">
              <Select value={l.status} onChange={(e) => void run("status", () => api(`/api/leads/${id}`, { method: "PATCH", body: { status: e.target.value } }))}>
                {Object.keys(STATUS_TONE).map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
              </Select>
            </Field>
            <Field label="Email (if you found one)">
              <EmailEdit initial={l.email} onSave={(email) => void run("email", () => api(`/api/leads/${id}`, { method: "PATCH", body: { email } }), "Email saved")} />
            </Field>
            <Field label="Notes"><NotesEdit initial={l.notes} onSave={(notes) => void run("notes", () => api(`/api/leads/${id}`, { method: "PATCH", body: { notes } }))} /></Field>
          </div>

          <div className="min-w-0 space-y-4">
            {/* Draft awaiting approval */}
            {draft && (
              <div className={cx("rounded-3xl border p-4", draft.needs_human ? "border-amber-300 bg-amber-50/60 dark:bg-amber-950/30" : "border-line")}>
                <p className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted">
                  {draft.needs_human ? <><AlertTriangle className="size-3.5 text-amber-600" />AI needs your help: {draft.error}</> : <>Draft · {draft.channel === "email" ? "email" : "send by phone/WhatsApp"}</>}
                </p>
                {edit ? (
                  <div className="space-y-2">
                    <Input value={edit.subject} onChange={(e) => setEdit({ ...edit, subject: e.target.value })} />
                    <Textarea value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} className="min-h-[200px]" />
                    <div className="flex gap-2">
                      <Button size="sm" loading={busy === "save"} onClick={() => void run("save", () => api(`/api/leads/messages/${draft.id}`, { method: "PATCH", body: edit }).then(() => setEdit(null)))}>Save</Button>
                      <Button size="sm" variant="ghost" onClick={() => setEdit(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {draft.subject && <p className="font-medium">{draft.subject}</p>}
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{withLink(draft.body) || <span className="text-muted">(No reply written. Write one below.)</span>}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {draft.channel === "email" && l.email && draft.body && (
                        <Button size="sm" loading={busy === "approve"} icon={<Send className="size-3.5" />} onClick={() => void run("approve", () => api("/api/leads/approve", { body: { messageIds: [draft.id] } }), emailOn ? "Sent" : "Sent (simulated)")}>Approve & send</Button>
                      )}
                      {draft.channel === "manual" && wa && <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#25d366] px-3.5 text-xs font-medium text-white"><MessageCircle className="size-3.5" />Open in WhatsApp</a>}
                      {draft.channel === "manual" && <Button size="sm" variant="secondary" loading={busy === "manual"} icon={<Check className="size-3.5" />} onClick={() => void run("manual", () => api(`/api/leads/messages/${draft.id}`, { method: "POST" }), "Marked as sent")}>I sent it</Button>}
                      <Button size="sm" variant="secondary" onClick={() => setEdit({ subject: draft.subject, body: draft.body })}>Edit</Button>
                      <Button size="sm" variant="ghost" icon={<Trash2 className="size-3.5" />} loading={busy === "discard"} onClick={() => void run("discard", () => api(`/api/leads/messages/${draft.id}`, { method: "DELETE" }))}>Discard</Button>
                    </div>
                    {draft.channel === "manual" && <p className="mt-2 text-xs text-muted">No public email. Send this yourself from your phone; automatic WhatsApp messages to people who haven&apos;t opted in are against WhatsApp rules.</p>}
                  </>
                )}
              </div>
            )}

            {/* Conversation */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">Conversation</p>
              {thread.length === 0 ? <p className="rounded-2xl bg-panel-2 p-4 text-sm text-muted">Nothing sent yet.</p> : (
                <div className="space-y-2">
                  {thread.map((m) => (
                    <div key={m.id} className={cx("max-w-[88%] rounded-2xl px-4 py-3 text-sm", m.direction === "in" ? "bg-panel-2" : "ml-auto bg-[#232825] text-white")}>
                      <p className={cx("mb-1 text-[11px]", m.direction === "in" ? "text-muted" : "text-white/55")}>
                        {m.direction === "in" ? (m.author === "logged" ? "They said (logged by you)" : "They replied") : m.author === "ai-reply" ? "AI replied" : m.author.startsWith("admin") ? "You" : "AI · first message"} · {timeAgo(m.created_at)}{m.external_id === "simulated" ? " · simulated" : m.external_id === "manual" ? " · sent by you" : ""}
                      </p>
                      <p className="whitespace-pre-wrap leading-relaxed">{m.direction === "out" ? withLink(m.body) : m.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Log a reply */}
            <div className="rounded-3xl border border-line p-4">
              <p className="text-sm font-medium">Did they reply by phone, WhatsApp or email?</p>
              <p className="text-xs text-muted">Paste what they said. The AI decides what it means and replies (or asks you if unsure).</p>
              <Textarea className="mt-2 min-h-[70px]" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="e.g. Yes interested, how much does it cost?" />
              <Button size="sm" className="mt-2" variant="dark" loading={busy === "reply"} disabled={!reply.trim()} icon={<Sparkles className="size-3.5" />}
                onClick={() => void run("reply", () => api<{ decision: { intent: string } }>(`/api/leads/${id}`, { body: { action: "log_reply", text: reply } }).then((r) => { setReply(""); toast(`AI read it as: ${r.decision.intent.replace(/_/g, " ")}`, "info"); }))}>Let AI handle it</Button>
            </div>

            {l.email && (
              <div className="rounded-3xl border border-line p-4">
                <p className="text-sm font-medium">Write your own email</p>
                <Textarea className="mt-2 min-h-[70px]" value={own} onChange={(e) => setOwn(e.target.value)} />
                <Button size="sm" className="mt-2" variant="secondary" loading={busy === "own"} disabled={!own.trim()} icon={<Send className="size-3.5" />}
                  onClick={() => void run("own", () => api(`/api/leads/${id}`, { body: { action: "send", body: own } }).then(() => setOwn("")), "Sent")}>Send now</Button>
              </div>
            )}
            {l.status === "onboarded" && <p className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-800"><UserCheck className="size-4" />This business signed up and is now a customer.</p>}
          </div>
        </div>
      )}
    </Modal>
  );
}

function EmailEdit({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(initial);
  return <div className="flex gap-2"><Input value={v} onChange={(e) => setV(e.target.value)} placeholder="name@business.com" />{v !== initial && <Button size="sm" onClick={() => onSave(v)}>Save</Button>}</div>;
}
function NotesEdit({ initial, onSave }: { initial: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(initial);
  return <Textarea value={v} onChange={(e) => setV(e.target.value)} onBlur={() => v !== initial && onSave(v)} className="min-h-[70px]" placeholder="Visited the shop, owner is Ravi…" />;
}
