"use client";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Palette, Clapperboard, Wand2, Check, RotateCcw, Download, Globe, CalendarPlus, CheckCircle2, Sparkles, PackageCheck, Pencil, Copy } from "lucide-react";
import { api, useApi, uploadFile, waitForJob, download, timeAgo, type AssetView, type Brief, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetThumb } from "@/components/assets";
import { PosterCanvas, exportPoster, FORMATS, type FormatId, type PosterData } from "@/components/poster/engine";
import { Button, Card, Badge, StatusBadge, Modal, Field, Input, Select, Textarea, Spinner, PageHeader, useToast, cx } from "@/components/ui";

type Detail = {
  campaign: { id: string; title: string; status: string; brief: Brief; revisions_used: number; revisions_allowed: number; estimated_credits: number; created_at: string };
  assets: AssetView[]; jobs: JobView[]; approvals: { id: string; decision: string; note: string; created_at: string; asset_id: string | null }[];
  posts: { id: string; platform: string; scheduled_at: string; status: string; asset_id: string }[];
};
type Variant = { headline: string; subheadline: string; offer: string; cta: string; caption: string; hashtags: string[]; image_prompt: string };
const INDUSTRY_TEMPLATES: Record<string, string[]> = { jewellery: ["luxe", "festive", "minimal"], restaurant: ["splash", "story", "bold"], fashion: ["bold", "split", "story"], real_estate: ["estate", "split", "minimal"], gym: ["bold", "story", "split"], salon: ["minimal", "luxe", "story"], general: ["minimal", "split", "bold"] };

