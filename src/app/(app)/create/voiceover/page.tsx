"use client";
import { useState } from "react";
import Link from "next/link";
import { Clapperboard, Mic, Play, Sparkles, Square, Timer, Volume2 } from "lucide-react";
import { api, useApi, waitForJob, timeAgo, type AssetView, type JobView } from "@/lib/client";
import { useMe } from "@/components/shell";
import { Badge, Button, Card, cx, useToast } from "@/components/ui";
import { IdeaChip, StepTitle } from "@/components/glass";
import { AgentHero } from "@/components/agent";
import { EnginePicker, useEngines } from "@/components/engine-picker";
import { VOICES as ENGINE_VOICES } from "@/lib/engines";

const COLORS = ["from-[#ffd3e6] to-[#ffe9d6]", "from-[#cfe0ff] to-[#dcd3ff]", "from-[#d5f3e6] to-[#d6ecff]"];
const SCRIPTS = [
  { emoji: "💍", label: "Jewellery", text: "Introducing the Royal Bridal Collection. Handcrafted gold, made for your forever. Enjoy 15% off making charges this wedding season at Royal Jewellers, Banjara Hills." },
  { emoji: "🍕", label: "Restaurant", text: "Hungry? Our new weekend special is here! Fresh, hot and full of flavour. Order now and get a free dessert with every family meal." },
  { emoji: "🏋️", label: "Gym", text: "New year, new you. Join today and get two months free on our annual membership. Your fitness journey starts now." },
  { emoji: "🛍️", label: "Sale", text: "The biggest sale of the season is live! Up to 50% off on everything, only till Sunday. Visit our store or shop online today." },
];

