"use client";
import { EnginePicker } from "@/components/engine-picker";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mic, MicOff, Volume2, Plus, Trash2, Clapperboard, Palette, Megaphone, MessageSquareText, MessageCircle, X, Search, Lightbulb, ArrowUp } from "lucide-react";
import { Mascot } from "@/components/glass";
import { api, useApi, timeAgo, type AssetView, type Brief } from "@/lib/client";
import { useMe } from "@/components/shell";
import { AssetPicker, AssetThumb } from "@/components/assets";
import { Button, Spinner, cx, useToast } from "@/components/ui";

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
  const [convQ, setConvQ] = useState("");
  const [pending, setPending] = useState<AssetView[]>([]);
  const [sending, setSending] = useState(false);
  const [picker, setPicker] = useState(false);
  const [listening, setListening] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const recRef = useRef<SpeechRec | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);

  useEffect(() => {
    if (messages.length || sending) endRef.current?.scrollIntoView({ behavior: "smooth" });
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
    else if (params.get("c")) { autoSent.current = true; void openConversation(params.get("c")!); }
  }, [params, send, openConversation]);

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

  const filtered = (convs.data?.conversations || []).filter((c) => c.title.toLowerCase().includes(convQ.toLowerCase()));
  const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
  const groups = [["Today", filtered.filter((c) => isToday(c.updated_at))], ["Older", filtered.filter((c) => !isToday(c.updated_at))]] as const;
  const active = convs.data?.conversations.find((c) => c.id === conversationId);
  const newChat = () => { setConversationId(null); setMessages([]); };

  return (
    <div className="mx-auto flex h-[calc(100vh-64px)] max-w-[1500px] flex-col">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-light-display text-[40px] leading-tight">Chat</h1>
          <p className="mt-0.5 text-[14px] text-muted">Plan campaigns, posters and videos with your AI marketing team.</p>
        </div>
        <button onClick={newChat} className="btn-blue flex items-center gap-2 rounded-2xl px-5 py-2.5 text-[14.5px]"><Plus className="size-4" /> New chat</button>
      </div>

      <div className="flex min-h-0 flex-1 gap-5">
        {/* Conversation list */}
        <aside className="glass hidden w-[340px] shrink-0 flex-col rounded-[28px] p-4 lg:flex">
          <div className="flex items-center gap-2 rounded-2xl border border-white bg-white/85 px-4 py-3 shadow-sm dark:border-white/10 dark:bg-white/5">
            <Search className="size-4 text-muted" />
            <input value={convQ} onChange={(e) => setConvQ(e.target.value)} placeholder="Search conversations..." className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted" />
          </div>
          <div className="mt-3 flex-1 overflow-y-auto scrollbar-thin">
            {groups.map(([label, items]) => items.length > 0 && (
              <div key={label}>
                <p className="mb-2 mt-3 px-1 text-[12px] text-muted">{label}</p>
                <div className="space-y-2">
                  {items.map((c) => {
                    const on = c.id === conversationId;
                    return (
                      <div key={c.id} className={cx("group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition", on ? "btn-blue" : "border border-white bg-white/75 hover:bg-white dark:border-white/10 dark:bg-white/5")}>
                        <span className={cx("grid size-9 shrink-0 place-items-center rounded-full", on ? "bg-white/20" : "bg-white shadow-sm dark:bg-white/10")}>{c.channel === "whatsapp" ? <MessageCircle className="size-4 text-emerald-500" /> : <MessageCircle className="size-4" />}</span>
                        <button onClick={() => void openConversation(c.id)} className="min-w-0 flex-1 text-left">
                          <span className="block truncate text-[14px]">{c.title}</span>
                          <span className={cx("block text-[11.5px]", on ? "text-white/75" : "text-muted")}>{isToday(c.updated_at) ? new Date(c.updated_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : new Date(c.updated_at).toLocaleDateString([], { month: "short", day: "numeric" })}</span>
                        </button>
                        <button onClick={() => void remove(c.id)} className={cx("hidden rounded-lg p-1 group-hover:block", on ? "text-white/80 hover:text-white" : "text-muted hover:text-red-500")} title="Delete"><Trash2 className="size-3.5" /></button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {!filtered.length && <p className="px-2 py-8 text-center text-sm text-muted">No conversations yet.</p>}
          </div>
        </aside>

        {/* Chat */}
        <section className="glass flex min-w-0 flex-1 flex-col rounded-[28px]">
          <div className="flex items-center justify-between gap-3 px-6 pb-2 pt-5">
            <div className="flex items-center gap-3">
              <Mascot size={46} still />
              <div>
                <p className="text-[19px] leading-tight">{active?.title || "New conversation"}</p>
                <p className="text-[12.5px] text-muted">{active ? `${isToday(active.updated_at) ? "Today" : new Date(active.updated_at).toLocaleDateString()} · ${new Date(active.updated_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Today"} · {me.business.name || "Your business"}</p>
              </div>
            </div>
            <span className="flex items-center gap-2"><EnginePicker kind="text" compact /><span className="rounded-full bg-[#151a26] px-4 py-2 text-[12.5px] text-white shadow-lg">{me.providers.llm === "demo" ? "Demo AI" : `${messages.length} messages`}</span></span>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 scrollbar-thin">
            {messages.length === 0 && !sending && (
              <div className="mx-auto max-w-2xl py-6 text-center">
                <div className="flex justify-center"><Mascot size={110} /></div>
                <p className="font-light-display mt-3 text-[28px]">What would you like to promote today?</p>
                <p className="mt-1 text-muted">Tell me about your product, offer, festival or goal. I&apos;ll plan the campaign for you.</p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {STARTERS.map((s) => (
                    <button key={s.title} onClick={() => void send(s.text)} className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:bg-white dark:border-white/10 dark:bg-white/5">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#eef2fd] text-[#4c74d9] dark:bg-white/10"><s.icon className="size-5" /></span>
                      <span><span className="block">{s.title}</span><span className="text-sm text-muted">{s.sub}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cx("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cx("max-w-[78%]", m.role === "user" && "items-end")}>
                  {m.meta.attachments?.length ? (
                    <div className="mb-2 flex flex-wrap justify-end gap-2">
                      {m.meta.attachments.map((id) => attachMap[id] && <div key={id} className="size-24 overflow-hidden rounded-2xl"><AssetThumb asset={attachMap[id]} /></div>)}
                    </div>
                  ) : null}
                  {m.role === "user" ? (
                    <div className="btn-blue whitespace-pre-wrap rounded-[24px] px-5 py-3.5 text-[15px] leading-relaxed">{m.content}</div>
                  ) : (
                    <div className="rounded-[24px] border border-white bg-white/85 py-4 pl-5 pr-5 shadow-[0_12px_30px_-18px_rgba(56,72,130,.45)] dark:border-white/10 dark:bg-white/5">
                      <div className="border-l-2 border-[#5b8def] pl-4">
                        <p className="text-[12px] text-muted">Marketing Assistant</p>
                        <p className="mt-1 whitespace-pre-wrap text-[15px] leading-relaxed">{m.content}</p>
                      </div>
                    </div>
                  )}
                  {m.role === "assistant" && (
                    <button onClick={() => speak(m.content)} className="ml-2 mt-1.5 flex items-center gap-1 text-xs text-muted hover:text-ink"><Volume2 className="size-3.5" /> Listen</button>
                  )}
                  {m.meta.brief_ready && m.meta.brief && (
                    <div className="mt-3 rounded-[24px] border border-white bg-white/85 p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                      <p className="text-[12px] text-[#4c74d9]">Campaign brief</p>
                      <p className="mt-1 text-[19px]">{m.meta.brief.title}</p>
                      <ul className="mt-3 space-y-2 text-sm">
                        {m.meta.brief.deliverables.map((d, i) => <li key={i} className="flex items-center gap-2 rounded-xl bg-[#f3f6fd] px-3 py-2 dark:bg-white/5"><span className="size-1.5 rounded-full bg-[#5b8def]" /> {d.count} × {d.type}{d.type === "video" ? ` · ${d.duration}s` : ""} · {d.format}</li>)}
                      </ul>
                      <div className="mt-3 grid gap-1 text-sm text-muted">
                        {m.meta.brief.offer && <span><b className="font-medium text-ink">Offer:</b> {m.meta.brief.offer}{m.meta.brief.offer_terms ? ` (${m.meta.brief.offer_terms})` : ""}</span>}
                        {m.meta.brief.style && <span><b className="font-medium text-ink">Style:</b> {m.meta.brief.style}</span>}
                        {m.meta.brief.platforms?.length ? <span><b className="font-medium text-ink">Platforms:</b> {m.meta.brief.platforms.join(", ")}</span> : null}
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
            <div className="flex flex-wrap gap-2 px-6 pb-2">
              {lastAssistant.meta.quick_replies.map((q) => <button key={q} onClick={() => void send(q)} className="rounded-full border border-white bg-white/80 px-3.5 py-1.5 text-sm shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/5">{q}</button>)}
            </div>
          ) : null}

          <div className="px-6 pb-5">
            {pending.length > 0 && (
              <div className="mb-3 flex gap-2">
                {pending.map((p) => (
                  <div key={p.id} className="relative size-16 overflow-hidden rounded-2xl">
                    <AssetThumb asset={p} />
                    <button onClick={() => setPending((x) => x.filter((y) => y.id !== p.id))} className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X className="size-3" /></button>
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); void send(input, pending); }} className="rounded-[24px] border border-white bg-white/85 p-3 shadow-[0_12px_30px_-20px_rgba(56,72,130,.5)] dark:border-white/10 dark:bg-white/5">
              <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input, pending); } }} rows={1} placeholder={messages.length ? "Ask a follow-up question…" : "Describe what you want to promote…"} className="max-h-40 w-full resize-none bg-transparent px-2 py-1.5 text-[15.5px] outline-none placeholder:text-ink/60" />
              <div className="mt-2 flex items-center gap-2">
                <button type="button" onClick={() => setPicker(true)} className="grid size-10 place-items-center rounded-full border border-white bg-white shadow-sm dark:border-white/10 dark:bg-white/10" title="Attach photos"><Plus className="size-4" /></button>
                <button type="button" onClick={() => setInput(STARTERS[2].text)} className="flex items-center gap-2 rounded-full border border-white bg-white px-4 py-2 text-[13.5px] shadow-sm dark:border-white/10 dark:bg-white/10"><Lightbulb className="size-4" /> Smart Assist</button>
                <span className="flex-1" />
                <button type="button" onClick={toggleMic} className={cx("grid size-10 place-items-center rounded-full shadow-sm", listening ? "bg-red-500 text-white" : "border border-white bg-white dark:border-white/10 dark:bg-white/10")} title="Speak">{listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}</button>
                <button type="submit" disabled={sending || (!input.trim() && !pending.length)} className="btn-blue grid size-10 place-items-center rounded-full disabled:opacity-50" title="Send"><ArrowUp className="size-4" /></button>
              </div>
            </form>
            <p className="mt-2 text-center text-[11px] text-muted">The assistant only uses prices and offers you confirm. You approve everything before it is published.</p>
          </div>
        </section>
      </div>
      <AssetPicker open={picker} onClose={() => setPicker(false)} multiple title="Attach product photos" onPick={(a) => setPending((p) => [...p, ...a])} />
    </div>
  );
}

export default function AssistantPage() {
  return <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}><AssistantInner /></Suspense>;
}
