"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  Plus, Home, Search, Compass, FolderKanban, Library, LayoutGrid, MessageCircle, Image as ImageIcon, Clapperboard, Mic, Palette,
  CalendarDays, Share2, BarChart3, CreditCard, Shield, Sun, Moon, LogOut, Wand2, Megaphone, Sparkles, Globe, Target, ChevronDown,
  ChevronRight, CircleHelp, Store, CalendarClock, MessageSquareText,
} from "lucide-react";
import { api, type Me } from "@/lib/client";
import { cx, Spinner, ToastProvider } from "./ui";
import { AgentProvider, useAgent } from "./agent";
import { FOCUS_HOME, FOCUS_MODE, focusAllows } from "@/lib/focus";
import { VibelyLogo } from "./brand";

const MeCtx = createContext<{ me: Me; refresh: () => Promise<void> } | null>(null);
export function useMe() {
  const v = useContext(MeCtx);
  if (!v) throw new Error("useMe outside AppShell");
  return v;
}

/** Brand mark: the Vibly wordmark. */
export const Logo = ({ small }: { name?: string; small?: boolean }) => (
  <span className="flex items-center px-1 py-1.5 dark:[&_span]:!text-white">{small ? <VibelyLogo size={22} /> : <VibelyLogo size={24} />}</span>
);

type NavItem = { href: string; label: string; icon: typeof Home; admin?: boolean; count?: "chats" | "campaigns" | "library" };
const MAIN: NavItem[] = [
  { href: "/home", label: "Overview", icon: Home },
  { href: "/assistant", label: "Chat", icon: MessageCircle, count: "chats" },
  { href: "/campaigns", label: "Campaigns", icon: FolderKanban, count: "campaigns" },
  { href: "/library", label: "Library", icon: Library, count: "library" },
  { href: "/explore", label: "Explore", icon: Compass },
];
const TOOLS: NavItem[] = [
  { href: "/studio", label: "AI Studio", icon: Sparkles },
  { href: "/create/poster", label: "Poster Designer", icon: Palette },
  { href: "/create/video", label: "Video Generator", icon: Clapperboard },
  { href: "/create/image", label: "Image Generator", icon: ImageIcon },
  { href: "/create/voiceover", label: "Voiceover", icon: Mic },
  { href: "/tools", label: "All tools", icon: LayoutGrid },
];
const MANAGE: NavItem[] = [
  { href: "/brand", label: "Brand Studio", icon: Wand2 },
  { href: "/website", label: "Website", icon: Globe },
  { href: "/calendar", label: "Content Calendar", icon: CalendarDays },
  { href: "/social", label: "Social Accounts", icon: Share2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/billing", label: "Plans & Billing", icon: CreditCard },
  { href: "/leads", label: "Leads", icon: Target, admin: true },
  { href: "/admin", label: "Admin", icon: Shield, admin: true },
];
const CREATE = [
  { href: "/assistant", label: "Talk to AI assistant", desc: "Plan a full campaign", icon: MessageSquareText },
  { href: "/studio", label: "AI Studio", desc: "Premium AI video & images", icon: Sparkles },
  { href: "/create/video", label: "Promotional video", desc: "Product ad, reel, story", icon: Clapperboard },
  { href: "/create/poster", label: "Poster", desc: "Offer, festival, launch", icon: Palette },
  { href: "/create/image", label: "AI image", desc: "Backgrounds & visuals", icon: ImageIcon },
  { href: "/create/voiceover", label: "Voice-over", desc: "AI narration", icon: Mic },
  { href: "/campaigns?new=1", label: "Campaign", desc: "Brief & deliverables", icon: Megaphone },
];

type Counts = { chats: number; campaigns: number; library: number };
type Recent = { id: string; title: string; created_at: string };

/** Closes a popover when clicking outside it. */
function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    window.addEventListener("mousedown", h);
    return () => window.removeEventListener("mousedown", h);
  }, [open, close]);
  return ref;
}

function NavLink({ item, active, n }: { item: NavItem; active: boolean; n: number | null }) {
  return (
    <Link href={item.href} className={cx("flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[14.5px] transition duration-200", active ? "btn-blue" : "text-ink/80 hover:bg-white/70 hover:text-ink dark:hover:bg-white/5")}>
      <item.icon className="size-[18px] shrink-0" strokeWidth={1.8} />
      <span className="flex-1 truncate">{item.label}</span>
      {n ? <span className={cx("min-w-7 rounded-lg px-1.5 py-0.5 text-center text-[11px]", active ? "bg-white/25" : "bg-white text-muted shadow-sm dark:bg-white/10")}>{n}</span> : null}
    </Link>
  );
}
/** Help button: Mitra gives a guided tour of the current page. */
/** The AI agent (and its tours) is switched off in focus mode. */
function MaybeAgent({ me, children }: { me: Me; children: React.ReactNode }) {
  return FOCUS_MODE ? <>{children}</> : <AgentProvider me={me}>{children}</AgentProvider>;
}

