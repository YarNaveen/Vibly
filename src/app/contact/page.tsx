import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ContactPage } from "@/components/landing/contact";

const geist = Geist({ subsets: ["latin"], variable: "--l-sans", weight: ["400", "500", "600"] });

export const metadata: Metadata = { title: "Contact · Vibly", description: "Talk to the Vibly team about video ads, posters and websites for your business." };

export default function Contact() {
  return <div className={geist.variable}><ContactPage /></div>;
}
