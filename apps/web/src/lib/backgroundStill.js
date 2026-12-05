// A still of the running shader, so pausing keeps the ASCII background on screen instead of
// dropping back to the plain fallback. Resolves to an object URL, or null when the browser
// cannot read the canvas; the caller then pauses without a still, as before.
// WebGPU canvases must be read with toBlob/toDataURL: drawImage and createImageBitmap return
// an empty image outside the frame being drawn.
export function captureStill(canvas, urls = URL) {
  return new Promise(resolve => {
    if (!canvas?.toBlob) return resolve(null);
    try {
      canvas.toBlob(blob => resolve(blob ? urls.createObjectURL(blob) : null), 'image/webp', 0.9);
    } catch {
      resolve(null);
    }
  });
}
