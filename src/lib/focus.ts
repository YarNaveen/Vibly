/**
 * Focus mode: while the website builder UI is being improved, the app shows only the Website
 * page. Every other page, the sidebar menus and the AI agent are hidden (not deleted).
 * Set FOCUS_MODE to false to bring the whole app back.
 */
export const FOCUS_MODE = true;
export const FOCUS_HOME = "/website";
/** Pages still reachable in focus mode: the website builder, plus Brand Studio, where the
 *  business details, logo and photos the website is built from are entered (not in the menu). */
const FOCUS_PAGES = [FOCUS_HOME, "/brand"];
export const focusAllows = (pathname: string) => !FOCUS_MODE || FOCUS_PAGES.some((p) => pathname === p || pathname.startsWith(p + "/"));
