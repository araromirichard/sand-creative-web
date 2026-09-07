export const CATEGORY_ORDER = [
  "photography",
  "sound-installations",
  "event-coverage-sound",
  "event-coverage-photography",
  "led-screens",
  "studio-design",
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  photography: "Photography",
  "sound-installations": "Sound Installations",
  "event-coverage-sound": "Event Sound Coverage",
  "event-coverage-photography": "Event Photo Coverage",
  "led-screens": "LED Screen Installations",
  "studio-design": "Studio Design & Installations",
};

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";

export const daysLeft = (iso: string | null | undefined): number | null => {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  return diff <= 0 ? 0 : Math.ceil(diff / 86_400_000);
};