export default function VoiceoverPage() {
  const { me, refresh } = useMe();
  const toast = useToast();
  const [text, setText] = useState("");
  const { current } = useEngines();
  const engine = current("voice");
  const VOICES = (ENGINE_VOICES[engine?.id || "browser-voice"] || ENGINE_VOICES["browser-voice"]).map((v, i) => ({ ...v, color: COLORS[i % COLORS.length] }));
  const [picked, setVoice] = useState("");
  const voice = VOICES.some((v) => v.id === picked) ? picked : VOICES[0].id;
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const list = useApi<{ assets: AssetView[] }>("/api/assets?kind=audio");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const secs = Math.round(words / 2.5);

  const preview = () => {
    speechSynthesis.cancel();
    if (playing) return setPlaying(false);
    if (!text.trim()) return toast("Write a script first, or pick an example", "info");
    const u = new SpeechSynthesisUtterance(text);
    u.onend = () => setPlaying(false);
    setPlaying(true);
    speechSynthesis.speak(u);
  };
  const generate = async () => {
    if (!text.trim()) return toast("Write a script first, or pick an example", "info");
    setBusy(true);
    try {
      const { job } = await api<{ job: JobView }>("/api/generate/tts", { body: { text, voice, engine: engine?.id, title: text.slice(0, 50) } });
      const done = job.status === "succeeded" || job.status === "failed" ? job : await waitForJob(job.id);
      if (done.status === "failed") throw new Error(done.error || "Failed");
      if (!done.asset) { toast("Playing your browser's voice. Pick Gemini or ElevenLabs above for a recorded AI voice.", "info"); preview(); }
      else toast("Voice-over created and saved to your Library");
      void list.reload();
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px]">
      <AgentHero tour="voice-hero" title="Voiceover" subtitle="Natural AI narration for your ads, reels and videos"
        steps={["Write the script", "Choose a voice", "Generate & use"]}
        tips={["About 2–3 words per second: 40 words makes a 15-second ad.", "Say your business name and the offer twice. Listeners remember it better.", "End with one clear action: “Call now”, “Visit today”, “Order on WhatsApp”."]}>
        {engine?.id === "browser-voice" && <Badge tone="amber">Browser voice preview</Badge>}
      </AgentHero>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-5">
          <StepTitle n={1} title="Write the script" hint="Or start from an example" right={<span className="flex items-center gap-1 rounded-full bg-[#f3f5fb] px-2.5 py-1 text-[11.5px] text-muted dark:bg-white/10"><Timer className="size-3.5" />{words} words · ~{secs}s</span>} />
          <div className="mb-3 flex flex-wrap gap-1.5">{SCRIPTS.map((s) => <IdeaChip key={s.label} emoji={s.emoji} label={s.label} active={text === s.text} onClick={() => setText(s.text)} />)}</div>
          <div data-tour="voice-script" className="rounded-2xl border border-[#e4e7f1] bg-white p-3 focus-within:border-[#5b8def] focus-within:ring-4 focus-within:ring-[#5b8def]/10 dark:border-white/10 dark:bg-white/5">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} placeholder="Introducing the Royal Bridal Collection. Handcrafted gold, made for your forever…" className="w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted" />
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#eef1f8] dark:bg-white/10"><div className={cx("h-full rounded-full transition-all", secs > 45 ? "bg-amber-400" : "bg-gradient-to-r from-[#5b8def] to-[#9b7bf3]")} style={{ width: `${Math.min(100, (secs / 45) * 100)}%` }} /></div>
          <p className="mt-1 text-[11.5px] text-muted">{secs > 45 ? "Long script. Most ads work best under 30 seconds." : "Reels and stories: 15–30 seconds is ideal."}</p>
        </Card>

        <Card className="h-fit p-5">
          <StepTitle n={2} title="Choose a voice" />
          <EnginePicker kind="voice" className="mb-3" />
          <div data-tour="voice-voice" className="space-y-2">
            {VOICES.map((v) => (
              <button key={v.id} onClick={() => setVoice(v.id)} className={cx("flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition", voice === v.id ? "border-[#5b8def] bg-[#f3f7ff] ring-4 ring-[#5b8def]/10 dark:bg-white/10" : "border-[#e4e7f1] bg-white hover:border-[#b9cbf7] dark:border-white/10 dark:bg-white/5")}>
                <span className={cx("grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-[#3b4565]", v.color)}><Volume2 className="size-5" /></span>
                <span className="min-w-0"><span className="block text-[14px]">{v.name}</span><span className="block truncate text-[12px] text-muted">{v.desc}</span></span>
              </button>
            ))}
          </div>
          <div className="mt-4"><StepTitle n={3} title="Listen & generate" /></div>
          <div className="grid gap-2">
            <span data-tour="voice-preview"><Button variant="secondary" className="w-full" icon={playing ? <Square className="size-4" /> : <Play className="size-4" />} onClick={preview}>{playing ? "Stop preview" : "Quick preview (free)"}</Button></span>
            <span data-tour="voice-generate"><Button size="lg" className="w-full" icon={<Sparkles className="size-4" />} loading={busy} onClick={() => void generate()}>Generate voice-over</Button></span>
          </div>
        </Card>
      </div>

      <div data-tour="voice-list" className="mt-6">
        <p className="mb-3 flex items-center justify-between text-[15px]"><span>Your voice-overs</span><Link href="/create/video" className="flex items-center gap-1 text-[12.5px] text-[#4c74d9] hover:underline"><Clapperboard className="size-3.5" />Add to a video →</Link></p>
        <div className="grid gap-2 md:grid-cols-2">
          {list.data?.assets.length ? list.data.assets.map((a) => (
            <Card key={a.id} className="flex items-center gap-3 p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eef3ff] text-[#4c74d9] dark:bg-white/10"><Mic className="size-4" /></span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px]">{a.title}</span><span className="block text-[11px] text-muted">{timeAgo(a.created_at)}</span></span>
              <audio controls src={a.url} className="h-9 w-48" />
            </Card>
          )) : <Card className="p-6 text-center text-[13px] text-muted md:col-span-2">No voice-overs yet.</Card>}
        </div>
      </div>
    </div>
  );
}
