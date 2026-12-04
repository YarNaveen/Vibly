"use client";
import { useState } from "react";
import { Mic, Play, Sparkles } from "lucide-react";
import { api, useApi, waitForJob, type AssetView, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { Button, Card, Field, Select, Textarea, PageHeader, useToast, Badge } from "@/components/ui";

const VOICES = [
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Sarah — warm female" },
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam — deep male" },
  { id: "JBFqnCBsd6RMkjVDRZzb", name: "George — mature narrator" },
];

export default function VoiceoverPage() {
  const { me, refresh } = useMe();
  const toast = useToast();
  const [text, setText] = useState("");
  const [voice, setVoice] = useState(VOICES[0].id);
  const [busy, setBusy] = useState(false);
  const list = useApi<{ assets: AssetView[] }>("/api/assets?kind=audio");

  const preview = () => {
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };
  const generate = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      const { job } = await api<{ job: JobView }>("/api/generate/tts", { body: { text, voice, title: text.slice(0, 50) } });
      const done = job.status === "succeeded" || job.status === "failed" ? job : await waitForJob(job.id);
      if (done.status === "failed") throw new Error(done.error || "Failed");
      if (!done.asset) { toast("Demo mode: playing a browser voice. Add KIE_API_KEY for recorded AI voices.", "info"); preview(); }
      void list.reload();
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Voiceover Generator" subtitle="Natural AI narration for your ads" icon={<Mic className="size-5 text-teal-500" />} actions={me.providers.tts !== "kie" && <Badge tone="amber">Browser voice (demo)</Badge>} />
      <Card className="space-y-4 p-5">
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Introducing the Royal Bridal Collection. Handcrafted gold, made for your forever. Enjoy 15% off making charges this wedding season at Royal Jewellers, Banjara Hills." className="min-h-[140px] text-[15px]" />
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Voice" className="w-64"><Select value={voice} onChange={(e) => setVoice(e.target.value)}>{VOICES.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</Select></Field>
          <Button variant="secondary" icon={<Play className="size-4" />} onClick={preview}>Quick preview</Button>
          <Button icon={<Sparkles className="size-4" />} loading={busy} onClick={() => void generate()}>Generate voice-over</Button>
        </div>
      </Card>
      <h2 className="mb-3 mt-8 text-sm font-semibold">Your voice-overs</h2>
      <div className="space-y-2">
        {list.data?.assets.length ? list.data.assets.map((a) => (
          <Card key={a.id} className="flex items-center justify-between gap-3 p-3"><span className="truncate text-sm">{a.title}</span><audio controls src={a.url} className="h-9" /></Card>
        )) : <p className="text-sm text-muted">None yet.</p>}
      </div>
    </div>
  );
}
