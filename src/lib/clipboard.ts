export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function canNativeShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export type ShareOutcome = "shared" | "cancelled" | "unavailable" | "failed";

export async function shareLink(data: { title: string; text: string; url: string }): Promise<ShareOutcome> {
  if (!canNativeShare()) return "unavailable";
  try {
    await navigator.share(data);
    return "shared";
  } catch (error) {
    const name = (error as { name?: string } | null)?.name;
    return name === "AbortError" ? "cancelled" : "failed";
  }
}
