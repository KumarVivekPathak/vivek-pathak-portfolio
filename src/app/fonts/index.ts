import { Geist, Geist_Mono, Instrument_Serif, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";

// Body, Body L, Small — Geist 400
export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

// Labels, section numbers, tech tags — Geist Mono 400
export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// Accent word in headings — Instrument Serif Italic 400
export const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

// Hero name — Space Grotesk 700
export const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: "700",
  display: "swap",
});

// Display XL / L / M — Clash Display (Fontshare, variable 200–700)
export const clashDisplay = localFont({
  src: "./ClashDisplay-Variable.woff2",
  variable: "--font-clash-display",
  weight: "200 700",
  style: "normal",
  display: "swap",
});

export const fontVariables = [
  geistSans.variable,
  geistMono.variable,
  instrumentSerif.variable,
  clashDisplay.variable,
  spaceGrotesk.variable,
].join(" ");
