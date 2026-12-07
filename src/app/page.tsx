import { Geist, Newsreader } from "next/font/google";
import Landing from "./landing";

/* Fonts for the landing heroes only. */
const newsreader = Newsreader({ subsets: ["latin"], variable: "--l-serif", style: ["normal", "italic"], axes: ["opsz"] });
const geist = Geist({ subsets: ["latin"], variable: "--l-sans", weight: ["400", "500", "600"] });

export default function Home() {
  return (
    <div className={`${newsreader.variable} ${geist.variable}`}>
      <Landing />
    </div>
  );
}
