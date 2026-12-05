// Copies text with the async Clipboard API. Resolves to true when the text was copied, and to false
// when there is no clipboard (old browsers, pages not served over HTTPS) or it refused. Never throws.
// The default clipboard is read at call time, so importing this in Node is safe.
export async function copyText(text, clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard?.writeText) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