function TourButton() {
  const { startTour } = useAgent();
  return <button data-tour="nav-help" onClick={startTour} className="grid h-11 place-items-center rounded-2xl border border-white bg-white/80 hover:bg-white dark:border-white/10 dark:bg-white/5" title="Guided tour of this page"><CircleHelp className="size-[18px]" /></button>;
}
const Label = ({ children }: { children: ReactNode }) => <p className="mb-1.5 mt-4 px-1.5 text-[12px] text-muted">{children}</p>;

export function AppShell({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState<null | "create" | "business" | "user">(null);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [q, setQ] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const close = () => setMenu(null);
  const createRef = useOutside(menu === "create", close);
  const bizRef = useOutside(menu === "business", close);
  const userRef = useOutside(menu === "user", close);

  const refresh = async () => setMe(await api<Me>("/api/auth/me"));
  useEffect(() => {
    void refresh();
    setDark(document.documentElement.classList.contains("dark"));
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    setMenu(null);
    let live = true;
    Promise.all([
      api<{ conversations: unknown[] }>("/api/conversations").catch(() => ({ conversations: [] })),
      api<{ campaigns: Recent[] }>("/api/campaigns").catch(() => ({ campaigns: [] })),
      api<{ stats: { posters: number; videos: number } }>("/api/analytics").catch(() => ({ stats: { posters: 0, videos: 0 } })),
    ]).then(([c, k, a]) => {
      if (!live) return;
      setCounts({ chats: c.conversations.length, campaigns: k.campaigns.length, library: a.stats.posters + a.stats.videos });
      setRecent(k.campaigns.slice(0, 2));
    });
    return () => { live = false; };
  }, [pathname]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  // Focus mode: every page except the website builder is hidden for now.
  const blocked = !focusAllows(pathname);
  useEffect(() => { if (blocked) router.replace(FOCUS_HOME); }, [blocked, router]);

  if (!me || blocked) return <div className="app-bg grid h-screen place-items-center"><Spinner className="size-7" /></div>;
  const isActive = (href: string) => pathname === href || (href !== "/home" && pathname.startsWith(href + "/"));
  const appName = me.appName.replace(/ AI$/, "") || "Vibly";

  return (
    <MeCtx.Provider value={{ me, refresh }}>
      <ToastProvider>
        <MaybeAgent me={me}>
        <div className="app-bg flex h-screen gap-5 p-5">
          {/* Sidebar */}
          <aside className="glass flex w-[256px] shrink-0 flex-col rounded-[30px] p-4">
            <Link href={FOCUS_MODE ? FOCUS_HOME : "/home"} className="mb-4 px-1"><Logo name={appName} /></Link>

            {!FOCUS_MODE && <>
            <form data-tour="nav-search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}
              className="flex items-center gap-2 rounded-2xl border border-white bg-white/80 px-3.5 py-2.5 shadow-[0_6px_16px_-12px_rgba(56,72,130,.45)] dark:border-white/10 dark:bg-white/5">
              <Search className="size-4 text-muted" />
              <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search everything..." className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-muted" />
              <kbd className="rounded-md bg-[#eef1f8] px-1.5 py-0.5 text-[10px] text-muted dark:bg-white/10">⌘K</kbd>
            </form>

            {/* Business switcher */}
            <div ref={bizRef} data-tour="nav-business" className="relative mt-3">
              <button onClick={() => setMenu(menu === "business" ? null : "business")} className="flex w-full items-center gap-2.5 rounded-2xl border border-white bg-white/80 px-3.5 py-2.5 text-[14px] shadow-[0_6px_16px_-12px_rgba(56,72,130,.45)] dark:border-white/10 dark:bg-white/5">
                <Store className="size-4" strokeWidth={1.8} /><span className="flex-1 truncate text-left">{me.business.name || "My business"}</span><ChevronDown className={cx("size-4 transition", menu === "business" && "rotate-180")} />
              </button>
              {menu === "business" && (
                <div className="page-in solid-pop absolute inset-x-0 top-12 z-40 rounded-2xl p-1.5">
                  <p className="px-3 pb-1 pt-2 text-[11px] text-muted">{me.business.industry || "Business"}{me.business.location ? ` · ${me.business.location}` : ""}</p>
                  {[["/brand", "Business profile", Wand2], ["/website", "Website", Globe], ["/social", "Social accounts", Share2], ["/billing", "Plans & billing", CreditCard]].map(([href, label, Icon]) => {
                    const I = Icon as typeof Home;
                    return <Link key={href as string} href={href as string} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-[#f1f5fe] dark:hover:bg-white/10"><I className="size-4" />{label as string}</Link>;
                  })}
                </div>
              )}
            </div>

            {/* Create */}
            <div ref={createRef} data-tour="nav-create" className="relative mt-3">
              <button onClick={() => setMenu(menu === "create" ? null : "create")} className="btn-blue flex w-full items-center justify-center gap-2 rounded-2xl py-2.5 text-[14.5px]">
                <Plus className={cx("size-4 transition", menu === "create" && "rotate-45")} /> Create
              </button>
              {menu === "create" && (
                <div className="page-in solid-pop absolute left-full top-0 z-40 ml-4 w-72 rounded-3xl p-2">
                  {CREATE.map((c) => (
                    <Link key={c.href} href={c.href} className="group flex items-center gap-3 rounded-2xl p-2 hover:bg-[#f1f5fe] dark:hover:bg-white/10">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#eef2fd] text-[#4c74d9] transition group-hover:bg-[#5b8def] group-hover:text-white dark:bg-white/10"><c.icon className="size-4" /></span>
                      <span><span className="block text-sm">{c.label}</span><span className="block text-xs text-muted">{c.desc}</span></span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            </>}

            <nav className="no-scrollbar mt-1 flex flex-1 flex-col gap-0.5 overflow-y-auto">
              {FOCUS_MODE ? <>
                <Label>Menu</Label>
                {MANAGE.filter((i) => i.href === FOCUS_HOME).map((i) => <NavLink key={i.href} item={i} active={isActive(i.href)} n={null} />)}
              </> : <>
              <div data-tour="nav-menu" className="flex flex-col gap-0.5"><Label>Menu</Label>
              {MAIN.map((i) => <NavLink key={i.href} item={i} active={isActive(i.href)} n={i.count && counts ? counts[i.count] : null} />)}</div>
              <div data-tour="nav-tools" className="flex flex-col gap-0.5"><Label>Create</Label>
              {TOOLS.map((i) => <NavLink key={i.href} item={i} active={isActive(i.href)} n={i.count && counts ? counts[i.count] : null} />)}</div>
              <div data-tour="nav-manage" className="flex flex-col gap-0.5"><Label>Manage</Label>
              {MANAGE.filter((i) => !i.admin || me.user.role === "admin").map((i) => <NavLink key={i.href} item={i} active={isActive(i.href)} n={i.count && counts ? counts[i.count] : null} />)}</div>
              {recent.length > 0 && <>
                <Label>Recent campaigns</Label>
                {recent.map((c) => (
                  <Link key={c.id} href={`/campaigns/${c.id}`} className="mb-1.5 flex items-center gap-2.5 rounded-2xl border border-white bg-white/70 px-3.5 py-2.5 text-[13.5px] hover:bg-white dark:border-white/10 dark:bg-white/5">
                    <CalendarClock className="size-4 shrink-0 text-ink/70" strokeWidth={1.8} /><span className="truncate">{c.title}</span>
                  </Link>
                ))}
              </>}
              </>}
            </nav>

            <div className={cx("mt-3 grid gap-2.5", FOCUS_MODE ? "grid-cols-1" : "grid-cols-2")}>
              {!FOCUS_MODE && <TourButton />}
              <button onClick={toggleTheme} className="grid h-11 place-items-center rounded-2xl border border-white bg-white/80 hover:bg-white dark:border-white/10 dark:bg-white/5" title="Toggle theme">{dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}</button>
            </div>

            {/* User */}
            <div ref={userRef} data-tour="nav-user" className="relative mt-2.5">
              <button onClick={() => setMenu(menu === "user" ? null : "user")} className="flex w-full items-center gap-3 rounded-2xl border border-white bg-white/80 p-2.5 text-left hover:bg-white dark:border-white/10 dark:bg-white/5">
                <span className="btn-blue grid size-10 shrink-0 place-items-center rounded-xl text-sm">{(me.user.name || me.user.email)[0]?.toUpperCase()}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[14px]">{me.user.name || me.user.email}</span><span className="block truncate text-[11.5px] capitalize text-muted">{me.user.plan} · {me.user.credits} credits</span></span>
                <ChevronRight className="size-4 text-muted" />
              </button>
              {menu === "user" && (
                <div className="page-in solid-pop absolute bottom-0 left-full z-40 ml-4 w-64 rounded-3xl p-2">
                  <div className="px-3 py-2"><p className="truncate text-sm">{me.user.name}</p><p className="truncate text-xs text-muted">{me.user.email}</p></div>
                  {!FOCUS_MODE && <><Link href="/brand" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-[#f1f5fe] dark:hover:bg-white/10"><Wand2 className="size-4" /> Business profile</Link>
                  <Link href="/billing" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-[#f1f5fe] dark:hover:bg-white/10"><CreditCard className="size-4" /> Plans, billing & credits</Link></>}
                  <button onClick={() => void logout()} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-[#f1f5fe] dark:hover:bg-white/10"><LogOut className="size-4" /> Sign out</button>
                </div>
              )}
            </div>
          </aside>

          {/* Main */}
          <main key={pathname} className="page-in min-w-0 flex-1 overflow-y-auto px-1 pb-6 pt-3 scrollbar-thin">{children}</main>
        </div>
        </MaybeAgent>
      </ToastProvider>
    </MeCtx.Provider>
  );
}
