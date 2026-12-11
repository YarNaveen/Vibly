import { Archivo, Figtree, Marcellus, Newsreader, Poppins } from "next/font/google";
import Landing from "./landing";

/* Fonts used only by the home page hero slides. */
const newsreader = Newsreader({ subsets: ["latin"], variable: "--l-serif", style: ["normal", "italic"], axes: ["opsz"] });
const geist = Poppins({ subsets: ["latin"], variable: "--l-sans", weight: ["300", "400", "500", "600", "700", "800"] });
const marcellus = Marcellus({ subsets: ["latin"], variable: "--l-marcellus", weight: "400" });
const archivo = Archivo({ subsets: ["latin"], variable: "--l-archivo", axes: ["wdth"] });
const figtree = Figtree({ subsets: ["latin"], variable: "--l-figtree", weight: ["300", "400", "500", "600"] });

export default function Home() {
  return (
    <div className={[newsreader, geist, marcellus, figtree, archivo].map((f) => f.variable).join(" ")}>
      <Landing />
    </div>
  );
}
