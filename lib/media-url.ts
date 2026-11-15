/**
 * Посилання на відео, яке може відтворити тег <video>.
 *
 * З медіатеки Cloudinary легко скопіювати посилання на плеєр
 * (player.cloudinary.com/embed/?cloud_name=…&public_id=…) — це HTML-сторінка, а не файл,
 * тож <video> його не програє. Перетворюємо його на прямий mp4 того самого відео.
 * Будь-яке інше посилання повертається без змін.
 */
export function directVideoUrl(url: string): string {
  const raw = url.trim();
  if (!/^https?:\/\/player\.cloudinary\.com\//i.test(raw)) return raw;
  try {
    const q = new URL(raw).searchParams;
    const cloud = q.get("cloud_name");
    const id = q.get("public_id");
    if (!cloud || !id) return raw;
    const path = id.split("/").map(encodeURIComponent).join("/");
    return `https://res.cloudinary.com/${encodeURIComponent(cloud)}/video/upload/${path}.mp4`;
  } catch {
    return raw;
  }
}
