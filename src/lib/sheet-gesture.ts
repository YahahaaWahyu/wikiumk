export type SheetDetent = "medium" | "large";

export function resolveSheetDragEnd(
  detent: SheetDetent,
  dy: number,
  vy: number,
): SheetDetent | "close" {
  if (detent === "medium") {
    if (dy < -56 || vy < -0.4) return "large";
    if (dy > 80 || vy > 0.45) return "close";
    return "medium";
  }
  if (dy > 200 || (dy > 120 && vy > 1.2)) return "close";
  if (dy > 56 || vy > 0.35) return "medium";
  return "large";
}

export function resolveSheetWheel(
  detent: SheetDetent,
  deltaY: number,
): SheetDetent | "close" | null {
  if (deltaY > 24 && detent === "medium") return "large";
  if (deltaY < -24) return detent === "large" ? "medium" : "close";
  return null;
}
