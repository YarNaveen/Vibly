import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { ContactPage } from "@/components/landing/contact";

const geist = Poppins({ subsets: ["latin"], variable: "--l-sans", weight: ["300", "400", "500", "600", "700", "800"] });

export const metadata: Metadata = { title: "Contact · Vibly", description: "Talk to the Vibly team about video ads, posters and websites for your business." };

export default function Contact() {
  return <div className={geist.variable}><ContactPage /></div>;
}
