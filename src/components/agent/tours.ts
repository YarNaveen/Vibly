import type { Expression } from "./face";

/** One stop on a guided tour. `target` is a `data-tour` value on the page; omit it for a centred message. */
export type TourStep = { target?: string; title: string; text: string; expression?: Expression; wave?: boolean };
export type Tour = { name: string; steps: TourStep[] };

/** The sidebar, shown at the end of the Overview tour and for pages without their own tour. */
const SIDEBAR: TourStep[] = [
  { target: "nav-search", title: "Search everything", text: "Find any campaign, poster, video or chat in a second. Tip: press Ctrl + K from anywhere." },
  { target: "nav-business", title: "Your business", text: "This is the business you are working on. Open it to edit your business profile, website, social accounts and billing." },
  { target: "nav-create", title: "Create button", text: "The fastest way to start. Pick a promotional video, a poster, an AI image, a voice-over or a full campaign.", expression: "happy" },
  { target: "nav-menu", title: "Main menu", text: "Overview is your home. Chat talks to your AI marketing team. Campaigns, Library and Explore keep all your work and ideas." },
  { target: "nav-tools", title: "Creative tools", text: "AI Studio, Poster Designer, Video Generator, Image Generator and Voiceover. I can guide you inside each one." },
  { target: "nav-manage", title: "Manage your marketing", text: "Brand Studio remembers your logo and colours. Plan posts in the Content Calendar, connect social accounts, see Analytics and manage your plan." },
  { target: "nav-help", title: "Need me again?", text: "Click this help button any time and I will walk you through the page you are on.", expression: "wink" },
  { target: "nav-user", title: "Your account", text: "Your plan and credits live here. Every creation uses a few credits, and I will remind you before you run low." },
];

