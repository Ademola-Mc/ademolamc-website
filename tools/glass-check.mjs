// Measures text contrast on the glass surfaces and the frame-rate cost of refraction.
// Usage: node tools/glass-check.mjs [--phone] <url> [<url> ...]
// Opens its own Chrome window with a throwaway profile. Set CHROME_PATH to use another Chromium.
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {GLASS_SURFACES} from '../apps/web/src/lib/glass.js';

const args = process.argv.slice(2);
const phone = args.includes('--phone');
const urls = args.filter(a => a !== '--phone');
if (!urls.length) throw new Error('Pass at least one page URL.');
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), 'glass-check-'));
// The last three flags keep Chrome drawing at full speed when its window is covered by another one.
const chrome = spawn(chromePath, [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=1440,900', '--no-first-run', '--no-default-browser-check',
  '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', 'about:blank'], {stdio: 'ignore'});
// GLASS_DEBUG=<text>: save the crop measured for every text line containing <text> (paths are printed).
const debugText = process.env.GLASS_DEBUG || '';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function pageSocket() {
  for (let i = 0; i < 50; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = targets.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* Chrome is still starting */ }
    await sleep(200);
  }
  throw new Error('Chrome did not open its debugging port.');
}

const ws = new WebSocket(await pageSocket());
await new Promise(resolve => ws.addEventListener('open', resolve, {once: true}));
let nextId = 0;
const pending = new Map();
ws.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  const done = pending.get(message.id);
  if (!done) return;
  pending.delete(message.id);
  done(message);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, m => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
  ws.send(JSON.stringify({id, method, params}));
});
const evaluate = async expression => {
  const {result, exceptionDetails} = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
};
const loaded = () => new Promise(resolve => {
  const onMessage = event => {
    if (JSON.parse(event.data).method !== 'Page.loadEventFired') return;
    ws.removeEventListener('message', onMessage);
    resolve();
  };
  ws.addEventListener('message', onMessage);
});

// Installed in the page after each load.
const helpers = `window.__glass = {
  selector: ${JSON.stringify(GLASS_SURFACES.join(','))},
  luminance([r, g, b]) {
    const c = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
  },
  texts() {
    const out = [];
    for (const surface of document.querySelectorAll(this.selector)) {
      const walker = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent.trim()) continue;
        const el = node.parentElement, style = getComputedStyle(el);
        if (style.visibility === 'hidden' || style.display === 'none') continue;
        // Lines cut off by an overflow clip (such as a three-line clamp) still report boxes; keep only what shows.
        let clip = {left: 0, top: 0, right: innerWidth, bottom: innerHeight};
        for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
            const b = a.getBoundingClientRect();
            clip = {left: Math.max(clip.left, b.left), top: Math.max(clip.top, b.top), right: Math.min(clip.right, b.right), bottom: Math.min(clip.bottom, b.bottom)};
          }
          if (a === surface) break;
        }
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          const x = Math.max(clip.left, r.left), y = Math.max(clip.top, r.top);
          const w = Math.min(r.right, clip.right) - x, h = Math.min(r.bottom, clip.bottom) - y;
          if (w < 4 || h < r.height * 0.6) continue;
          // Skip text covered by something else, such as a line scrolled under the fixed header.
          const top = document.elementFromPoint(x + w / 2, y + h / 2);
          if (!top || !surface.contains(top)) continue;
          const size = parseFloat(style.fontSize), weight = Number(style.fontWeight);
          out.push({x, y, w, h, rgb: style.color.match(/[\\d.]+/g).slice(0, 3).map(Number),
            large: size >= 24 || (size >= 18.66 && weight >= 700),
            label: String(surface.className || surface.tagName).split(' ')[0] + ': ' + node.textContent.trim().slice(0, 40)});
        }
      }
    }
    return out;
  },
  hide(on) {
    let tag = document.getElementById('glass-check-hide');
    if (on && !tag) {
      tag = document.createElement('style');
      tag.id = 'glass-check-hide';
      tag.textContent = ':is(' + this.selector + '), :is(' + this.selector + ') * {color: transparent !important; text-shadow: none !important;}';
      document.head.append(tag);
    }
    if (!on && tag) tag.remove();
  },
  async ratios(png, boxes) {
    const img = new Image();
    img.src = 'data:image/png;base64,' + png;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width; canvas.height = img.height;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(img, 0, 0);
    const scale = img.width / innerWidth;
    return boxes.map(b => {
      const data = ctx.getImageData(Math.floor(b.x * scale), Math.floor(b.y * scale), Math.max(1, Math.floor(b.w * scale)), Math.max(1, Math.floor(b.h * scale))).data;
      const lums = [];
      for (let i = 0; i < data.length; i += 4) lums.push(this.luminance([data[i], data[i + 1], data[i + 2]]));
      lums.sort((a, z) => a - z);
      const text = this.luminance(b.rgb);
      const median = lums[Math.floor(lums.length / 2)];
      const behind = text >= median ? lums[Math.floor(lums.length * 0.95)] : lums[Math.floor(lums.length * 0.05)];
      return Math.round((Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05) * 100) / 100;
    });
  },
  async crop(png, b) {
    const img = new Image();
    img.src = 'data:image/png;base64,' + png;
    await img.decode();
    const scale = img.width / innerWidth;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(b.w * scale)); canvas.height = Math.max(1, Math.floor(b.h * scale));
    canvas.getContext('2d').drawImage(img, Math.floor(b.x * scale), Math.floor(b.y * scale), canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png').split(',')[1];
  },
  fps(ms = 3000) {
    return new Promise(resolve => {
      let frames = 0;
      const start = performance.now();
      const tick = now => { frames++; if (now - start < ms) requestAnimationFrame(tick); else resolve(Math.round(frames / ((now - start) / 1000))); };
      requestAnimationFrame(tick);
    });
  },
};`;

