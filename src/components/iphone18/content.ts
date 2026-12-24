/**
 * All copy and numbers of the page in one place.
 * Facts come from Apple's announcement and spec page (September 2026):
 * https://www.apple.com/newsroom/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/
 * https://www.apple.com/iphone-18-pro/specs/
 */

export type FinishName = "burgundy" | "glacier" | "silver" | "black";

export type Finish = {
  name: FinishName;
  label: string;
  body: string;    // Aluminum frame and camera plateau
  back: string;    // Ceramic Shield panel on the back
  glow: string;    // Light lines of the wallpaper
  screen: string;  // Dark base of the wallpaper
};

export const finishes: Finish[] = [
  { name: "burgundy", label: "Burgundy", body: "#69303c", back: "#582631", glow: "#ffc4cb", screen: "#4a1822" },
  { name: "glacier", label: "Glacier", body: "#9db4d3", back: "#a9bdd9", glow: "#f1f7ff", screen: "#5d7da8" },
  { name: "silver", label: "Silver", body: "#d9d9d6", back: "#e4e4e1", glow: "#ffffff", screen: "#8c8c8a" },
  { name: "black", label: "Black", body: "#3a3c40", back: "#2b2c30", glow: "#c9ccd4", screen: "#22242a" },
];

/** Page chapters in scroll order. The 3D stage has one pose for each of them. */
export const chapters = [
  "hero", "aperture", "lenses", "island", "chip", "battery", "finishes", "specs",
] as const;

export type Chapter = (typeof chapters)[number];

/** The four stops the Camera app offers, and what each one is good for. */
export const apertures = [
  { f: 1.48, title: "Low light", text: "Wide open. The most light reaches the sensor and the background melts away." },
  { f: 1.8, title: "Portraits", text: "The balance Apple picks for portraits: plenty of light, natural depth." },
  { f: 2.8, title: "Everyday depth", text: "More of the scene comes into focus while the subject still stands out." },
  { f: 4, title: "Group photos", text: "The narrowest stop. People in the back row stay as sharp as the front." },
];

export const lenses = [
  { mm: 13, zoom: "0.5x", name: "Fusion Ultra Wide", detail: "48MP, ƒ/2.2, 120° field of view" },
  { mm: 24, zoom: "1x", name: "Fusion Main", detail: "48MP, variable ƒ/1.48 to ƒ/4.0" },
  { mm: 48, zoom: "2x", name: "Main, 2x Telephoto", detail: "12MP optical quality" },
  { mm: 100, zoom: "4x", name: "Fusion Telephoto", detail: "48MP, ƒ/2.8, tetraprism" },
  { mm: 200, zoom: "8x", name: "Telephoto, 8x", detail: "12MP optical quality" },
];

export type ActivityName = "timer" | "ride" | "music";

export const activities: { name: ActivityName; label: string }[] = [
  { name: "timer", label: "Timer" },
  { name: "ride", label: "Ride" },
  { name: "music", label: "Music" },
];

export const chipFacts = [
  { value: "2 nm", text: "process technology" },
  { value: "Up to 40%", text: "faster graphics than A19 Pro" },
  { value: "32", text: "Neural Engine cores, twice as many as before" },
  { value: "3x", text: "the vapor chamber surface of iPhone 17 Pro" },
];

/** Video playback in hours, eSIM-only models. */
export const battery = [
  { model: "iPhone 18 Pro Max", hours: 45 },
  { model: "iPhone 18 Pro", hours: 36 },
];

export const specs: { label: string; pro: string; max: string }[] = [
  { label: "Display", pro: "6.3-inch, 2622 x 1206", max: "6.9-inch, 2868 x 1320" },
  { label: "Weight", pro: "211 g", max: "249 g" },
  { label: "Size", pro: "150.0 x 71.9 x 8.75 mm", max: "163.4 x 78.0 x 8.75 mm" },
  { label: "Video playback", pro: "Up to 36 hours", max: "Up to 45 hours" },
  { label: "Typical use", pro: "Up to 24 hours", max: "Up to 30 hours" },
  { label: "Chip", pro: "A20 Pro", max: "A20 Pro" },
  { label: "Storage", pro: "256GB to 2TB", max: "256GB to 2TB" },
  { label: "Starting price", pro: "$1,199", max: "$1,299" },
];
