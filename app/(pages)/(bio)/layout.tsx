import { Inter, Playfair_Display } from "next/font/google";

import "@/app/styles/skins.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export default function BioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${playfairDisplay.variable} ${inter.variable}`}>
      {children}
    </div>
  );
}
