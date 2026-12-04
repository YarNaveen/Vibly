"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, Paperclip, Mic, MicOff, Volume2, Plus, Trash2, Clapperboard, Palette, Megaphone, MessageSquareText, CheckCircle2, Sparkles, MessageCircle, X } from "lucide-react";
import { api, useApi, timeAgo, type AssetView, type Brief } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetPicker, AssetThumb } from "@/components/assets";
import { Button, Badge, Spinner, cx, useToast } from "@/components/ui";

type Msg = { id: string; role: "user" | "assistant"; content: string; created_at: string; meta: { attachments?: string[]; brief_ready?: boolean; brief?: Brief | null; quick_replies?: string[] } };
type Conv = { id: string; title: string; channel: string; updated_at: string };

const LANG_CODES: Record<string, string> = { english: "en-IN", hindi: "hi-IN", telugu: "te-IN", tamil: "ta-IN", kannada: "kn-IN", malayalam: "ml-IN", marathi: "mr-IN", bengali: "bn-IN", gujarati: "gu-IN" };
const langCode = (l: string) => LANG_CODES[(l || "english").toLowerCase().split(/[ +,]/)[0]] || "en-IN";

type SpeechRec = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void };

function AssistantInner() {
  const { me, refresh } = useMe();
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const convs = useApi<{ conversations: Conv[] }>("/api/conversations");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [attachMap, setAttachMap] = useState<Record<string, AssetView>>({});
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<AssetView[]>([]);
  const [sending, setSending] = useState(false);
  const [picker, setPicker] = useState(false);
  const [listening, setListening] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const recRef = useRef<SpeechRec | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const openConversation = useCallback(async (id: string) => {
    const r = await api<{ messages: Msg[]; attachments: AssetView[] }>(`/api/conversations/${id}`);
    setConversationId(id);
    setMessages(r.messages);
    setAttachMap(Object.fromEntries(r.attachments.map((a) => [a.id, a])));
  }, []);

  const send = useCallback(async (text: string, files: AssetView[] = []) => {
    if ((!text.trim() && !files.length) || sending) return;
    const optimistic: Msg = { id: "tmp" + Date.now(), role: "user", content: text || "(sent photos)", created_at: new Date().toISOString(), meta: { attachments: files.map((f) => f.id) } };
    setAttachMap((m) => ({ ...m, ...Object.fromEntries(files.map((f) => [f.id, f])) }));
    setMessages((m) => [...m, optimistic]);
    setInput("");
    setPending([]);
    setSending(true);
    try {
      const r = await api<{ conversationId: string; message: Msg }>("/api/assistant/chat", { body: { conversationId, message: text, attachments: files.map((f) => f.id) } });
      if (!conversationId) {
        setConversationId(r.conversationId);
        void convs.reload();
      }
      setMessages((m) => [...m, r.message]);
      void refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to send", "error");
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
    } finally {
      setSending(false);
    }
  }, [conversationId, sending, convs, refresh, toast]);

  useEffect(() => {
    if (autoSent.current) return;
    const q = params.get("q");
    if (q) { autoSent.current = true; void send(q); }
    else if (params.get("welcome")) { autoSent.current = true; void send("Hi! I'd like to start marketing my business."); }
  }, [params, send]);

  const confirmBrief = async (msg: Msg) => {
    if (!msg.meta.brief) return;
    setConfirming(msg.id);
    try {
      const r = await api<{ id: string }>("/api/campaigns", { body: { brief: msg.meta.brief, conversationId } });
      toast("Campaign created — your AI team is ready to produce it.");
      router.push(`/campaigns/${r.id}?produce=1`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not create campaign", "error");
      setConfirming(null);
    }
  };

  const toggleMic = () => {
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!Ctor) return toast("Voice input isn't supported in this browser. Try Chrome.", "error");
    if (listening) { recRef.current?.stop(); return; }
    const rec = new Ctor();
    rec.lang = langCode(me.business.language);
    rec.interimResults = true;
    rec.continuous = false;
    const base = input;
    rec.onresult = (e) => setInput((base ? base + " " : "") + Array.from(e.results).map((r) => r[0].transcript).join(""));
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const speak = (text: string) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langCode(me.business.language);
    speechSynthesis.speak(u);
  };

  const remove = async (id: string) => {
    await api(`/api/conversations/${id}`, { method: "DELETE" });
    if (id === conversationId) { setConversationId(null); setMessages([]); }
    void convs.reload();
  };

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
  const STARTERS = [
    { icon: Clapperboard, title: "Create a video", sub: "Product advertisement", text: "I want a promotional video for my products." },
    { icon: Palette, title: "Create a poster", sub: "Promotional design", text: "Design promotional posters for our current offer." },
    { icon: Megaphone, title: "Plan a campaign", sub: "Marketing strategy", text: "Help me plan a marketing campaign for this month." },
    { icon: MessageSquareText, title: "Talk to AI", sub: "Discuss your business", text: "Let me tell you about my business." },
  ];

  return (
    <div className="-mx-5 flex h-[calc(100vh-7.5rem)] gap-4 md:-mx-8 md:px-8 px-5">
      {/* Conversation list */}
      <aside className="hidden w-64 shrink-0 flex-col rounded-2xl border border-line bg-panel p-3 lg:flex">
        <Button variant="secondary" icon={<Plus className="size-4" />} onClick={() => { setConversationId(null); setMessages([]); }}>New conversation</Button>
        <div className="mt-3 flex-1 space-y-1 overflow-y-auto scrollbar-thin">
          {convs.data?.conversations.map((c) => (
            <div key={c.id} className={cx("group flex items-center gap-2 rounded-xl px-3 py-2 text-sm", c.id === conversationId ? "bg-panel-2 font-medium" : "hover:bg-panel-2")}>
              <button onClick={() => void openConversation(c.id)} className="min-w-0 flex-1 text-left">
                <span className="flex items-center gap-1.5 truncate">{c.channel === "whatsapp" && <MessageCircle className="size-3.5 shrink-0 text-emerald-500" />}<span className="truncate">{c.title}</span></span>
                <span className="block text-[11px] text-muted">{timeAgo(c.updated_at)}</span>
              </button>
              <button onClick={() => void remove(c.id)} className="hidden text-muted hover:text-red-500 group-hover:block"><Trash2 className="size-3.5" /></button>
            </div>
          ))}
        </div>
      </aside>

      {/* Chat */}
      <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-line bg-panel">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-pink-500 to-violet-600 text-white"><Sparkles className="size-5" /></div>
            <div>
              <p className="font-semibold leading-tight">Your AI Marketing Assistant</p>
              <p className="text-xs text-muted">{me.business.name || "Your business"} · Business workspace</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-emerald-600"><span className="size-2 rounded-full bg-emerald-500" /> Online{me.providers.llm === "demo" && <Badge tone="amber" className="ml-2">Demo AI</Badge>}</span>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-6 scrollbar-thin">
          {messages.length === 0 && !sending && (
            <div className="mx-auto max-w-2xl py-8 text-center">
              <p className="font-display text-2xl font-bold">What would you like to promote today?</p>
              <p className="mt-2 text-muted">Tell me about your new product, offer, festival or marketing goal. I&apos;ll plan the campaign for you.</p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button key={s.title} onClick={() => void send(s.text)} className="flex items-center gap-3 rounded-2xl border border-line p-4 text-left hover:border-brand hover:bg-panel-2">
                    <span className="grid size-10 place-items-center rounded-xl bg-panel-2"><s.icon className="size-5" /></span>
                    <span><span className="block font-medium">{s.title}</span><span className="text-sm text-muted">{s.sub}</span></span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={cx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div className={cx("max-w-[80%]", m.role === "user" && "items-end")}>
                {m.meta.attachments?.length ? (
                  <div className="mb-2 flex flex-wrap justify-end gap-2">
                    {m.meta.attachments.map((id) => attachMap[id] && <div key={id} className="size-24 overflow-hidden rounded-xl"><AssetThumb asset={attachMap[id]} /></div>)}
                  </div>
                ) : null}
                <div className={cx("whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed", m.role === "user" ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-panel-2")}>
                  {m.content}
                </div>
                {m.role === "assistant" && (
                  <button onClick={() => speak(m.content)} className="mt-1 flex items-center gap-1 text-xs text-muted hover:text-ink"><Volume2 className="size-3.5" /> Listen</button>
                )}
                {m.meta.brief_ready && m.meta.brief && (
                  <div className="mt-3 rounded-2xl border border-brand/40 bg-pink-50/50 p-4 dark:bg-pink-500/5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand">Campaign brief</p>
                    <p className="mt-1 font-display text-lg font-semibold">{m.meta.brief.title}</p>
                    <ul className="mt-2 space-y-1 text-sm">
                      {m.meta.brief.deliverables.map((d, i) => <li key={i} className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-500" /> {d.count} × {d.type}{d.type === "video" ? ` · ${d.duration}s` : ""} · {d.format}</li>)}
                    </ul>
                    <div className="mt-3 grid gap-1 text-sm text-muted">
                      {m.meta.brief.offer && <span><b className="text-ink">Offer:</b> {m.meta.brief.offer}{m.meta.brief.offer_terms ? ` (${m.meta.brief.offer_terms})` : ""}</span>}
                      {m.meta.brief.style && <span><b className="text-ink">Style:</b> {m.meta.brief.style}</span>}
                      {m.meta.brief.platforms?.length ? <span><b className="text-ink">Platforms:</b> {m.meta.brief.platforms.join(", ")}</span> : null}
                    </div>
                    {m.id === lastAssistant?.id && (
                      <div className="mt-4 flex gap-2">
                        <Button loading={confirming === m.id} onClick={() => void confirmBrief(m)}>Confirm & create campaign</Button>
                        <Button variant="secondary" onClick={() => setInput("Change: ")}>Request changes</Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && <div className="flex items-center gap-2 text-sm text-muted"><Spinner className="size-4" /> Your assistant is thinking…</div>}
          <div ref={endRef} />
        </div>

        {lastAssistant?.meta.quick_replies?.length && !sending ? (
          <div className="flex flex-wrap gap-2 px-5 pb-2">
            {lastAssistant.meta.quick_replies.map((q) => <button key={q} onClick={() => void send(q)} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-brand hover:text-brand">{q}</button>)}
          </div>
        ) : null}

        <div className="border-t border-line p-4">
          {pending.length > 0 && (
            <div className="mb-3 flex gap-2">
              {pending.map((p) => (
                <div key={p.id} className="relative size-16 overflow-hidden rounded-xl">
                  <AssetThumb asset={p} />
                  <button onClick={() => setPending((x) => x.filter((y) => y.id !== p.id))} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X className="size-3" /></button>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); void send(input, pending); }} className="flex items-end gap-2 rounded-2xl border border-line bg-panel-2 p-2 focus-within:border-brand">
            <button type="button" onClick={() => setPicker(true)} className="rounded-xl p-2 text-muted hover:bg-panel hover:text-ink" title="Attach photos"><Paperclip className="size-5" /></button>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input, pending); } }} rows={1} placeholder="Describe your marketing requirements…" className="max-h-40 flex-1 resize-none bg-transparent px-1 py-2 text-[15px] outline-none placeholder:text-muted" />
            <button type="button" onClick={toggleMic} className={cx("rounded-xl p-2", listening ? "bg-red-500 text-white" : "text-muted hover:bg-panel hover:text-ink")} title="Speak">{listening ? <MicOff className="size-5" /> : <Mic className="size-5" />}</button>
            <Button type="submit" disabled={sending || (!input.trim() && !pending.length)} className="h-10 w-10 !px-0"><Send className="size-4" /></Button>
          </form>
          <p className="mt-2 text-center text-[11px] text-muted">The assistant only uses prices and offers you confirm. You approve everything before it is published.</p>
        </div>
      </section>
      <AssetPicker open={picker} onClose={() => setPicker(false)} multiple title="Attach product photos" onPick={(a) => setPending((p) => [...p, ...a])} />
    </div>
  );
}

export default function AssistantPage() {
  return <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}><AssistantInner /></Suspense>;
}
