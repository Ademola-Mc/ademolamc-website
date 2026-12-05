import test from 'node:test';
import assert from 'node:assert/strict';
import {createQueryCache} from '../apps/web/src/lib/queryCache.js';
import {safeExternalUrl,textBlocks,youtubeThumbnail} from '../apps/web/src/lib/content.js';
import {toSitemapXml} from '../apps/web/plugins/vite-plugin-sitemap.js';
import {readFileSync,readdirSync} from 'node:fs';
import {parseAuthReturn} from '../apps/web/src/lib/authReturn.js';
import {GLASS_SURFACES,glintPosition,startGlass} from '../apps/web/src/lib/glass.js';
import {captureStill} from '../apps/web/src/lib/backgroundStill.js';
import {frontIndex,ringAngle,shortestTurn,swipeDirection} from '../apps/web/src/lib/carousel.js';
import {copyText} from '../apps/web/src/lib/clipboard.js';
import {HOME_DESCRIPTION,HOME_TITLE,SHARE_IMAGE} from '../apps/web/src/lib/site.js';
test('pausing captures a still of the background, or nothing when the browser cannot',async()=>{
 const urls={createObjectURL:blob=>`blob:${blob.type}`};
 const canvas=result=>({toBlob(done,type,quality){if(result instanceof Error)throw result;this.asked=[type,quality];done(result);}});
 const working=canvas({type:'image/webp'});
 assert.equal(await captureStill(working,urls),'blob:image/webp');
 assert.deepEqual(working.asked,['image/webp',0.9]);
 assert.equal(await captureStill(canvas(null),urls),null);
 assert.equal(await captureStill(canvas(new Error('SecurityError')),urls),null);
 assert.equal(await captureStill(null,urls),null);
});
test('cache deduplicates concurrent loads and isolates categories',async()=>{
 const cache=createQueryCache();let count=0;
 const load=async()=>{count++;return ['project'];};
 const [a,b]=await Promise.all([cache.read('web',load),cache.read('web',load)]);
 assert.equal(count,1);assert.deepEqual(a,b);
 assert.deepEqual(await cache.read('graphics',async()=>['design']),['design']);
 cache.invalidate('web');await cache.read('web',load);assert.equal(count,2);
});
test('a failed query can retry without poisoning other data',async()=>{
 const cache=createQueryCache();await cache.read('good',async()=>42);
 await assert.rejects(cache.read('bad',async()=>{throw Error('offline');}));
 assert.equal(await cache.read('bad',async()=>7),7);
 assert.equal(await cache.read('good',async()=>0),42);
});
test('external destinations reject executable and malformed URLs',()=>{
 for(const value of ['javascript:alert(1)','data:text/html,hello','/relative',null])assert.equal(safeExternalUrl(value),null);
 assert.equal(safeExternalUrl('https://github.com/Ademola-Mc'),'https://github.com/Ademola-Mc');
});
test('article structure preserves text without interpreting HTML',()=>{
 assert.deepEqual(textBlocks('## Heading\n\nParagraph\ncontinued\n\n- One\n- Two'),[{type:'heading',text:'Heading'},{type:'paragraph',text:'Paragraph continued'},{type:'list',items:['One','Two']}]);
 assert.equal(textBlocks('<script>alert(1)</script>')[0].text,'<script>alert(1)</script>');
});
test('direct callback and recovery paths are not authentication proof',()=>{
 assert.equal(parseAuthReturn('https://example.com/auth/callback?mode=recovery').hasProof,false);
 assert.equal(parseAuthReturn('https://example.com/auth/callback#access_token=x').hasProof,false);
 const result=parseAuthReturn('https://example.com/auth/callback#access_token=x&refresh_token=y&type=recovery');
 assert.equal(result.hasProof,true);assert.equal(result.recovery,true);
 assert.equal(parseAuthReturn('https://example.com/auth/callback?error_description=Expired').error,'Expired');
});
test('video cards fall back to the YouTube still only for valid video IDs',()=>{
 assert.equal(youtubeThumbnail('dQw4w9WgXcQ'),'https://i.ytimg.com/vi/dQw4w9WgXcQ/mqdefault.jpg');
 assert.equal(youtubeThumbnail('dQw4w9WgXcQ','hqdefault'),'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
 for(const value of [null,'','short','../../evil/x','dQw4w9WgXcQ?x=1'])assert.equal(youtubeThumbnail(value),null);
});
test('sitemap lists each page once on the live domain and escapes XML',()=>{
 const xml=toSitemapXml(['/','/projects?category=web-design','/','/blog/a&b']);
 assert.equal(xml.match(/<loc>/g).length,3);
 assert.ok(xml.includes('<loc>https://ademolamc.com/projects?category=web-design</loc>'));
 assert.ok(xml.includes('https://ademolamc.com/blog/a&amp;b'));
});
test('published pages send security headers and allow no inline scripts',()=>{
 const htaccess=readFileSync(new URL('../apps/web/public/.htaccess',import.meta.url),'utf8');
 for(const name of ['Strict-Transport-Security','X-Content-Type-Options','Referrer-Policy','Content-Security-Policy','X-Frame-Options'])assert.match(htaccess,new RegExp('Header always set '+name+' "'));
 const csp=htaccess.match(/Content-Security-Policy "([^"]+)"/)[1];
 assert.match(csp,/script-src 'self';/);assert.match(csp,/object-src 'none'/);assert.match(csp,/frame-ancestors 'self'/);
 assert.doesNotMatch(htaccess,/Header set X-Powered-By/);
});
test('the glint position is a clamped percentage of the surface',()=>{
 const rect={left:100,top:50,width:200,height:100};
 assert.deepEqual(glintPosition(rect,200,100),{mx:50,my:50});
 assert.deepEqual(glintPosition(rect,0,500),{mx:0,my:100});
 assert.deepEqual(glintPosition(rect,133.4,50),{mx:16.7,my:0});
 assert.deepEqual(glintPosition({left:0,top:0,width:0,height:0},10,10),{mx:0,my:0});
});
function fakeWindow({fine=true,reduced=false}={}){
 const listeners=new Map(),frames=[];
 const target=name=>({
  addEventListener:(type,fn)=>listeners.set(name+':'+type,[...(listeners.get(name+':'+type)||[]),fn]),
  removeEventListener:(type,fn)=>listeners.set(name+':'+type,(listeners.get(name+':'+type)||[]).filter(f=>f!==fn)),
 });
 const card={props:{},style:{setProperty(k,v){card.props[k]=v;},removeProperty(k){delete card.props[k];}},getBoundingClientRect:()=>({left:0,top:0,width:200,height:100})};
 const hit={surface:card,closest(){return this.surface;}};
 const documentElement=target('root');
 const win={...target('win'),
  matchMedia:query=>({matches:query.includes('reduced-motion')?reduced:fine}),
  requestAnimationFrame:fn=>frames.push(fn),cancelAnimationFrame(){},
  document:{...target('doc'),documentElement,elementFromPoint:()=>hit}};
 const fire=(key,event={})=>(listeners.get(key)||[]).forEach(fn=>fn(event));
 const flush=()=>frames.splice(0).forEach(fn=>fn());
 return {win,card,hit,listeners,fire,flush};
}
test('the glint follows a mouse over a glass surface and rests when it leaves',()=>{
 const page=fakeWindow();startGlass(page.win);
 page.fire('doc:pointermove',{clientX:50,clientY:25});page.flush();
 assert.deepEqual(page.card.props,{'--mx':'25%','--my':'25%'});
 page.hit.surface=null;page.fire('doc:pointermove',{clientX:500,clientY:500});page.flush();
 assert.deepEqual(page.card.props,{});
});
test('scrolling keeps the glint under a still pointer',()=>{
 const page=fakeWindow();startGlass(page.win);
 page.fire('doc:pointermove',{clientX:100,clientY:50});page.flush();
 page.card.getBoundingClientRect=()=>({left:0,top:-50,width:200,height:100});
 page.fire('win:scroll');page.flush();
 assert.deepEqual(page.card.props,{'--mx':'50%','--my':'100%'});
});
test('touch screens and reduced motion keep the fixed light',()=>{
 for(const options of [{fine:false},{reduced:true}]){
  const page=fakeWindow(options);const stop=startGlass(page.win);
  assert.equal((page.listeners.get('doc:pointermove')||[]).length,0);
  stop();
 }
});
test('stopping the glass light removes its listeners and resets the surface',()=>{
 const page=fakeWindow();const stop=startGlass(page.win);
 page.fire('doc:pointermove',{clientX:50,clientY:25});page.flush();
 stop();
 for(const key of ['doc:pointermove','root:pointerleave','win:scroll'])assert.equal(page.listeners.get(key).length,0);
 assert.deepEqual(page.card.props,{});
});
test('the glass surfaces in the stylesheet and the pointer script match',()=>{
 const css=readFileSync(new URL('../apps/web/src/glass.css',import.meta.url),'utf8');
 const rule=css.match(/\/\* glass surfaces \*\/\s*([^{]+)\{/);
 assert.ok(rule,'glass.css needs one rule after a /* glass surfaces */ comment');
 const selectors=rule[1].split(',').map(s=>s.trim().replace(/\s+/g,' '));
 assert.deepEqual([...selectors].sort(),[...GLASS_SURFACES].sort());
});
test('glass.css leaves backdrop-filter prefixes to the build',()=>{
 // A hand-written -webkit- copy after backdrop-filter makes the minifier (LightningCSS) keep only the prefixed one.
 const css=readFileSync(new URL('../apps/web/src/glass.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/-webkit-backdrop-filter/);
});
test('the skills carousel finds the front panel and turns the short way round',()=>{
 assert.equal(frontIndex(0,4),0);assert.equal(frontIndex(-1,4),3);assert.equal(frontIndex(5,4),1);
 assert.equal(ringAngle(1,4),-90);assert.equal(ringAngle(-1,4),90);assert.equal(ringAngle(5,4),-450);
 assert.equal(shortestTurn(0,3,4),-1);assert.equal(shortestTurn(0,2,4),2);
 assert.equal(shortestTurn(5,0,4),4);assert.equal(shortestTurn(2,2,4),2);
});
test('a swipe turns the skills carousel only when it is long and mostly sideways',()=>{
 assert.equal(swipeDirection(-60,10),1);assert.equal(swipeDirection(60,-10),-1);
 assert.equal(swipeDirection(-30,0),0);assert.equal(swipeDirection(-60,80),0);
});
test('copyText says whether the clipboard took the text',async()=>{
 let copied='';
 assert.equal(await copyText('dev@ademolamc.com',{writeText:async text=>{copied=text;}}),true);
 assert.equal(copied,'dev@ademolamc.com');
 assert.equal(await copyText('x',{writeText:async()=>{throw new Error('denied');}}),false);
 assert.equal(await copyText('x',{writeText:()=>{throw new Error('blocked');}}),false);
 assert.equal(await copyText('x',null),false);
});
test('the static background is a still of the ASCII shader, light enough to load with the page',()=>{
 // glass.css paints these under the live shader from the first paint, and they stay wherever the shader cannot run.
 const css=readFileSync(new URL('../apps/web/src/glass.css',import.meta.url),'utf8');
 const stills=[...new Set([...css.matchAll(/url\("?(\.\/assets\/ascii-still-[a-z]+\.webp)"?\)/g)].map(m=>m[1]))];
 assert.deepEqual(stills.sort(),['./assets/ascii-still-tall.webp','./assets/ascii-still-wide.webp']);
 for(const still of stills){
  const file=readFileSync(new URL(`../apps/web/src/${still.slice(2)}`,import.meta.url));
  assert.equal(file.toString('latin1',8,12),'WEBP',`${still} should be a WebP`);
  assert.ok(file.length<=150*1024,`${still} is ${Math.round(file.length/1024)} KB; keep it under 150 KB`);
 }
});
const SRC=new URL('../apps/web/src/',import.meta.url);
const sourceFiles=(dir=SRC)=>readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?sourceFiles(new URL(entry.name+'/',dir)):/\.(css|jsx?|tsx?)$/.test(entry.name)?[new URL(entry.name,dir)]:[]);
// Width and height from a JPEG's start-of-frame marker.
const jpegSize=data=>{
 for(let at=2;at<data.length;){
  const marker=data[at+1],length=data.readUInt16BE(at+2);
  if(marker>=0xc0&&marker<=0xcf&&![0xc4,0xc8,0xcc].includes(marker))return [data.readUInt16BE(at+7),data.readUInt16BE(at+5)];
  at+=2+length;
 }
 return null;
};
test('shared links get a title, summary and picture without running JavaScript',()=>{
 // LinkedIn, Slack, WhatsApp and X read index.html as served; React Helmet's tags arrive too late for them.
 const html=readFileSync(new URL('../apps/web/index.html',import.meta.url),'utf8');
 const decode=text=>text.replace(/&amp;/g,'&');
 const meta=key=>{const found=html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"[^>]*>`));return found&&{content:decode(found[1]),static:/data-static/.test(found[0])};};
 assert.equal(decode(html.match(/<title>([^<]*)<\/title>/)[1]),HOME_TITLE);
 const expected={description:HOME_DESCRIPTION,'og:title':HOME_TITLE,'og:description':HOME_DESCRIPTION,'og:image':SHARE_IMAGE.url,'og:image:width':String(SHARE_IMAGE.width),'og:image:height':String(SHARE_IMAGE.height),'og:image:alt':SHARE_IMAGE.alt,'twitter:card':'summary_large_image'};
 for(const [key,content] of Object.entries(expected)){
  assert.equal(meta(key)?.content,content,`index.html ${key}`);
  assert.ok(meta(key).static,`${key} needs data-static, so the app can swap it for the page's own tags`);
 }
 // No static og:url or canonical: on a deep link they would point crawlers that skip JavaScript at the home page.
 assert.doesNotMatch(html,/og:url|rel="canonical"/);
 assert.doesNotMatch(html,/generator|horizons/i);
 const main=readFileSync(new URL('main.jsx',SRC),'utf8');
 assert.match(main,/\[data-static\]/,'main.jsx should remove the static tags before Helmet adds the page’s own');
 const image=readFileSync(new URL('../apps/web/public/og-image.jpg',import.meta.url));
 assert.equal(image.readUInt16BE(0),0xffd8,'og-image.jpg should be a JPEG');
 assert.deepEqual(jpegSize(image),[SHARE_IMAGE.width,SHARE_IMAGE.height]);
 assert.ok(image.length<=300*1024,`og-image.jpg is ${Math.round(image.length/1024)} KB; keep it under 300 KB`);
 assert.doesNotMatch(readFileSync(new URL('components/PageMeta.jsx',SRC),'utf8'),/horizons/i);
});
test('the skip link is the first stop for keyboard users',()=>{
 const layout=readFileSync(new URL('components/layout/MainLayout.jsx',SRC),'utf8');
 assert.ok(layout.indexOf('skip-link')>-1&&layout.indexOf('skip-link')<layout.indexOf('<ShaderBackground'),'render the skip link before the background and its pause button');
});
test('hovering a glass button keeps its glass',()=>{
 // A `background:` shorthand in a hover rule also clears the gradient layers, leaving the button flat.
 const controls=/\.(button-primary|button-secondary|menu-toggle|skill-step|contact-copy)|\.portrait-caption a/;
 for(const name of ['index.css','glass.css']){
  const css=readFileSync(new URL(name,SRC),'utf8');
  for(const [,selectors,body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
   if(!/:hover/.test(selectors)||!controls.test(selectors))continue;
   assert.equal(name,'glass.css',`index.css still styles a glass button's hover: ${selectors.trim()}`);
   assert.doesNotMatch(body,/(^|;)\s*background\s*:/,`${selectors.trim()} should change background-color, not the background shorthand`);
  }
 }
});
test('no colour from the old purple theme is left',()=>{
 const legacy=/purple|#(?:7431c4|6426af|9054da|77658f|2c203f|8c6ab2|e1ceff|191522|181420|332345|e8d8ff|9c7cbd|e6d7ff)\b/i;
 const found=sourceFiles().filter(file=>legacy.test(readFileSync(file,'utf8'))).map(file=>file.pathname.split('/src/')[1]);
 assert.deepEqual(found,[]);
});
test('the site does not say where Ademola lives',()=>{
 // Removed at the owner's request from the hero, the meta description, About and llms.txt. The University of Florida, as a school, stays.
 const files=[...sourceFiles(),new URL('../apps/web/public/llms.txt',import.meta.url),new URL('../apps/web/index.html',import.meta.url)];
 const found=files.filter(file=>/Florida,\s*USA|Florida-based|based in Florida/i.test(readFileSync(file,'utf8'))).map(file=>file.pathname.split('/apps/web/')[1]);
 assert.deepEqual(found,[]);
});
