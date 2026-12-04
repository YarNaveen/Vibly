"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  Plus, Home, Search, Compass, FolderKanban, Library, LayoutGrid, MessageSquareText, Image as ImageIcon, Clapperboard, Mic, Palette,
  CalendarDays, Share2, BarChart3, CreditCard, Shield, PanelLeftClose, PanelLeftOpen, Sun, Moon, Bell, Settings, LogOut, Coins, X, Sparkles, Wand2, Megaphone,
} from "lucide-react";
import { api, type Me } from "@/lib/client";
import { cx, Spinner, ToastProvider } from "./ui";

const MeCtx = createContext<{ me: Me; refresh: () => Promise<void> } | null>(null);
export function useMe() {
  const v = useContext(MeCtx);
  if (!v) throw new Error("useMe outside AppShell");
  return v;
}

export const Logo = ({ name, small }: { name: string; small?: boolean }) => (
  <div className="flex items-center gap-2">
    <div className="grid size-8 place-items-center rounded-xl bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-600 text-white shadow-md shadow-pink-500/30">
      <Sparkles className="size-4" />
    </div>
    {!small && <span className="font-display text-lg font-extrabold tracking-tight">{name}</span>}
  </div>
);

type NavItem = { href: string; label: string; icon: typeof Home; admin?: boolean };
const MAIN: NavItem[] = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/campaigns", label: "Campaigns", icon: FolderKanban },
  { href: "/library", label: "Library", icon: Library },
];
const TOOLS: NavItem[] = [
  { href: "/tools", label: "All tools", icon: LayoutGrid },
  { href: "/assistant", label: "AI Assistant", icon: MessageSquareText },
  { href: "/create/poster", label: "Poster Designer", icon: Palette },
  { href: "/create/video", label: "Video Generator", icon: Clapperboard },
  { href: "/create/image", label: "Image Generator", icon: ImageIcon },
  { href: "/create/voiceover", label: "Voiceover Gen", icon: Mic },
];
const MANAGE: NavItem[] = [
  { href: "/brand", label: "Brand Studio", icon: Wand2 },
  { href: "/calendar", label: "Content Calendar", icon: CalendarDays },
  { href: "/social", label: "Social Accounts", icon: Share2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/admin", label: "Admin", icon: Shield, admin: true },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(false);
  const [banner, setBanner] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const refresh = async () => setMe(await api<Me>("/api/auth/me"));
  useEffect(() => {
    void refresh();
    setDark(document.documentElement.classList.contains("dark"));
    setCollapsed(localStorage.getItem("sidebar") === "collapsed");
    setBanner(localStorage.getItem("banner-dismissed") !== "1");
  }, []);
  useEffect(() => {
    setCreateOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  const toggleSidebar = () => {
    setCollapsed((c) => {
      localStorage.setItem("sidebar", c ? "open" : "collapsed");
      return !c;
    });
  };
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (!me) return <div className="grid h-screen place-items-center"><Spinner className="size-7" /></div>;
  const demo = me.providers.llm === "demo" || me.providers.image === "demo";
  const isActive = (href: string) => pathname === href || (href !== "/home" && pathname.startsWith(href + "/")) || (href === "/home" && pathname === "/home");

  const NavLink = ({ item }: { item: NavItem }) => (
    <Link href={item.href} title={item.label} className={cx("flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition", isActive(item.href) ? "bg-panel-2 font-medium text-ink dark:bg-white/10" : "text-ink/80 hover:bg-panel-2 dark:hover:bg-white/5", collapsed && "justify-center px-0")}>
      <item.icon className="size-[18px] shrink-0" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );

  return (
    <MeCtx.Provider value={{ me, refresh }}>
      <ToastProvider>
        <div className="flex h-screen gap-3 p-3">
          {/* Sidebar */}
          <aside className={cx("flex shrink-0 flex-col rounded-2xl bg-panel border border-line p-3 transition-all", collapsed ? "w-[68px]" : "w-[232px]")}>
            <div className={cx("mb-4 flex items-center px-1 pt-1", collapsed ? "justify-center" : "justify-between")}>
              {!collapsed && <Link href="/home"><Logo name={me.appName.replace(/ AI$/, "")} /></Link>}
              <button onClick={toggleSidebar} className="rounded-lg p-1.5 text-muted hover:bg-panel-2" aria-label="Toggle sidebar">
                {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
              </button>
            </div>
            <div className="relative mb-2">
              <button onClick={() => setCreateOpen((o) => !o)} className={cx("flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-medium hover:bg-panel-2", collapsed && "justify-center px-0")}>
                <span className="grid size-8 place-items-center rounded-xl bg-brand text-white shadow-md shadow-pink-500/30"><Plus className="size-5" /></span>
                {!collapsed && "Create"}
              </button>
              {createOpen && (
                <div className="absolute left-full top-0 z-40 ml-2 w-64 rounded-2xl border border-line bg-panel p-2 shadow-2xl">
                  {[
                    { href: "/assistant", label: "Talk to AI assistant", desc: "Plan a full campaign", icon: MessageSquareText },
                    { href: "/create/video", label: "Promotional video", desc: "Product ad, reel, story", icon: Clapperboard },
                    { href: "/create/poster", label: "Poster", desc: "Offer, festival, launch", icon: Palette },
                    { href: "/create/image", label: "AI image", desc: "Backgrounds & visuals", icon: ImageIcon },
                    { href: "/create/voiceover", label: "Voice-over", desc: "AI narration", icon: Mic },
                    { href: "/campaigns?new=1", label: "Campaign", desc: "Brief & deliverables", icon: Megaphone },
                  ].map((c) => (
                    <Link key={c.href} href={c.href} className="flex items-center gap-3 rounded-xl p-2 hover:bg-panel-2">
                      <span className="grid size-9 place-items-center rounded-xl bg-panel-2"><c.icon className="size-4" /></span>
                      <span><span className="block text-sm font-medium">{c.label}</span><span className="block text-xs text-muted">{c.desc}</span></span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto no-scrollbar">
              {MAIN.map((i) => <NavLink key={i.href} item={i} />)}
              <div className="my-3 border-t border-line" />
              {TOOLS.map((i) => <NavLink key={i.href} item={i} />)}
              <div className="my-3 border-t border-line" />
              {MANAGE.filter((i) => !i.admin || me.user.role === "admin").map((i) => <NavLink key={i.href} item={i} />)}
            </nav>
            <div className={cx("mt-2 flex items-center border-t border-line pt-3", collapsed ? "flex-col gap-2" : "justify-around")}>
              <button onClick={toggleTheme} className="rounded-lg p-2 text-muted hover:bg-panel-2" title="Toggle theme">{dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}</button>
              <Link href="/campaigns" className="relative rounded-lg p-2 text-muted hover:bg-panel-2" title="Notifications"><Bell className="size-[18px]" /></Link>
              <Link href="/brand" className="rounded-lg p-2 text-muted hover:bg-panel-2" title="Settings"><Settings className="size-[18px]" /></Link>
            </div>
          </aside>

          {/* Main */}
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-panel-2/60 border border-line dark:bg-panel">
            <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-5">
              <div className="flex min-w-0 flex-1 justify-center">
                {banner && (
                  <div className="flex items-center gap-3 rounded-xl bg-panel border border-line px-3 py-1.5 text-sm shadow-sm">
                    <span className="rounded-md bg-pink-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pink-600 dark:bg-pink-500/15">{demo ? "Demo mode" : "New"}</span>
                    <span className="hidden truncate md:inline">{demo ? "Running without paid AI keys — add them in .env.local to go live." : "Now plan a whole month of posts with the AI Content Calendar."}</span>
                    <Link href={demo ? "/admin" : "/calendar"} className="rounded-md bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{demo ? "Setup" : "Try it"}</Link>
                    <button onClick={() => { setBanner(false); localStorage.setItem("banner-dismissed", "1"); }} className="text-muted hover:text-ink" aria-label="Dismiss"><X className="size-4" /></button>
                  </div>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link href="/billing" className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-brand hover:bg-panel sm:flex">Pricing</Link>
                <Link href="/billing" className="flex items-center gap-1.5 rounded-xl border border-line bg-panel px-3 py-2 text-sm font-medium" title="Credits">
                  <Coins className="size-4 text-amber-500" /> {me.user.credits}
                </Link>
                <div className="relative">
                  <button onClick={() => setMenuOpen((o) => !o)} className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-pink-500 text-sm font-bold text-white">
                    {(me.user.name || me.user.email)[0]?.toUpperCase()}
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-line bg-panel p-2 shadow-2xl">
                      <div className="px-3 py-2">
                        <p className="truncate text-sm font-medium">{me.user.name}</p>
                        <p className="truncate text-xs text-muted">{me.user.email}</p>
                        <p className="mt-1 text-xs text-muted">Plan: <span className="font-medium capitalize text-ink">{me.user.plan}</span></p>
                      </div>
                      <Link href="/brand" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-panel-2"><Wand2 className="size-4" /> Business profile</Link>
                      <Link href="/billing" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-panel-2"><CreditCard className="size-4" /> Billing & credits</Link>
                      <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-panel-2"><LogOut className="size-4" /> Sign out</button>
                    </div>
                  )}
                </div>
              </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 scrollbar-thin md:px-8">{children}</div>
          </main>
        </div>
      </ToastProvider>
    </MeCtx.Provider>
  );
}
