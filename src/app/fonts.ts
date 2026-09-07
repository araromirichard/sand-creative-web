import { Archivo, Libre_Caslon_Display, Libre_Caslon_Text } from "next/font/google";

export const caslonDisplay = Libre_Caslon_Display({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caslon-display",
});

export const caslonText = Libre_Caslon_Text({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caslon-text",
});

export const archivo = Archivo({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-archivo",
});