export const TOURS: Record<string, Tour> = {
  "/home": {
    name: "Overview",
    steps: [
      { title: "Hi, I am Mitra!", text: "Your AI marketing assistant at NFC Marketing Mitra. Let me show you around. It takes about one minute.", expression: "happy", wave: true },
      { target: "home-campaigns", title: "Campaigns at a glance", text: "Every campaign for your business: delivered, approved, waiting for review and in production. Click the arrow to open them all." },
      { target: "home-latest", title: "Your latest creation", text: "The newest poster or video, plus how many things you created in the last 7 days." },
      { target: "home-approval", title: "Waiting for approval", text: "Nothing is published until you approve it. Check new posters and videos here.", expression: "thinking" },
      { target: "home-quick", title: "Quick create", text: "Jump straight into making a poster or a video, or see what is scheduled on your calendar." },
      { target: "home-agent", title: "That's me!", text: "I watch your account and give you suggestions and reminders: low credits, drafts waiting, festivals coming up and more.", expression: "love" },
      { target: "home-chat", title: "Ask me anything", text: "Type here to plan a campaign, write captions or get ideas. Press Smart Assist for a suggestion.", expression: "happy" },
      ...SIDEBAR,
      { title: "You're all set!", text: "Open any tool and I will explain it there too. Let's grow your business together!", expression: "wow" },
    ],
  },
  "/create/video": {
    name: "Video Generator",
    steps: [
      { target: "video-hero", title: "Video Generator", text: "Make a promotional video ad in three steps: brief, storyboard and render. I will show you each part.", expression: "happy", wave: true },
      { target: "video-models", title: "Choose your AI models", text: "Pick who writes the script, who makes the video clips and who speaks the voice-over: Claude, Google Gemini, kie.ai models or free models. Free ones are marked in green.", expression: "wow" },
      { target: "video-brief", title: "1. Write the brief", text: "Tell me the goal, product, your exact offer and the style. Choose duration, format (Reel, Story, Square or YouTube), language and music." },
      { target: "video-photos", title: "Add your real photos", text: "Add product photos from your Library or upload new ones. Your real product is animated with camera motion, never redesigned." },
      { target: "video-write", title: "Let AI write the script", text: "Click here and the AI scriptwriter plans the hook, scenes, offer, end card, voice-over and caption for you.", expression: "wow" },
      { target: "video-storyboard", title: "2. Edit the storyboard", text: "Each scene has on-screen text, a camera move and a duration. Change anything, swap media, or press Animate with AI to generate motion." },
      { target: "video-preview", title: "Live preview", text: "Press Preview to watch the video right here, in the exact size you chose." },
      { target: "video-render", title: "3. Render & save", text: "Render creates the final video file and saves it to your Library for approval. Then download it or schedule it.", expression: "happy" },
    ],
  },
  "/create/poster": {
    name: "Poster Designer",
    steps: [
      { target: "poster-hero", title: "Poster Designer", text: "Design offer, festival and launch posters in every social size, with your logo and brand colours.", expression: "happy", wave: true },
      { target: "poster-tabs", title: "Content or design", text: "Content is for words and photos. Design & brand changes size, colours, fonts and logo." },
      { target: "poster-copy", title: "AI copywriter", text: "Describe the goal, product and offer, then press Write 3 variations. Click a variation to use it.", expression: "wow" },
      { target: "poster-media", title: "Product & background", text: "Add your product photo and a background. Or describe a scene and let AI generate the background." },
      { target: "poster-canvas", title: "Live poster", text: "Everything updates here instantly. The quality check makes sure prices, offers and phone numbers are correct.", expression: "thinking" },
      { target: "poster-templates", title: "Templates", text: "Try a different look with one click. Templates that suit your industry come first." },
      { target: "poster-models", title: "Choose your AI models", text: "Pick the writing AI for headlines and the image model for backgrounds. Use Gemini with your own key, or a free model like FLUX.", expression: "happy" },
      { target: "poster-actions", title: "Save & download", text: "Download PNG or JPG, save all social sizes at once, or save the poster for approval.", expression: "happy" },
    ],
  },
  "/create/image": {
    name: "Image Generator",
    steps: [
      { target: "image-hero", title: "Image Generator", text: "Create backgrounds, lifestyle scenes and campaign visuals with AI.", expression: "happy", wave: true },
      { target: "image-prompt", title: "Describe the scene", text: "Write what you want to see: subject, setting, lighting and mood. Keep text out of images and add it later in Poster Designer." },
      { target: "image-aspect", title: "Pick a size", text: "Square for posts, 4:5 for portrait posts, 9:16 for stories and reels, 16:9 for YouTube and websites." },
      { target: "image-ideas", title: "Need ideas?", text: "Click any idea to start from a ready-made description.", expression: "wink" },
      { target: "image-generate", title: "Pick an image model", text: "Choose Nano Banana from Google Gemini, kie.ai, or a free model like FLUX Schnell. Free models cost no credits." },
      { target: "image-generate", title: "Generate", text: "Press Generate. Your image is saved to the Library and you can use it in a poster right away.", expression: "wow" },
      { target: "image-gallery", title: "Your AI images", text: "Everything you generate is kept here." },
    ],
  },
  "/create/voiceover": {
    name: "Voiceover",
    steps: [
      { target: "voice-hero", title: "Voiceover", text: "Turn your script into natural narration for ads, reels and videos.", expression: "happy", wave: true },
      { target: "voice-script", title: "Write the script", text: "Short sentences sound best. About 2–3 words per second, so 40 words is roughly a 15-second ad." },
      { target: "voice-voice", title: "Choose a voice", text: "First pick the voice engine: Gemini voices (free tier), ElevenLabs or your browser. Then pick a warm, deep or narrator voice to match your brand." },
      { target: "voice-preview", title: "Quick preview", text: "Hear a free browser preview before you generate." },
      { target: "voice-generate", title: "Generate", text: "Creates the recorded voice-over and saves it to your Library, ready to add to videos.", expression: "wow" },
      { target: "voice-list", title: "Your voice-overs", text: "Play or reuse every voice-over you made." },
    ],
  },
  "/studio": {
    name: "AI Studio",
    steps: [
      { target: "studio-hero", title: "AI Studio", text: "Premium AI models for video and images: Seedance, Veo, Kling, Nano Banana and more.", expression: "wow", wave: true },
      { target: "studio-kinds", title: "Video, image or tools", text: "Choose what you want to make. Tools include upscaling and background removal." },
      { target: "studio-model", title: "Pick a model", text: "Each model has its own strengths. Open the list to compare speed, length, sound and price." },
      { target: "studio-prompt", title: "Describe the shot", text: "Write your idea, then press Enhance prompt and I will turn it into a professional description. Camera, Look and Ideas chips add details in one click.", expression: "thinking" },
      { target: "studio-settings", title: "Settings", text: "Size, length, quality and sound. Only options the model supports are shown." },
      { target: "studio-generate", title: "Generate", text: "Shows the credits it will use. Results usually take 1 to 5 minutes, and you can leave the page.", expression: "happy" },
      { target: "studio-gallery", title: "Your creations", text: "Results appear here. Reuse a prompt, download, or turn an image into a poster." },
    ],
  },
  "/explore": {
    name: "Explore",
    steps: [
      { target: "explore-hero", title: "Explore", text: "Templates and inspiration from every industry. Find a design you like and make it yours.", expression: "happy", wave: true },
      { target: "explore-filters", title: "Filter", text: "Show videos or images only, and sort by newest or popular." },
      { target: "explore-cats", title: "Categories", text: "Jewellery, food, fashion, real estate, fitness, beauty, festivals, sales and launches." },
      { target: "explore-grid", title: "Use a template", text: "Click any design to open it in the Poster Designer or Video Generator with your brand applied.", expression: "wow" },
    ],
  },
  "/tools": {
    name: "All tools",
    steps: [
      { target: "tools-hero", title: "All tools", text: "Every tool in NFC Marketing Mitra in one place.", expression: "happy", wave: true },
      { target: "tools-create", title: "Create", text: "The AI assistant, AI Studio, posters, videos, images and voice-overs." },
      { target: "tools-manage", title: "Manage", text: "Campaigns, the content calendar, social publishing and analytics." },
      { target: "tools-brand", title: "Brand & assets", text: "Your brand memory, website, media library, templates and the WhatsApp assistant.", expression: "wink" },
    ],
  },
};

export function tourFor(path: string): Tour {
  return TOURS[path] || { name: "Navigation", steps: [{ title: "Let me show you around", text: "Here is how to get around NFC Marketing Mitra.", expression: "happy", wave: true }, ...SIDEBAR] };
}

/** Fixed-date occasions useful for marketing reminders. */
const OCCASIONS: [number, number, string][] = [
  [1, 1, "New Year"], [1, 14, "Makar Sankranti & Pongal"], [1, 26, "Republic Day"], [2, 14, "Valentine's Day"], [3, 8, "Women's Day"],
  [8, 15, "Independence Day"], [9, 5, "Teachers' Day"], [10, 2, "Gandhi Jayanti"], [11, 14, "Children's Day"], [12, 25, "Christmas"], [12, 31, "New Year's Eve"],
];

export function nextOccasion(now: number) {
  const d = new Date(now);
  let best: { name: string; days: number } | null = null;
  for (const [m, day, name] of OCCASIONS) {
    for (const y of [d.getFullYear(), d.getFullYear() + 1]) {
      const days = Math.ceil((new Date(y, m - 1, day).getTime() - now) / 864e5);
      if (days >= 0 && (!best || days < best.days)) best = { name, days };
    }
  }
  return best;
}