function CampaignInner() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const { me, refresh } = useMe();
  const toast = useToast();
  const d = useApi<Detail>(`/api/campaigns/${id}`);
  const [producing, setProducing] = useState<string | null>(null);
  const [render, setRender] = useState<{ template: string; format: FormatId; data: PosterData } | null>(null);
  const renderRef = useRef<HTMLDivElement>(null);
  const [revision, setRevision] = useState<AssetView | "campaign" | null>(null);
  const [note, setNote] = useState("");
  const [schedule, setSchedule] = useState<AssetView | null>(null);
  const [sched, setSched] = useState({ platform: "instagram", when: "", caption: "" });
  const started = useRef(false);

  const b = me.business;
  const brief = d.data?.campaign.brief;

  /** Automatic production: AI copy → AI background → poster composition for each poster/story deliverable. */
  const produce = async () => {
    if (!brief) return;
    const jobs = brief.deliverables.filter((x) => x.type === "poster" || x.type === "story");
    const total = jobs.reduce((a, x) => a + x.count, 0);
    if (!total) return toast("No poster deliverables — open the Video Generator for videos.", "info");
    const templates = INDUSTRY_TEMPLATES[b.industry] || INDUSTRY_TEMPLATES.general;
    try {
      await api(`/api/campaigns/${id}`, { method: "PATCH", body: { status: "in_production" } });
      setProducing("Writing copy with your AI copywriter…");
      const { variants } = await api<{ variants: Variant[] }>("/api/generate/copy", { body: { goal: brief.goal || brief.title, offer: brief.offer, offer_terms: brief.offer_terms, product: brief.products, style: brief.style, language: brief.language, count: Math.min(4, total) } });
      let n = 0;
      for (const del of jobs) {
        for (let i = 0; i < del.count; i++, n++) {
          const v = variants[n % variants.length];
          const format = (del.type === "story" ? "9:16" : del.format) as FormatId;
          setProducing(`Generating background ${n + 1} of ${total}…`);
          const { job } = await api<{ job: JobView }>("/api/generate/image", { body: { prompt: v.image_prompt, aspect: format, campaignId: id, title: `Background ${n + 1}` } });
          const done = job.status === "succeeded" || job.status === "failed" ? job : await waitForJob(job.id);
          setProducing(`Designing ${del.type} ${n + 1} of ${total}…`);
          const data: PosterData = {
            headline: v.headline, subheadline: v.subheadline, offer: brief.offer ? v.offer || brief.offer : "", cta: v.cta, badge: brief.occasion,
            businessName: b.name || "Your Business", contact: [b.location, b.phone].filter(Boolean).join(" · "), logoUrl: b.logo_url, productUrl: null,
            backgroundUrl: done.asset?.url ?? null, colors: b.colors, headingFont: b.fonts?.heading || "Playfair Display", bodyFont: b.fonts?.body || "Inter",
          };
          const template = del.type === "story" ? "story" : templates[n % templates.length];
          setRender({ template, format, data });
          await new Promise((r) => setTimeout(r, 900)); // let images & fonts paint
          const blob = await exportPoster(renderRef.current!, format, "png");
          await uploadFile(blob, { kind: "poster", title: `${v.headline} (${del.type} ${format})`, campaignId: id, width: FORMATS[format].w, height: FORMATS[format].h, filename: "poster.png", meta: { template, format, data, caption: `${v.caption}\n\n${v.hashtags.join(" ")}` } });
        }
      }
      await api(`/api/campaigns/${id}`, { method: "PATCH", body: { status: "review" } });
      toast(`${total} design(s) ready for your review`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Production stopped", "error");
    } finally {
      setRender(null);
      setProducing(null);
      void d.reload();
      void refresh();
    }
  };

  useEffect(() => {
    if (params.get("produce") && d.data && !started.current && !d.data.assets.some((a) => a.kind === "poster")) {
      started.current = true;
      void produce();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, d.data]);

  const review = async (decision: "approved" | "revision", assetId?: string) => {
    const r = await api<{ warning: string | null }>(`/api/campaigns/${id}/review`, { body: { decision, assetId, note } });
    if (r.warning) toast(r.warning, "info");
    else toast(decision === "approved" ? "Approved" : "Revision requested");
    setRevision(null);
    setNote("");
    void d.reload();
  };
  const togglePublic = async (a: AssetView) => {
    await api(`/api/assets/${a.id}`, { method: "PATCH", body: { is_public: !a.is_public } });
    void d.reload();
  };
  const doSchedule = async () => {
    if (!schedule) return;
    await api("/api/calendar", { body: { platform: sched.platform, scheduled_at: new Date(sched.when).toISOString(), caption: sched.caption, asset_id: schedule.id, campaign_id: id, status: "scheduled" } });
    toast("Added to your content calendar");
    setSchedule(null);
    void d.reload();
  };

  if (!d.data) return <div className="grid h-64 place-items-center"><Spinner /></div>;
  const { campaign, assets, jobs, approvals, posts } = d.data;
  const deliverables = assets.filter((a) => a.kind === "poster" || a.kind === "video");
  const allApproved = deliverables.length > 0 && deliverables.every((a) => a.status === "approved");

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={campaign.title} subtitle={`Created ${timeAgo(campaign.created_at)} · Revisions ${campaign.revisions_used}/${campaign.revisions_allowed} · Est. ${campaign.estimated_credits} credits`}
        actions={<>
          <StatusBadge status={campaign.status} />
          <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => setRevision("campaign")}>Request changes</Button>
          {allApproved && campaign.status !== "delivered" && <Button icon={<PackageCheck className="size-4" />} onClick={async () => { await api(`/api/campaigns/${id}`, { method: "PATCH", body: { status: "delivered" } }); void d.reload(); }}>Mark delivered</Button>}
          {!allApproved && deliverables.length > 0 && <Button icon={<Check className="size-4" />} onClick={() => void review("approved")}>Approve campaign</Button>}
        </>} />

      {producing && (
        <Card className="mb-5 flex items-center gap-3 border-brand/40 bg-pink-50/60 p-4 dark:bg-pink-500/5">
          <Spinner className="text-brand" />
          <div><p className="font-medium">Your AI team is producing this campaign</p><p className="text-sm text-muted">{producing}</p></div>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Card className="p-5">
            <p className="mb-3 text-sm font-semibold">Deliverables</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {campaign.brief.deliverables.map((del, i) => {
                const made = assets.filter((a) => (del.type === "video" ? a.kind === "video" : del.type === "caption" ? false : a.kind === "poster")).length;
                return (
                  <div key={i} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                    <div className="flex items-center gap-3">
                      <span className={cx("grid size-10 place-items-center rounded-xl", del.type === "video" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15" : "bg-rose-100 text-rose-600 dark:bg-rose-500/15")}>{del.type === "video" ? <Clapperboard className="size-5" /> : del.type === "caption" ? <Copy className="size-5" /> : <Palette className="size-5" />}</span>
                      <div><p className="text-sm font-medium capitalize">{del.count} × {del.type}</p><p className="text-xs text-muted">{del.format}{del.duration ? ` · ${del.duration}s` : ""}{del.type !== "caption" ? ` · ${made} made` : " · included with designs"}</p></div>
                    </div>
                    {del.type === "video" ? <Link href={`/create/video?campaignId=${id}&format=${del.format}`}><Button size="sm">Create</Button></Link>
                      : del.type !== "caption" ? <Link href={`/create/poster?campaignId=${id}&format=${del.type === "story" ? "9:16" : del.format}`}><Button size="sm" variant="secondary">Design</Button></Link> : null}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button icon={<Sparkles className="size-4" />} loading={Boolean(producing)} onClick={() => void produce()}>{assets.some((a) => a.kind === "poster") ? "Produce more designs with AI" : "Produce posters with AI"}</Button>
              <Link href={`/create/video?campaignId=${id}`}><Button variant="secondary" icon={<Clapperboard className="size-4" />}>Produce the video</Button></Link>
            </div>
          </Card>

          <div>
            <p className="mb-3 text-sm font-semibold">Review & approve ({deliverables.length})</p>
            {!deliverables.length ? <Card className="p-8 text-center text-sm text-muted">Designs appear here for your approval.</Card> : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {deliverables.map((a) => {
                  const cap = String((a.meta as { caption?: string }).caption || "");
                  return (
                    <Card key={a.id} className="overflow-hidden">
                      <div className="relative bg-panel-2">{a.kind === "video" ? <video src={a.url} controls playsInline className="max-h-80 w-full bg-black" /> : <AssetThumb asset={a} className="!h-auto" />}<span className="absolute left-2 top-2"><StatusBadge status={a.status} /></span></div>
                      <div className="space-y-2 p-3">
                        <p className="truncate text-sm font-medium">{a.title}</p>
                        {cap && <p className="line-clamp-2 text-xs text-muted" title={cap}>{cap}</p>}
                        <div className="flex flex-wrap gap-1.5">
                          {a.status !== "approved" && <Button size="sm" icon={<Check className="size-3.5" />} onClick={() => void review("approved", a.id)}>Approve</Button>}
                          <Button size="sm" variant="secondary" icon={<RotateCcw className="size-3.5" />} onClick={() => setRevision(a)}>Revise</Button>
                          {a.kind === "poster" && <Link href={`/create/poster?asset=${a.id}&campaignId=${id}`}><Button size="sm" variant="ghost" icon={<Pencil className="size-3.5" />}>Edit</Button></Link>}
                          <Button size="sm" variant="ghost" icon={<Download className="size-3.5" />} onClick={() => download(a.url, a.title || "deliverable")} />
                          {cap && <Button size="sm" variant="ghost" icon={<Copy className="size-3.5" />} onClick={() => { void navigator.clipboard.writeText(cap); toast("Caption copied"); }} />}
                          <Button size="sm" variant="ghost" icon={<CalendarPlus className="size-3.5" />} onClick={() => { setSchedule(a); setSched({ platform: "instagram", when: new Date(Date.now() + 864e5).toISOString().slice(0, 16), caption: cap }); }} />
                          <Button size="sm" variant="ghost" icon={<Globe className={cx("size-3.5", a.is_public ? "text-brand" : "")} />} title={a.is_public ? "Shown in Explore" : "Share to Explore"} onClick={() => void togglePublic(a)} />
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <Card className="space-y-2 p-5 text-sm">
            <p className="font-semibold">Brief</p>
            {([["Goal", campaign.brief.goal], ["Occasion", campaign.brief.occasion], ["Products", campaign.brief.products], ["Offer", [campaign.brief.offer, campaign.brief.offer_terms].filter(Boolean).join(" — ")], ["Style", campaign.brief.style], ["Audience", campaign.brief.audience], ["Language", campaign.brief.language], ["Platforms", campaign.brief.platforms?.join(", ")]] as const).filter(([, v]) => v).map(([k, v]) => (
              <p key={k}><span className="text-muted">{k}:</span> {v}</p>
            ))}
            {campaign.brief.offer && <p className="flex items-center gap-1 pt-1 text-xs text-emerald-600"><CheckCircle2 className="size-3.5" /> Offer verified by you — QC checks every design against it.</p>}
          </Card>
          {posts.length > 0 && (
            <Card className="p-5 text-sm">
              <p className="mb-2 font-semibold">Scheduled</p>
              {posts.map((p) => <p key={p.id} className="flex justify-between py-1"><span className="capitalize">{p.platform}</span><span className="text-muted">{new Date(p.scheduled_at).toLocaleString()}</span></p>)}
              <Link href="/calendar" className="mt-2 block text-xs text-brand">Open calendar →</Link>
            </Card>
          )}
          <Card className="p-5 text-sm">
            <p className="mb-2 font-semibold">Production log</p>
            {jobs.length ? jobs.slice(0, 10).map((j) => (
              <div key={j.id} className="flex items-center justify-between py-1"><span className="truncate">{j.type.replace("_", " ")} · {j.provider}</span><StatusBadge status={j.status} /></div>
            )) : <p className="text-muted">No generation jobs yet.</p>}
          </Card>
          {approvals.length > 0 && (
            <Card className="p-5 text-sm">
              <p className="mb-2 font-semibold">Approval history</p>
              {approvals.map((a) => <p key={a.id} className="py-1"><Badge tone={a.decision === "approved" ? "green" : "amber"}>{a.decision}</Badge> <span className="text-muted">{a.note || ""} · {timeAgo(a.created_at)}</span></p>)}
            </Card>
          )}
        </div>
      </div>

      {/* Off-screen renderer used by automatic production */}
      {render && <div style={{ position: "fixed", left: -10000, top: 0, width: 400 }} aria-hidden><PosterCanvas ref={renderRef} template={render.template} format={render.format} data={render.data} /></div>}

      <Modal open={revision !== null} onClose={() => setRevision(null)} title="Request changes">
        <p className="mb-3 text-sm text-muted">Tell the AI what to change — e.g. “change the background”, “make it more premium”, “shorter video”. {campaign.revisions_used >= campaign.revisions_allowed ? "Your included revisions are used; changes count as new generations." : `${campaign.revisions_allowed - campaign.revisions_used} included revision(s) left.`}</p>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Make the jewellery look more premium and add our logo" />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setRevision(null)}>Cancel</Button>
          <Button onClick={() => void review("revision", revision && revision !== "campaign" ? revision.id : undefined)}>Send revision request</Button>
          {revision && revision !== "campaign" && revision.kind === "poster" && <Link href={`/create/poster?asset=${revision.id}&campaignId=${id}`}><Button variant="secondary" icon={<Wand2 className="size-4" />}>Edit myself</Button></Link>}
        </div>
      </Modal>

      <Modal open={schedule !== null} onClose={() => setSchedule(null)} title="Schedule post">
        <div className="space-y-3">
          <Field label="Platform"><Select value={sched.platform} onChange={(e) => setSched({ ...sched, platform: e.target.value })}>{["instagram", "facebook", "youtube", "whatsapp", "linkedin"].map((p) => <option key={p}>{p}</option>)}</Select></Field>
          <Field label="Date & time"><Input type="datetime-local" value={sched.when} onChange={(e) => setSched({ ...sched, when: e.target.value })} /></Field>
          <Field label="Caption"><Textarea value={sched.caption} onChange={(e) => setSched({ ...sched, caption: e.target.value })} /></Field>
          {schedule?.status !== "approved" && <p className="text-xs text-amber-600">This design isn&apos;t approved yet — it can only be published after approval.</p>}
          <div className="flex justify-end"><Button onClick={() => void doSchedule()}>Add to calendar</Button></div>
        </div>
      </Modal>
    </div>
  );
}

export default function CampaignPage() {
  return <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}><CampaignInner /></Suspense>;
}