const capture = async () => (await send('Page.captureScreenshot', {format: 'png'})).data;
let debugCount = 0;
const measure = async (boxes, shots) => {
  const worst = boxes.map(() => Infinity);
  for (let shot = 0; shot < shots; shot++) {
    if (shot) await sleep(700);
    const png = await capture();
    const ratios = await evaluate(`__glass.ratios(${JSON.stringify(png)}, ${JSON.stringify(boxes)})`);
    ratios.forEach((r, i) => { worst[i] = Math.min(worst[i], r); });
    if (!debugText) continue;
    for (const [i, box] of boxes.entries()) {
      if (!box.label.includes(debugText)) continue;
      const file = join(tmpdir(), `glass-debug-${++debugCount}.png`);
      writeFileSync(file, Buffer.from(await evaluate(`__glass.crop(${JSON.stringify(png)}, ${JSON.stringify(box)})`), 'base64'));
      console.log(`  debug: ${ratios[i]} ${file}`);
    }
  }
  return worst;
};

await send('Page.enable');
await send('Runtime.enable');
if (phone) await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
let failed = false;
try {
  for (const url of urls) {
    const ready = loaded();
    await send('Page.navigate', {url});
    await ready;
    await sleep(6000); // the shader starts after load and an idle callback
    await evaluate(helpers);
    const shader = await evaluate(`Boolean(document.querySelector('.shader-background canvas'))`);
    const height = await evaluate('document.documentElement.scrollHeight');
    const viewport = await evaluate('innerHeight');
    const results = new Map();
    let busiest = {y: 0, count: 0};
    const record = (box, ratio, pass) => {
      const need = box.large ? 3 : 4.5;
      const seen = results.get(box.label);
      if (!seen || ratio < seen.ratio) results.set(box.label, {ratio, need, pass});
    };
    for (let y = 0; y < height; y += Math.round(viewport * 0.75)) {
      await evaluate(`scrollTo(0, ${y})`);
      await sleep(500);
      const boxes = await evaluate('__glass.texts()');
      if (!boxes.length) continue;
      if (boxes.length > busiest.count) busiest = {y, count: boxes.length};
      await evaluate('__glass.hide(true)');
      (await measure(boxes, 4)).forEach((ratio, i) => record(boxes[i], ratio, 'still'));
      if (!phone) {
        for (const box of boxes) {
          await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: box.x + box.w / 2, y: box.y + box.h / 2});
          await sleep(350); // the glint transition is 0.25s
          record(box, (await measure([box], 1))[0], 'glint');
        }
        await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: 1, y: 1});
      }
      await evaluate('__glass.hide(false)');
    }
    const rows = [...results].map(([label, r]) => ({label, ...r})).sort((a, b) => a.ratio / a.need - b.ratio / b.need);
    const below = rows.filter(r => r.ratio < r.need);
    if (below.length) failed = true;
    console.log(`\n${url}${phone ? ' (phone)' : ''}: ${rows.length} text lines, ${below.length} below the minimum`);
    for (const r of below.length ? below : rows.slice(0, 5)) console.log(`  ${r.ratio.toFixed(2)} (needs ${r.need}, ${r.pass})  ${r.label}`);
    if (shader && !phone) {
      // The top of the page (where the hero sits) and the scroll position with the most glass text.
      for (const y of new Set([0, busiest.y])) {
        await evaluate(`scrollTo(0, ${y})`);
        await sleep(500);
        // Alternate on and off so a change in machine load affects both sides alike.
        const on = [], off = [];
        for (let round = 0; round < 3; round++) {
          await evaluate(`document.documentElement.classList.add('glass-refract')`);
          on.push(await evaluate('__glass.fps()'));
          await evaluate(`document.documentElement.classList.remove('glass-refract')`);
          off.push(await evaluate('__glass.fps()'));
        }
        await evaluate(`document.documentElement.classList.add('glass-refract')`);
        const average = list => Math.round(list.reduce((a, b) => a + b, 0) / list.length);
        console.log(`  frames per second at ${y}px: ${average(on)} with refraction (${on.join(', ')}), ${average(off)} without (${off.join(', ')})`);
      }
    } else if (!phone) {
      console.log('  shader did not start, so the frame rate was not measured');
    }
  }
} finally {
  ws.close();
  chrome.kill();
  await sleep(1000);
  try { rmSync(profile, {recursive: true, force: true}); } catch { /* Chrome may still hold a lock */ }
}
process.exit(failed ? 1 : 0);
