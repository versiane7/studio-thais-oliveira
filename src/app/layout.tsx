import type { Metadata, Viewport } from "next";
import { Archivo, Inter_Tight, Pinyon_Script } from "next/font/google";

import "./globals.css";

/* Archivo com eixo de largura (wdth 125) nos títulos; Inter Tight no texto. */
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});

const text = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

/* Só para o monograma "to" da logo. */
const script = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Studio Thais Oliveira | Cílios e cursos em Arinos, MG",
  description:
    "Extensão de cílios fio a fio, volume brasileiro, efeito fox e volumão, além de cursos para lash designers. Agende pelo WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d0a08",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${text.variable} ${script.variable}`}>
      {/* Extensões do navegador injetam atributos no <body> antes da hidratação. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
