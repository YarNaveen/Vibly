import { authed } from "@/lib/api";
import { engineCatalogue } from "@/lib/engine-context";

/** Every AI engine (writing, images, video, voice), whether it is ready, and the current pick per kind. */
export const GET = authed(() => engineCatalogue());
