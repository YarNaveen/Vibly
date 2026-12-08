import type { Metadata } from "next";
import { Inter, Outfit, Manrope, Plus_Jakarta_Sans, Playfair_Display, Poppins, Bebas_Neue, Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";
import { NavMemory } from "@/components/nav-memory";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", weight: ["300", "400", "500", "600"] });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", weight: ["400", "500", "600", "700"] });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["500", "600", "700", "800"] });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["400", "600", "700", "800"] });
const poppins = Poppins({ subsets: ["latin"], variable: "--font-poppins", weight: ["400", "500", "600", "700", "800"] });
const bebas = Bebas_Neue({ subsets: ["latin"], variable: "--font-bebas", weight: "400" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-cormorant", weight: ["400", "500", "600", "700"] });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME || "Vibly",
  description: "Your business. Your AI marketing team. Videos, posters and social campaigns for small businesses.",
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={[inter, outfit, manrope, jakarta, playfair, poppins, bebas, cormorant, montserrat].map((f) => f.variable).join(" ")}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body><NavMemory />{children}</body>
    </html>
  );
}
