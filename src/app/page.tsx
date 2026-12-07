import { Figtree, Geist, Instrument_Serif, JetBrains_Mono, Marcellus, Newsreader } from "next/font/google";
import Landing from "./landing";

/* Fonts used only by the home page hero slides. */
const newsreader = Newsreader({ subsets: ["latin"], variable: "--l-serif", style: ["normal", "italic"], axes: ["opsz"] });
const geist = Geist({ subsets: ["latin"], variable: "--l-sans", weight: ["400", "500", "600"] });
const marcellus = Marcellus({ subsets: ["latin"], variable: "--l-marcellus", weight: "400" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--l-mono", weight: ["400", "500"] });
const display = Instrument_Serif({ subsets: ["latin"], variable: "--l-display", weight: "400", style: ["normal", "italic"] });
const figtree = Figtree({ subsets: ["latin"], variable: "--l-figtree", weight: ["300", "400", "500", "600"] });

export default function Home() {
  return (
    <div className={[newsreader, geist, marcellus, mono, figtree, display].map((f) => f.variable).join(" ")}>
      <Landing />
    </div>
  );
}
