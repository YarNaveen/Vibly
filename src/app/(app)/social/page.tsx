"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Share2, Camera as Instagram, ThumbsUp as Facebook, PlaySquare as Youtube, Briefcase as Linkedin, MessageCircle, Trash2, ShieldCheck } from "lucide-react";
import { api, useApi, timeAgo } from "@/lib/client";
import { Button, Card, PageHeader, Badge, useToast } from "@/components/ui";

type Acc = { id: string; platform: string; account_name: string; status: string; created_at: string };
const PLATFORMS = [
  { id: "instagram", name: "Instagram", icon: Instagram, note: "Professional (Business/Creator) account linked to a Facebook Page", ready: true },
  { id: "facebook", name: "Facebook Pages", icon: Facebook, note: "Publish photos and videos to your Page", ready: true },
  { id: "youtube", name: "YouTube", icon: Youtube, note: "YouTube Data API — coming soon", ready: false },
  { id: "linkedin", name: "LinkedIn", icon: Linkedin, note: "Company pages — coming soon", ready: false },
  { id: "whatsapp", name: "WhatsApp", icon: MessageCircle, note: "Use your AI assistant on WhatsApp (set number in Brand Studio)", ready: false },
];

function SocialInner() {
  const d = useApi<{ accounts: Acc[]; metaConfigured: boolean; publicBaseUrl: boolean }>("/api/social");
  const params = useSearchParams();
  const toast = useToast();
  const connect = (id: string) => {
    if (!d.data?.metaConfigured) return toast("The platform's Meta app isn't configured yet (META_APP_ID / META_APP_SECRET).", "error");
    location.href = `/api/social/connect/${id}`;
  };
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Social Accounts" subtitle="Connect with official OAuth — we never ask for your passwords" icon={<Share2 className="size-5" />} />
      {params.get("connected") && <Card className="mb-4 p-3 text-sm text-emerald-600">Connected {params.get("connected")} account(s).</Card>}
      {params.get("error") && <Card className="mb-4 p-3 text-sm text-red-600">Connection failed. Please try again.</Card>}
      <div className="grid gap-4 md:grid-cols-2">
        {PLATFORMS.map((p) => {
          const accs = d.data?.accounts.filter((a) => a.platform === p.id) || [];
          return (
            <Card key={p.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-panel-2"><p.icon className="size-5" /></span><div><p className="font-semibold">{p.name}</p><p className="text-xs text-muted">{p.note}</p></div></div>
                {p.ready ? <Button size="sm" variant={accs.length ? "secondary" : "primary"} onClick={() => connect(p.id)}>{accs.length ? "Reconnect" : "Connect"}</Button> : <Badge>Soon</Badge>}
              </div>
              {accs.map((a) => (
                <div key={a.id} className="mt-3 flex items-center justify-between rounded-xl bg-panel-2 px-3 py-2 text-sm">
                  <span>{a.account_name} <span className="text-xs text-muted">· {timeAgo(a.created_at)}</span></span>
                  <button onClick={async () => { await api(`/api/social/${a.id}`, { method: "DELETE" }); void d.reload(); }} className="text-muted hover:text-red-500"><Trash2 className="size-4" /></button>
                </div>
              ))}
            </Card>
          );
        })}
      </div>
      <Card className="mt-5 flex gap-3 p-5 text-sm text-muted">
        <ShieldCheck className="size-5 shrink-0 text-emerald-500" />
        <p>Publishing uses Meta&apos;s Graph API with the permissions you approve. Only content you have approved can be published, and Instagram allows up to 100 API posts per 24 hours. {d.data && !d.data.publicBaseUrl && "Server note: set PUBLIC_BASE_URL so Meta can fetch your media."}</p>
      </Card>
    </div>
  );
}
export default function SocialPage() { return <Suspense><SocialInner /></Suspense>; }
