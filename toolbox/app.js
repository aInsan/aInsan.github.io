const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const tools = [
 {id:'qr',name:'QR Code Generator',category:'Media',icon:'▦',desc:'Create QR codes from text, links, Wi-Fi details, and contact cards.'},
 {id:'image',name:'Image Compressor & Converter',category:'Media',icon:'▧',desc:'Preview, resize, compress, and convert images in your browser.'},
 {id:'palette',name:'Palette Creator / Browser',category:'Media',icon:'◈',desc:'Build color palettes, explore harmony, and extract colors from images.'},
 {id:'markdown',name:'Markdown Editor',category:'Development',icon:'M↓',desc:'Write Markdown with a live preview and export options.'},
 {id:'csv',name:'CSV Viewer',category:'Development',icon:'▤',desc:'Open CSV files, search rows, and sort columns.'},
 {id:'codec',name:'Encoder / Decoder',category:'Development',icon:'⇄',desc:'Convert text between common encoding formats.'},
 {id:'code',name:'Code Screenshot Generator',category:'Development',icon:'</>',desc:'Create polished code images with syntax highlighting.'},
 {id:'timer',name:'Stopwatch / Timer',category:'Utilities',icon:'◷',desc:'A stopwatch with laps and a configurable countdown.'},
 {id:'wheel',name:'Wheel of Names',category:'Utilities',icon:'◉',desc:'Spin a customizable wheel to pick a random entry.'},
 {id:'comic',name:'CBZ / ZIP Comic Viewer',category:'Media',icon:'▣',desc:'Read comic archives with page navigation and RTL support.'},
 {id:'model',name:'3D Model Viewer',category:'Media',icon:'◇',desc:'Preview 3D models with orbit, lighting, and wireframe controls.'},
 {id:'compare',name:'Image Compare',category:'Media',icon:'◫',desc:'Compare two images side by side, with a swipe slider, or with pixel diff views.'},
 {id:'waifu2x',name:'Waifu2x Upscaler',category:'Media',icon:'✦',desc:'Denoise and upscale anime art or photos locally in your browser with Waifu2x.'}
];
let currentTool=null, toastTimer, activeToolCleanup=null, pendingCompare=null;
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
function textDownload(s,name,type='text/plain'){download(new Blob([s],{type}),name)}
function copy(s){navigator.clipboard?.writeText(s).then(()=>toast('Copied to clipboard')).catch(()=>toast('Clipboard access unavailable'))}
function cleanupActiveTool(){if(activeToolCleanup){try{activeToolCleanup()}catch{}activeToolCleanup=null}}
function home(){cleanupActiveTool();currentTool=null;$('#home-view').hidden=false;$('#tool-view').hidden=true;$$('.nav-item').forEach(x=>x.classList.toggle('active',x.hasAttribute('data-home')));location.hash=''}
function openTool(id){const t=tools.find(x=>x.id===id);if(!t)return;cleanupActiveTool();currentTool=id;$('#home-view').hidden=true;$('#tool-view').hidden=false;$('#tool-category').textContent=t.category.toUpperCase();$('#tool-title').textContent=t.name;$('#tool-description').textContent=t.desc;$('#tool-panel').innerHTML='';$$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.category===t.category));location.hash=id;renderTool(id)}
function renderHome(filter=''){const groups=['Media','Development','Utilities'];$('#tool-groups').innerHTML=groups.map(g=>{const items=tools.filter(t=>t.category===g&&(t.name+' '+t.desc).toLowerCase().includes(filter.toLowerCase()));return items.length?`<section class="group"><h2 class="group-title">${g}</h2><div class="tool-grid">${items.map(t=>`<a class="tool-card" href="#${t.id}" data-tool="${t.id}"><div class="tool-icon">${t.icon}</div><h3>${t.name}</h3><p>${t.desc}</p></a>`).join('')}</div></section>`:''}).join('')||'<div class="empty">No tools found.</div>'}
function field(label,html){return `<div class="field"><label>${label}</label>${html}</div>`}
function fileInput(id,accept,multiple=false){return `<input class="input" id="${id}" type="file" accept="${accept}" ${multiple?'multiple':''}>`}
function renderTool(id){({qr:qrTool,image:imageTool,palette:paletteTool,markdown:markdownTool,csv:csvTool,codec:codecTool,code:codeTool,timer:timerTool,wheel:wheelTool,comic:comicTool,model:modelTool,compare:compareTool,waifu2x:waifu2xTool})[id]()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-tool]');if(t){e.preventDefault();openTool(t.dataset.tool)}if(e.target.closest('[data-home]')){e.preventDefault();home()}});
$('#back-home').onclick=home;$('#tool-search').addEventListener('input',e=>renderHome(e.target.value));
$$('[data-category]').forEach(b=>b.onclick=()=>{cleanupActiveTool();currentTool=null;renderHome('');$('#tool-search').value='';$$('.nav-item').forEach(x=>x.classList.toggle('active',x===b));$('#home-view').hidden=false;$('#tool-view').hidden=true;$('#tool-groups').innerHTML=tools.filter(t=>t.category===b.dataset.category).map(t=>`<section class="group"><div class="tool-grid"><a class="tool-card" data-tool="${t.id}" href="#${t.id}"><div class="tool-icon">${t.icon}</div><h3>${t.name}</h3><p>${t.desc}</p></a></div></section>`).join('')});
$('#theme-toggle').onclick=()=>{document.documentElement.classList.toggle('light');localStorage.setItem('toolbox-light',document.documentElement.classList.contains('light')?'1':'0')};
if(localStorage.getItem('toolbox-light')==='1')document.documentElement.classList.add('light');
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#tool-search').focus()}if(e.key==='Escape'&&currentTool)home()});
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(tools.some(t=>t.id===id)&&id!==currentTool)openTool(id);else if(!id&&currentTool)home()});
renderHome();if(tools.some(t=>t.id===location.hash.slice(1)))openTool(location.hash.slice(1));

function qrTool(){const p=$('#tool-panel');p.innerHTML=`<div class="split"><div class="stack">
${field('Content type',`<select class="input" id="qr-type"><option value="text">Text / URL</option><option value="wifi">Wi-Fi network</option><option value="vcard">Contact card</option></select>`)}
<div id="qr-basic">${field('Text or URL',`<textarea class="input" id="qr-text" placeholder="https://example.com"></textarea>`)}</div>
<div id="qr-wifi" class="hidden">${field('Network name (SSID)',`<input class="input" id="wifi-ssid">`)}${field('Password',`<input class="input" id="wifi-pass" type="text">`)}${field('Security',`<select class="input" id="wifi-sec"><option>WPA</option><option>WEP</option><option value="nopass">No password</option></select>`)}<label class="check"><input type="checkbox" id="wifi-hidden"> Hidden network</label></div>
<div id="qr-vcard" class="hidden">${field('Name',`<input class="input" id="vc-name">`)}${field('Phone',`<input class="input" id="vc-phone">`)}${field('Email',`<input class="input" id="vc-email">`)}${field('Website',`<input class="input" id="vc-url">`)}</div>
<div class="row">${field('Foreground',`<input class="color-input" id="qr-fg" type="color" value="#111827">`)}${field('Background',`<input class="color-input" id="qr-bg" type="color" value="#ffffff">`)}${field('Size',`<select class="input" id="qr-size"><option>192</option><option selected>256</option><option>384</option><option>512</option></select>`)}</div>
<div class="row">${field('Error correction',`<select class="input" id="qr-level"><option value="L">Low</option><option value="M" selected>Medium</option><option value="Q">Quartile</option><option value="H">High</option></select>`)}</div>
<div class="actions"><button class="btn primary" id="qr-generate">Generate QR</button><button class="btn" id="qr-download" disabled>Download PNG</button></div>
<p class="muted">Everything is generated locally. URL content is encoded as text; the QR code does not host or embed the linked file.</p></div>
<div><div class="preview" style="min-height:310px" id="qr-preview"><span class="muted">Your QR code will appear here.</span></div></div></div>`;
const type=$('#qr-type');type.onchange=()=>{$('#qr-basic').classList.toggle('hidden',type.value!=='text');$('#qr-wifi').classList.toggle('hidden',type.value!=='wifi');$('#qr-vcard').classList.toggle('hidden',type.value!=='vcard')};
let data='';$('#qr-generate').onclick=()=>{if(type.value==='text')data=$('#qr-text').value.trim();else if(type.value==='wifi'){const s=$('#wifi-ssid').value,pw=$('#wifi-pass').value,sec=$('#wifi-sec').value;data=`WIFI:T:${sec};S:${s.replace(/[\\;,:"]/g,'\\$&')};P:${pw.replace(/[\\;,:"]/g,'\\$&')};H:${$('#wifi-hidden').checked};;`}else{data=`BEGIN:VCARD\nVERSION:3.0\nFN:${$('#vc-name').value}\nTEL:${$('#vc-phone').value}\nEMAIL:${$('#vc-email').value}\nURL:${$('#vc-url').value}\nEND:VCARD`};if(!data){toast('Enter some content first');return}const box=$('#qr-preview');box.innerHTML='';const size=+$('#qr-size').value;try{new QRCode(box,{text:data,width:size,height:size,colorDark:$('#qr-fg').value,colorLight:$('#qr-bg').value,correctLevel:QRCode.CorrectLevel[$('#qr-level').value]});$('#qr-download').disabled=false}catch(e){box.textContent='Could not generate QR code.'}};
$('#qr-download').onclick=()=>{const c=$('#qr-preview canvas');if(c)c.toBlob(b=>download(b,'qr-code.png'));else{const im=$('#qr-preview img');if(im){const a=document.createElement('a');a.href=im.src;a.download='qr-code.png';a.click()}}};
}
function imageTool(){const p=$('#tool-panel');p.innerHTML=`${field('Choose images',fileInput('img-files','image/*',true))}<p class="muted">Images are processed locally. Browser canvas conversion supports common raster formats; animated images are treated as a still frame.</p><div id="image-list" class="stack"></div>`;
$('#img-files').onchange=async e=>{const list=$('#image-list');list.innerHTML='';for(const file of e.target.files){const url=URL.createObjectURL(file),img=new Image();img.src=url;await img.decode().catch(()=>{});const id='im'+Math.random().toString(36).slice(2);const card=document.createElement('div');card.className='tool-panel';card.style.marginTop='12px';card.innerHTML=`<div class="split"><div><div class="preview"><img src="${url}" alt=""></div><p class="muted">${esc(file.name)} · ${img.naturalWidth||'?'} × ${img.naturalHeight||'?'} · ${formatBytes(file.size)}</p></div><div class="stack"><div class="row">${field('Output format',`<select class="input fmt"><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select>`)}${field('Quality',`<input class="input quality" type="range" min=".1" max="1" step=".05" value=".82">`)}</div><div class="row">${field('Width (px)',`<input class="input width" type="number" min="1" placeholder="${img.naturalWidth}">`)}${field('Height (px)',`<input class="input height" type="number" min="1" placeholder="${img.naturalHeight}">`)}</div><label class="check"><input type="checkbox" class="keep" checked> Keep aspect ratio</label><div class="stat result">Ready to convert</div><div class="actions"><button class="btn primary convert">Convert & download</button></div></div></div>`;list.append(card);
const w=$('.width',card),h=$('.height',card),keep=$('.keep',card);w.oninput=()=>{if(keep.checked&&w.value)h.value=Math.round(+w.value*img.naturalHeight/img.naturalWidth)};h.oninput=()=>{if(keep.checked&&h.value)w.value=Math.round(+h.value*img.naturalWidth/img.naturalHeight)};
$('.convert',card).onclick=()=>{const width=Math.max(1,Math.min(12000,+w.value||img.naturalWidth)),height=Math.max(1,Math.min(12000,+h.value||img.naturalHeight)),fmt=$('.fmt',card).value,q=+$('.quality',card).value,canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;canvas.getContext('2d').drawImage(img,0,0,width,height);canvas.toBlob(blob=>{if(!blob){toast('Conversion failed');return}$('.result',card).textContent=`${formatBytes(file.size)} → ${formatBytes(blob.size)} (${Math.round((1-blob.size/file.size)*100)}% change)`;download(blob,file.name.replace(/\.[^.]+$/,'')+'.'+({ 'image/webp':'webp','image/jpeg':'jpg','image/png':'png'}[fmt]))},fmt,q)};}}
}
function formatBytes(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB'}
function paletteTool(){const p=$('#tool-panel');p.innerHTML=`<div class="row"><button class="btn primary" id="pal-random">Random palette</button><select class="input" id="pal-harmony" style="max-width:190px"><option value="random">Random</option><option value="analogous">Analogous</option><option value="complement">Complementary</option><option value="triad">Triadic</option><option value="mono">Monochromatic</option></select><button class="btn" id="pal-copy">Copy palette</button></div><div id="palette" class="palette-grid" style="margin:18px 0"></div><div class="row">${field('Extract colors from image',fileInput('pal-image','image/*'))}<button class="btn" id="pal-extract">Extract palette</button></div><div class="muted">Click a HEX value to copy it. Palette is saved in this browser when you leave the page.</div>`;
let colors=[];function show(){ $('#palette').innerHTML=colors.map((c,i)=>`<div class="stack"><div class="color-swatch" style="background:${c}"><span class="swatch-code" data-color="${c}">${c}</span></div><input type="color" class="color-input" style="width:100%" data-index="${i}" value="${c}"></div>`).join('');$$('[data-color]').forEach(x=>x.onclick=()=>copy(x.dataset.color));$$('[data-index]').forEach(x=>x.oninput=()=>{colors[+x.dataset.index]=x.value;show()})}
function gen(){const mode=$('#pal-harmony').value,h=Math.random()*360,s=55+Math.random()*25,l=45+Math.random()*15;const hs=mode==='analogous'?[h-40,h-20,h,h+20,h+40]:mode==='complement'?[h,h+180,h+150,h+210,h+30]:mode==='triad'?[h,h+120,h+240,h+20,h+200]:mode==='mono'?[h,h,h,h,h]:Array.from({length:5},()=>Math.random()*360);colors=hs.map((v,i)=>hslHex((v+360)%360,s,mode==='mono'?30+i*10:l+(i%2?12:-8)));show()}
$('#pal-random').onclick=gen;$('#pal-harmony').onchange=gen;$('#pal-copy').onclick=()=>copy(colors.join('\n'));$('#pal-extract').onclick=()=>{const f=$('#pal-image').files[0];if(!f){toast('Choose an image first');return}const img=new Image();img.onload=()=>{const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});c.width=100;c.height=100;ctx.drawImage(img,0,0,100,100);const d=ctx.getImageData(0,0,100,100).data,counts={};for(let i=0;i<d.length;i+=16){const r=Math.round(d[i]/32)*32,g=Math.round(d[i+1]/32)*32,b=Math.round(d[i+2]/32)*32,k='#'+[r,g,b].map(v=>Math.min(255,v).toString(16).padStart(2,'0')).join('');counts[k]=(counts[k]||0)+1}colors=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0]);show();URL.revokeObjectURL(img.src)};img.src=URL.createObjectURL(f)};gen()}
function hslHex(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12,c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function markdownTool(){const p=$('#tool-panel');p.innerHTML=`<div class="row" style="margin-bottom:12px"><button class="btn" id="md-open">Open .md</button><button class="btn" id="md-download">Download .md</button><button class="btn" id="md-html">Export HTML</button><label class="check"><input type="checkbox" id="md-sync" checked> Synchronized scroll</label></div><div class="split"><textarea class="editor" id="md-input" spellcheck="false"># Hello, Markdown!

Write something on the left and see the preview on the right.

- Lists
- **Bold** and *italic*
- [Links](https://example.com)

\`\`\`js
const greeting = "Hello, world!";
console.log(greeting);
\`\`\`
</textarea><article class="markdown-preview" id="md-preview"></article></div><input type="file" id="md-file" accept=".md,.markdown,text/markdown" class="hidden">`;
const input=$('#md-input'),preview=$('#md-preview');function update(){preview.innerHTML=marked.parse(input.value);preview.querySelectorAll('pre code').forEach(x=>hljs.highlightElement(x));}input.oninput=update;update();$('#md-open').onclick=()=>$('#md-file').click();$('#md-file').onchange=async e=>{if(e.target.files[0]){input.value=await e.target.files[0].text();update()}};$('#md-download').onclick=()=>textDownload(input.value,'document.md','text/markdown');$('#md-html').onclick=()=>textDownload('<!doctype html><meta charset="utf-8"><article>'+marked.parse(input.value)+'</article>','document.html','text/html')}
function csvTool(){const p=$('#tool-panel');p.innerHTML=`${field('Choose a CSV file',fileInput('csv-file','.csv,text/csv'))}<div id="csv-area"></div>`;$('#csv-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const rows=parseCSV(await f.text());if(!rows.length){toast('No data found');return}let sortCol=-1,asc=true,query='';const headers=rows[0],data=rows.slice(1);function draw(){let filtered=data.filter(r=>r.some(v=>String(v).toLowerCase().includes(query.toLowerCase())));if(sortCol>=0)filtered.sort((a,b)=>String(a[sortCol]??'').localeCompare(String(b[sortCol]??''),undefined,{numeric:true})*(asc?1:-1));$('#csv-area').innerHTML=`<div class="row" style="margin:12px 0"><input class="input" id="csv-search" placeholder="Search all columns..." value="${esc(query)}"><span class="stat">${filtered.length.toLocaleString()} / ${data.length.toLocaleString()} rows</span><button class="btn" id="csv-export">Export filtered CSV</button></div><div class="table-wrap"><table><thead><tr>${headers.map((h,i)=>`<th data-sort="${i}">${esc(h)} ${sortCol===i?(asc?'↑':'↓'):'↕'}</th>`).join('')}</tr></thead><tbody>${filtered.slice(0,5000).map(r=>`<tr>${headers.map((_,i)=>`<td title="${esc(r[i]??'')}">${esc(r[i]??'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted">Showing up to 5,000 matching rows. Click a column heading to sort.</p>`;$('#csv-search').oninput=e=>{query=e.target.value;draw();const el=$('#csv-search');el.focus();el.setSelectionRange(query.length,query.length)};$$('[data-sort]').forEach(th=>th.onclick=()=>{const n=+th.dataset.sort;if(sortCol===n)asc=!asc;else{sortCol=n;asc=true}draw()});$('#csv-export').onclick=()=>textDownload([headers,...filtered].map(r=>r.map(csvQuote).join(',')).join('\r\n'), 'filtered.csv','text/csv')};draw()}}
function parseCSV(s){const rows=[];let row=[],v='',q=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){v+='"';i++}else q=!q}else if(c===','&&!q){row.push(v);v=''}else if((c==='\n'||c==='\r')&&!q){if(c==='\r'&&s[i+1]==='\n')i++;row.push(v);if(row.some(x=>x!==''))rows.push(row);row=[];v=''}else v+=c}row.push(v);if(row.some(x=>x!==''))rows.push(row);return rows}
function csvQuote(v){return '"'+String(v??'').replace(/"/g,'""')+'"'}
function codecTool(){const p=$('#tool-panel');p.innerHTML=`<div class="row">${field('Operation',`<select class="input" id="codec-op"><option value="encode">Encode</option><option value="decode">Decode</option></select>`)}${field('Format',`<select class="input" id="codec-format"><option value="base64">Base64</option><option value="url">URL component</option><option value="html">HTML entities</option><option value="hex">Hexadecimal (UTF-8)</option><option value="binary">Binary (UTF-8)</option><option value="unicode">Unicode escapes</option><option value="rot13">ROT13</option></select>`)}</div><div class="split">${field('Input',`<textarea class="input" id="codec-input" style="min-height:260px" placeholder="Enter text..."></textarea>`)}${field('Output',`<textarea class="input" id="codec-output" style="min-height:260px" readonly></textarea>`)}</div><div class="actions"><button class="btn primary" id="codec-run">Convert</button><button class="btn" id="codec-copy">Copy output</button><button class="btn" id="codec-swap">Swap input/output</button><button class="btn" id="codec-clear">Clear</button></div><p class="muted">Base64 uses UTF-8. Hex and binary are encoded as UTF-8 bytes.</p>`;
$('#codec-run').onclick=()=>{const s=$('#codec-input').value,fmt=$('#codec-format').value,op=$('#codec-op').value;try{let out;if(fmt==='base64')out=op==='encode'?btoa(unescape(encodeURIComponent(s))):decodeURIComponent(escape(atob(s.trim())));else if(fmt==='url')out=op==='encode'?encodeURIComponent(s):decodeURIComponent(s);else if(fmt==='html')out=op==='encode'?Array.from(s).map(c=>`&#${c.codePointAt(0)};`).join(''):s.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi,(_,e)=>{if(e[0]==='#')return String.fromCodePoint(e[1].toLowerCase()==='x'?parseInt(e.slice(2),16):+e.slice(1));return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[e.toLowerCase()]??_});else if(fmt==='hex')out=op==='encode'?[...new TextEncoder().encode(s)].map(x=>x.toString(16).padStart(2,'0')).join(' '):new TextDecoder().decode(new Uint8Array(s.trim().split(/\s+/).filter(Boolean).map(x=>parseInt(x,16))));else if(fmt==='binary')out=op==='encode'?[...new TextEncoder().encode(s)].map(x=>x.toString(2).padStart(8,'0')).join(' '):new TextDecoder().decode(new Uint8Array(s.trim().split(/\s+/).filter(Boolean).map(x=>parseInt(x,2))));else if(fmt==='unicode')out=op==='encode'?Array.from(s).map(c=>'\\u{'+c.codePointAt(0).toString(16)+'}').join(''):s.replace(/\\u\{([0-9a-f]+)\}/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)));else out=s.replace(/[a-z]/gi,c=>String.fromCharCode(c.charCodeAt(0)+(c.toLowerCase()<='m'?13:-13)));$('#codec-output').value=out}catch(e){$('#codec-output').value='Error: '+e.message}};$('#codec-copy').onclick=()=>copy($('#codec-output').value);$('#codec-swap').onclick=()=>{const a=$('#codec-input');a.value=$('#codec-output').value;$('#codec-output').value=''};$('#codec-clear').onclick=()=>{$('#codec-input').value='';$('#codec-output').value=''}}
function codeTool(){const p=$('#tool-panel');p.innerHTML=`<div class="row">${field('Language',`<select class="input" id="code-lang"><option>javascript</option><option>typescript</option><option>python</option><option>rust</option><option>c</option><option>cpp</option><option>java</option><option>html</option><option>css</option><option>json</option><option>bash</option><option>sql</option><option>go</option><option>yaml</option><option>markdown</option></select>`)}${field('Theme',`<select class="input" id="code-theme"><option value="github-dark">GitHub Dark</option><option value="github">GitHub Light</option><option value="monokai">Monokai</option><option value="atom-one-dark">Atom One Dark</option><option value="tokyo-night-dark">Tokyo Night</option></select>`)}</div>${field('Code',`<textarea class="input" id="code-input" style="min-height:180px;font:13px/1.6 'DM Mono',monospace" spellcheck="false" placeholder="Paste your code here..."></textarea>`)}<div class="row">${field('Background',`<input type="color" id="code-bg" class="color-input" value="#1e1e2e">`)}<label class="check"><input id="code-lines" type="checkbox" checked> Line numbers</label><label class="check"><input id="code-dots" type="checkbox" checked> Window controls</label></div><div class="preview" style="display:block;background:#171721;padding:20px"><div class="code-output" id="code-preview" style="background:#1e1e2e;color:#cdd6f4"><pre><code></code></pre></div></div><div class="actions"><button class="btn primary" id="code-export">Download PNG</button></div><p class="muted">PNG export uses the browser's screenshot renderer when available; if unavailable, copy the rendered code or use your browser's screenshot feature.</p>`;
const code=$('#code-input'),out=$('#code-preview');function update(){const lang=$('#code-lang').value;out.style.background=$('#code-bg').value;const c=out.querySelector('code'),source=code.value||'// Your code preview';c.className='hljs language-'+lang;if(window.hljs){try{c.innerHTML=hljs.highlight(source,{language:lang,ignoreIllegals:true}).value}catch{c.textContent=source}}else c.textContent=source;const pre=out.querySelector('pre');pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';out.querySelector('.lines')?.remove();if($('#code-lines').checked){const nums=document.createElement('div');nums.className='lines';nums.style.cssText='float:left;color:#777;margin-right:16px;text-align:right;font:13px/1.6 monospace;user-select:none';nums.textContent=Array.from({length:Math.max(1,source.split('\n').length)},(_,i)=>i+1).join('\n');pre.prepend(nums)}$('#code-preview').style.padding='26px';}code.oninput=update;$('#code-lang').onchange=update;$('#code-theme').onchange=e=>{const l=document.querySelector('link[href*="highlight.js"]');if(l)l.href=`https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.11.1/styles/${e.target.value}.min.css`;update()};$('#code-bg').oninput=update;$('#code-lines').onchange=update;$('#code-dots').onchange=()=>{};update();$('#code-export').onclick=async()=>{if(!window.html2canvas){const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';document.head.append(script);await new Promise(r=>script.onload=r)}try{const c=await html2canvas(out,{backgroundColor:null,scale:2});c.toBlob(b=>download(b,'code.png'))}catch(e){toast('Could not export image')}}}
let timerInterval=null,timerStart=0,timerElapsed=0,timerMode='stopwatch',countdown=300000,remaining=300000,laps=[];
function timerTool(){const p=$('#tool-panel');p.innerHTML=`<div class="row" style="justify-content:center;margin-bottom:20px"><button class="btn primary" id="mode-stop">Stopwatch</button><button class="btn" id="mode-count">Countdown</button></div><div class="timer-display" id="timer-display">00:00.00</div><div id="count-config" class="row hidden" style="justify-content:center">${field('Minutes',`<input class="input" id="timer-min" type="number" min="0" max="999" value="5">`)}${field('Seconds',`<input class="input" id="timer-sec" type="number" min="0" max="59" value="0">`)}<button class="btn" id="timer-set">Set</button></div><div class="timer-controls"><button class="btn primary" id="timer-start">Start</button><button class="btn" id="timer-reset">Reset</button><button class="btn" id="timer-lap">Lap</button></div><div id="timer-laps" style="max-width:420px;margin:22px auto"></div>`;
function fmt(ms){ms=Math.max(0,ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,cs=Math.floor(ms%1000/10);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`}
function paint(){const elapsed=timerMode==='stopwatch'?timerElapsed+(timerInterval?performance.now()-timerStart:0):Math.max(0,remaining-(timerInterval?performance.now()-timerStart:0));$('#timer-display').textContent=fmt(elapsed);if(timerMode==='countdown'&&elapsed<=0&&timerInterval){clearInterval(timerInterval);timerInterval=null;remaining=0;beep();toast('Timer finished')}}
function beep(){try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=660;g.gain.value=.12;o.start();o.stop(c.currentTime+.5)}catch{}}
function stop(){if(timerInterval){const d=performance.now()-timerStart;if(timerMode==='stopwatch')timerElapsed+=d;else remaining=Math.max(0,remaining-d);clearInterval(timerInterval);timerInterval=null}}
function drawLaps(){$('#timer-laps').innerHTML=laps.map((x,i)=>`<div class="row" style="justify-content:space-between;padding:7px;border-bottom:1px solid var(--border)"><span class="muted">Lap ${i+1}</span><span class="stat">${x}</span></div>`).join('')}
$('#mode-stop').onclick=()=>{stop();timerMode='stopwatch';timerElapsed=0;laps=[];$('#count-config').classList.add('hidden');$('#mode-stop').classList.add('primary');$('#mode-count').classList.remove('primary');paint();drawLaps()};$('#mode-count').onclick=()=>{stop();timerMode='countdown';remaining=countdown;$('#count-config').classList.remove('hidden');$('#mode-count').classList.add('primary');$('#mode-stop').classList.remove('primary');paint()};
$('#timer-set').onclick=()=>{stop();countdown=(Math.max(0,+$('#timer-min').value)*60+Math.max(0,+$('#timer-sec').value))*1000;remaining=countdown;paint()};
$('#timer-start').onclick=()=>{if(timerInterval){stop();$('#timer-start').textContent='Start'}else{if(timerMode==='countdown'&&remaining<=0)remaining=countdown;timerStart=performance.now();timerInterval=setInterval(paint,30);$('#timer-start').textContent='Pause'}};$('#timer-reset').onclick=()=>{stop();timerElapsed=0;remaining=countdown;$('#timer-start').textContent='Start';laps=[];drawLaps();paint()};$('#timer-lap').onclick=()=>{if(timerMode==='stopwatch')laps.unshift(fmt(timerElapsed+(timerInterval?performance.now()-timerStart:0)));drawLaps()};paint()}
function wheelTool(){const p=$('#tool-panel');p.innerHTML=`<div class="split"><div class="stack">${field('Names (one per line)',`<textarea class="input" id="wheel-names" style="min-height:260px">Alice\nBob\nCharlie\nDiana\nElliot</textarea>`)}<label class="check"><input type="checkbox" id="wheel-remove"> Remove winner after spin</label><label class="check"><input type="checkbox" id="wheel-sound" checked> Sound effects</label><div class="actions"><button class="btn primary" id="wheel-spin">Spin the wheel</button><button class="btn" id="wheel-shuffle">Shuffle</button></div><div id="wheel-result" style="font-size:20px;font-weight:700;margin-top:10px"></div></div><div class="preview"><canvas id="wheel-canvas" class="wheel-canvas" width="420" height="420"></canvas></div></div>`;
const canvas=$('#wheel-canvas'),ctx=canvas.getContext('2d');let rotation=0,spinning=false;function names(){return $('#wheel-names').value.split('\n').map(x=>x.trim()).filter(Boolean)}function draw(){const ns=names(),n=ns.length;ctx.clearRect(0,0,420,420);if(!n){ctx.fillStyle='#888';ctx.fillText('Add names to begin',140,210);return}const cx=210,cy=210,r=190;ns.forEach((name,i)=>{const a=rotation+i*2*Math.PI/n,b=rotation+(i+1)*2*Math.PI/n;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,a,b);ctx.closePath();ctx.fillStyle=`hsl(${i*360/n},65%,${i%2?52:62}%)`;ctx.fill();ctx.strokeStyle='#181825';ctx.lineWidth=2;ctx.stroke();ctx.save();ctx.translate(cx,cy);ctx.rotate((a+b)/2);ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.shadowColor='#0008';ctx.shadowBlur=3;ctx.fillText(name.slice(0,22),r-14,4);ctx.restore()});ctx.beginPath();ctx.arc(cx,cy,8,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.beginPath();ctx.moveTo(196,4);ctx.lineTo(224,4);ctx.lineTo(210,30);ctx.closePath();ctx.fillStyle='#fff';ctx.fill()}
$('#wheel-names').oninput=draw;$('#wheel-shuffle').onclick=()=>{$('#wheel-names').value=names().sort(()=>Math.random()-.5).join('\n');draw()};let audioCtx=null,lastTick=-1;function tickSound(){if(!$('#wheel-sound').checked)return;try{audioCtx??=new(window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sine';osc.frequency.setValueAtTime(1050,audioCtx.currentTime);osc.frequency.exponentialRampToValueAtTime(520,audioCtx.currentTime+.025);gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.12,audioCtx.currentTime+.003);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.035);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+.04)}catch{}}$('#wheel-spin').onclick=()=>{if(spinning)return;const ns=names();if(!ns.length){toast('Add at least one name');return}spinning=true;lastTick=-1;$('#wheel-result').textContent='';const start=rotation,extra=Math.PI*2*(5+Math.random()*4)+Math.random()*Math.PI*2,duration=4200,t0=performance.now(),segment=Math.PI*2/ns.length;function frame(t){const x=Math.min(1,(t-t0)/duration),ease=1-Math.pow(1-x,4);rotation=start+extra*ease;const pointerAngle=Math.PI*1.5-rotation;const boundary=Math.floor(pointerAngle/segment);if(boundary!==lastTick){lastTick=boundary;tickSound()}draw();if(x<1)requestAnimationFrame(frame);else{spinning=false;const angle=((Math.PI*1.5-rotation)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),idx=Math.floor(angle/segment);const winner=ns[idx];$('#wheel-result').textContent='Winner: '+winner;if($('#wheel-remove').checked){const a=ns.slice();a.splice(idx,1);$('#wheel-names').value=a.join('\n');draw()}}}requestAnimationFrame(frame)};draw()}
function comicTool(){const p=$('#tool-panel');p.innerHTML=`${field('Open a CBZ or ZIP archive',fileInput('comic-file','.cbz,.zip,application/zip'))}<div id="comic-reader" class="hidden"><div class="row" style="justify-content:space-between;margin:12px 0"><div class="actions"><button class="btn" id="comic-first">|←</button><button class="btn" id="comic-prev">←</button><button class="btn" id="comic-next">→</button><button class="btn" id="comic-last">→|</button></div><span class="stat" id="comic-page"></span><div class="row"><select class="input" id="comic-fit"><option value="contain">Fit page</option><option value="width">Fit width</option><option value="height">Fit height</option></select><select class="input" id="comic-dir"><option value="ltr">LTR</option><option value="rtl">RTL</option></select></div></div><div class="reader-stage" id="reader-stage"><img id="comic-img" alt="Comic page"></div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="comic-single">Single page</button><button class="btn" id="comic-double">Double page (experimental)</button></div></div><p class="muted">Supported archive images: JPG, PNG, WebP, GIF, and AVIF when your browser supports it. Reading position is remembered for this browser session.</p>`;
let pages=[],index=0,urls=[];const show=()=>{if(!pages.length)return;index=Math.max(0,Math.min(pages.length-1,index));$('#comic-img').src=pages[index].url;$('#comic-page').textContent=`${index+1} / ${pages.length} · ${pages[index].name}`;$('#reader-stage').style.alignItems='center';$('#comic-img').style.objectFit=$('#comic-fit').value;$('#comic-img').style.width=$('#comic-fit').value==='width'?'100%':'';$('#comic-img').style.height=$('#comic-fit').value==='height'?'100%':'';sessionStorage.setItem('comic:'+pages[index].archive,index)};
$('#comic-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const zip=await JSZip.loadAsync(f);const entries=Object.values(zip.files).filter(x=>!x.dir&&/\.(jpe?g|png|webp|gif|avif)$/i.test(x.name)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));pages=[];for(const entry of entries){const blob=await entry.async('blob'),url=URL.createObjectURL(blob);urls.push(url);pages.push({name:entry.name,url,archive:f.name})}if(!pages.length){toast('No supported images found');return}index=+(sessionStorage.getItem('comic:'+f.name)||0);$('#comic-reader').classList.remove('hidden');show()}catch(err){toast('Could not open archive: '+err.message)}};
$('#comic-prev').onclick=()=>{index--;show()};$('#comic-next').onclick=()=>{index++;show()};$('#comic-first').onclick=()=>{index=0;show()};$('#comic-last').onclick=()=>{index=pages.length-1;show()};$('#comic-fit').onchange=show;$('#comic-dir').onchange=()=>{if($('#comic-dir').value==='rtl'){$('#comic-prev').textContent='→';$('#comic-next').textContent='←'}else{$('#comic-prev').textContent='←';$('#comic-next').textContent='→'}};$('#comic-single').onclick=()=>$('#reader-stage').classList.remove('double');$('#comic-double').onclick=()=>toast('Double-page mode is a basic layout preview; use single-page mode for best fit');$('#comic-img').ondblclick=()=>{index=(index+1)%pages.length;show()};$('#reader-stage').tabIndex=0;$('#reader-stage').onkeydown=e=>{if(e.key==='ArrowRight'){index+=$('#comic-dir').value==='rtl'?-1:1;show()}if(e.key==='ArrowLeft'){index+=$('#comic-dir').value==='rtl'?1:-1;show()}};
}
async function modelTool(){const p=$('#tool-panel');p.innerHTML=`${field('Choose a 3D model',fileInput('model-file','.glb,.gltf,.obj,.stl,.ply,.fbx,.3ds,.dae,.3mf'))}<div class="row" style="margin:10px 0"><label class="check"><input type="checkbox" id="model-grid" checked> Grid</label><label class="check"><input type="checkbox" id="model-wire"> Wireframe</label><label class="check"><input type="checkbox" id="model-spin"> Auto-rotate</label>${field('Background',`<input type="color" id="model-bg" class="color-input" value="#181825">`)}</div><div id="model-stage" class="viewer-stage"><div class="empty">Choose a model to view it in 3D.</div></div><p class="muted">Supported formats: GLB, glTF, OBJ, STL, PLY, FBX, 3DS, Collada (DAE), and 3MF. glTF files with external textures should be opened as a folder/ZIP workflow in a future enhancement; self-contained GLB is recommended.</p>`;
const stage=$('#model-stage');let renderer,scene,camera,controls,grid,model,raf,three;
try{three=await import('three');const {OrbitControls}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js');const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');const {OBJLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/OBJLoader.js');const {STLLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/STLLoader.js');const {PLYLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/PLYLoader.js');const {FBXLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/FBXLoader.js');const {ColladaLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/ColladaLoader.js');const {TDSLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/TDSLoader.js');const {ThreeMFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/3MFLoader.js');
scene=new three.Scene();scene.background=new three.Color($('#model-bg').value);camera=new three.PerspectiveCamera(45,stage.clientWidth/stage.clientHeight,.01,10000);camera.position.set(3,2,4);renderer=new three.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(stage.clientWidth,stage.clientHeight);renderer.outputColorSpace=three.SRGBColorSpace;stage.innerHTML='';stage.append(renderer.domElement);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;scene.add(new three.HemisphereLight(0xffffff,0x444455,2));const light=new three.DirectionalLight(0xffffff,2);light.position.set(4,8,5);scene.add(light);grid=new three.GridHelper(10,20,0x777788,0x444455);scene.add(grid);
function frame(){raf=requestAnimationFrame(frame);controls.update();renderer.render(scene,camera)}frame();new ResizeObserver(()=>{if(!renderer)return;camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();renderer.setSize(stage.clientWidth,stage.clientHeight)}).observe(stage);
function fit(obj){const box=new three.Box3().setFromObject(obj),size=box.getSize(new three.Vector3()),center=box.getCenter(new three.Vector3()),max=Math.max(size.x,size.y,size.z)||1;obj.position.sub(center);camera.position.set(max*1.8,max*1.3,max*1.8);camera.near=max/1000;camera.far=max*100;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.update()}
$('#model-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(model)scene.remove(model);const ext=f.name.split('.').pop().toLowerCase(),url=URL.createObjectURL(f);let obj;if(ext==='glb'||ext==='gltf'){const result=await new GLTFLoader().loadAsync(url);obj=result.scene}else if(ext==='obj')obj=new OBJLoader().parse(await f.text());else if(ext==='stl'||ext==='3mf'){if(ext==='stl'){const geo=new STLLoader().parse(await f.arrayBuffer());obj=new three.Mesh(geo,new three.MeshStandardMaterial({color:0xb8b8c8,metalness:.15,roughness:.55}))}else obj=new ThreeMFLoader().parse(await f.arrayBuffer())}else if(ext==='ply'){const geo=new PLYLoader().parse(await f.arrayBuffer());geo.computeVertexNormals();obj=new three.Mesh(geo,new three.MeshStandardMaterial({color:0xb8b8c8,vertexColors:!!geo.attributes.color}))}else if(ext==='fbx')obj=new FBXLoader().parse(await f.arrayBuffer(),'');else if(ext==='dae')obj=new ColladaLoader().parse(await f.text(),url).scene;else if(ext==='3ds')obj=new TDSLoader().parse(await f.arrayBuffer(),'');else throw Error('Unsupported format');model=obj;scene.add(model);fit(model);toast('Model loaded')}catch(err){toast('Could not load model: '+err.message)}finally{URL.revokeObjectURL(url)}};
$('#model-grid').onchange=e=>grid.visible=e.target.checked;$('#model-bg').oninput=e=>scene.background.set(e.target.value);$('#model-spin').onchange=e=>controls.autoRotate=e.target.checked;$('#model-wire').onchange=e=>{if(!model)return;model.traverse(o=>{if(o.material){for(const m of (Array.isArray(o.material)?o.material:[o.material]))m.wireframe=e.target.checked}})};
}catch(err){stage.innerHTML='<div class="empty">3D viewer initialization failed: '+esc(err.message||String(err))+'<br><br>Check WebGL support and that the Three.js CDN is reachable.</div>';console.error('3D viewer initialization failed:',err)}
}

/**
 * Computes pixel-by-pixel diff visualization and metrics between two RGBA buffers.
 * @param {Uint8ClampedArray} dataA
 * @param {Uint8ClampedArray} dataB
 * @param {Uint8ClampedArray} out
 * @param {{mode:string, threshold:number, amp:number, blend:number, ignoreAlpha:boolean}} opts
 */
function computeImageDiff(dataA,dataB,out,opts){
 const {mode,threshold,amp,blend,ignoreAlpha}=opts;
 const total=Math.floor(dataA.length/4);
 const blendRatio=Math.max(0,Math.min(1,blend/100));
 let changed=0,sumAbs=0,sumSq=0,maxDelta=0;
 for(let i=0;i<total;i++){
  const p=i*4;
  const r1=dataA[p],g1=dataA[p+1],b1=dataA[p+2],a1=dataA[p+3];
  const r2=dataB[p],g2=dataB[p+1],b2=dataB[p+2],a2=dataB[p+3];
  const dr=Math.abs(r1-r2),dg=Math.abs(g1-g2),db=Math.abs(b1-b2);
  const da=ignoreAlpha?0:Math.abs(a1-a2);
  const maxC=Math.max(dr,dg,db,da);
  sumAbs+=dr+dg+db;
  sumSq+=dr*dr+dg*dg+db*db;
  if(maxC>maxDelta)maxDelta=maxC;
  if(maxC>threshold)changed++;
  if(mode==='highlight'){
   if(a1===0&&a2===0){out[p]=0;out[p+1]=0;out[p+2]=0;out[p+3]=0;continue}
   if(maxC>threshold){
    const t=Math.min(1,0.45+(maxC*amp/255)*0.55);
    out[p]=Math.round(r1*0.3*(1-t)+255*t);
    out[p+1]=Math.round(g1*0.3*(1-t)+45*t);
    out[p+2]=Math.round(b1*0.3*(1-t)+120*t);
    out[p+3]=255;
   }else{
    const luma=Math.round((r1*0.299+g1*0.587+b1*0.114)*0.38);
    out[p]=luma;out[p+1]=luma;out[p+2]=luma;out[p+3]=Math.max(a1,a2);
   }
  }else if(mode==='absolute'){
   if(dr===0&&dg===0&&db===0&&da>0){
    const v=Math.min(255,da*amp);
    out[p]=v;out[p+1]=v;out[p+2]=v;
   }else{
    out[p]=Math.min(255,dr*amp);
    out[p+1]=Math.min(255,dg*amp);
    out[p+2]=Math.min(255,db*amp);
   }
   out[p+3]=255;
  }else if(mode==='mask'){
   if(maxC>threshold){out[p]=255;out[p+1]=255;out[p+2]=255;out[p+3]=255;}
   else{out[p]=17;out[p+1]=17;out[p+2]=27;out[p+3]=255;}
  }else{
   const inv=1-blendRatio;
   out[p]=Math.round(r1*inv+r2*blendRatio);
   out[p+1]=Math.round(g1*inv+g2*blendRatio);
   out[p+2]=Math.round(b1*inv+b2*blendRatio);
   out[p+3]=Math.round(a1*inv+a2*blendRatio);
  }
 }
 const denom=Math.max(1,total*3);
 const mse=sumSq/denom;
 return{
  total,
  changed,
  pct:total?(changed/total)*100:0,
  mae:sumAbs/denom,
  maxDelta,
  psnr:mse===0?Infinity:10*Math.log10((255*255)/mse)
 };
}

function compareTool(){
 const p=$('#tool-panel');
 const ac=new AbortController();
 const sig=ac.signal;
 const state={
  a:null,b:null,activeSlot:'a',
  mode:'side',align:'fitA',
  split:50,swipeDir:'vertical',
  diffMode:'highlight',threshold:0,amp:4,blend:50,ignoreAlpha:false,
  checker:true,zoom:1,panX:0,panY:0,
  diffCache:null,diffRaf:0
 };
 let swipeObserver=null;

 const revoke=slot=>{if(state[slot]?.url)URL.revokeObjectURL(state[slot].url);state[slot]=null};
 activeToolCleanup=()=>{
  ac.abort();
  if(swipeObserver)swipeObserver.disconnect();
  cancelAnimationFrame(state.diffRaf);
  revoke('a');revoke('b');
 };

 p.innerHTML=`
  <div class="cmp-drop-grid">
   ${slotHtml('a','Image A (Before)')}
   ${slotHtml('b','Image B (After)')}
  </div>
  <input type="file" id="cmp-file-a" accept="image/*" multiple class="hidden">
  <input type="file" id="cmp-file-b" accept="image/*" multiple class="hidden">
  <div id="cmp-workspace"></div>
 `;

 function slotHtml(slot,label){
  return `<div class="cmp-drop" id="cmp-drop-${slot}" data-slot="${slot}" tabindex="0" role="button" aria-label="Load ${label}">
   <div class="cmp-thumb" id="cmp-thumb-${slot}">${slot.toUpperCase()}</div>
   <div class="cmp-drop-meta">
    <div class="cmp-drop-title" id="cmp-title-${slot}">${label}</div>
    <div class="cmp-drop-sub" id="cmp-sub-${slot}">Click, drop 1–2 files, or paste (Ctrl+V)</div>
   </div>
   <button type="button" class="cmp-clear-slot hidden" id="cmp-clear-${slot}" title="Remove image" aria-label="Remove ${label}">×</button>
  </div>`;
 }

 async function loadSlot(slot,file){
  if(!file||!file.type.startsWith('image/')){toast('Choose a valid image file');return}
  const url=URL.createObjectURL(file);
  const img=new Image();
  img.src=url;
  try{
   await img.decode();
  }catch{
   const ok=await new Promise(res=>{
    if(img.complete)res(img.naturalWidth>0);
    else{img.onload=()=>res(img.naturalWidth>0);img.onerror=()=>res(false)}
   });
   if(!ok){URL.revokeObjectURL(url);toast('Could not decode image: '+file.name);return}
  }
  if(!img.naturalWidth){URL.revokeObjectURL(url);toast('Image has zero dimensions: '+file.name);return}
  revoke(slot);
  state[slot]={file,url,img,name:file.name||'pasted-image.png',width:img.naturalWidth,height:img.naturalHeight,size:file.size};
  state.diffCache=null;
  updateSlotUI(slot);
  renderWorkspace();
 }

 async function handleFiles(slot,files){
  const imgs=[...files].filter(f=>f.type.startsWith('image/'));
  if(!imgs.length){toast('Drop an image file');return}
  if(imgs.length>=2){
   await Promise.all([loadSlot('a',imgs[0]),loadSlot('b',imgs[1])]);
  }else{
   await loadSlot(slot,imgs[0]);
  }
 }

 function updateSlotUI(slot){
  const item=state[slot],drop=$(`#cmp-drop-${slot}`),thumb=$(`#cmp-thumb-${slot}`),title=$(`#cmp-title-${slot}`),sub=$(`#cmp-sub-${slot}`),clr=$(`#cmp-clear-${slot}`);
  if(item){
   drop.classList.add('loaded');
   thumb.innerHTML=`<img src="${item.url}" alt="">`;
   title.textContent=item.name;
   sub.textContent=`${item.width} × ${item.height} · ${formatBytes(item.size)}`;
   clr.classList.remove('hidden');
  }else{
   drop.classList.remove('loaded');
   thumb.textContent=slot.toUpperCase();
   title.textContent=slot==='a'?'Image A (Before)':'Image B (After)';
   sub.textContent='Click, drop 1–2 files, or paste (Ctrl+V)';
   clr.classList.add('hidden');
  }
 }

 ['a','b'].forEach(slot=>{
  const drop=$(`#cmp-drop-${slot}`),input=$(`#cmp-file-${slot}`),clr=$(`#cmp-clear-${slot}`);
  drop.addEventListener('click',()=>{state.activeSlot=slot;input.click()});
  drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();state.activeSlot=slot;input.click()}});
  input.addEventListener('change',e=>{if(e.target.files.length)handleFiles(slot,e.target.files);input.value=''});
  clr.addEventListener('click',e=>{e.stopPropagation();revoke(slot);state.diffCache=null;updateSlotUI(slot);renderWorkspace()});
  drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag')});
  drop.addEventListener('dragleave',()=>drop.classList.remove('drag'));
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');if(e.dataTransfer?.files?.length)handleFiles(slot,e.dataTransfer.files)});
 });

 document.addEventListener('paste',e=>{
  if(currentTool!=='compare')return;
  const items=[...(e.clipboardData?.items||[])].filter(x=>x.type.startsWith('image/'));
  if(!items.length)return;
  const files=items.map(x=>x.getAsFile()).filter(Boolean);
  if(!files.length)return;
  e.preventDefault();
  const target=!state.a?'a':!state.b?'b':state.activeSlot||'b';
  handleFiles(target,files);
  toast(`Pasted into Image ${target.toUpperCase()}`);
 },{signal:sig});

 function resetView(){state.zoom=1;state.panX=0;state.panY=0;applyViewTransform()}
 function setZoom(next){
  state.zoom=Math.max(1,Math.min(8,Math.round(next*100)/100));
  if(state.zoom<=1.001){state.zoom=1;state.panX=0;state.panY=0}
  applyViewTransform();
  const lbl=$('#cmp-zoom-val');if(lbl)lbl.textContent=`${state.zoom.toFixed(state.zoom%1?1:0)}×`;
 }
 function applyViewTransform(){
  const t=`translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  $$('[data-zoom-target]').forEach(el=>{
   el.style.transform=t;
   el.style.imageRendering=state.zoom>=2.5?'pixelated':'';
  });
  $$('[data-pannable]').forEach(el=>el.classList.toggle('pannable',state.zoom>1));
 }

 function attachPanZoom(el){
  el.addEventListener('wheel',e=>{
   e.preventDefault();
   const factor=e.deltaY<0?1.18:1/1.18;
   setZoom(state.zoom*factor);
  },{passive:false});
  let dragging=false,sx=0,sy=0,ox=0,oy=0;
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0||state.zoom<=1)return;
   dragging=true;sx=e.clientX;sy=e.clientY;ox=state.panX;oy=state.panY;
   el.classList.add('panning');el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
   if(!dragging)return;
   const lim=Math.max(el.clientWidth,el.clientHeight)*state.zoom*0.6;
   state.panX=Math.max(-lim,Math.min(lim,ox+(e.clientX-sx)));
   state.panY=Math.max(-lim,Math.min(lim,oy+(e.clientY-sy)));
   applyViewTransform();
  });
  const end=()=>{dragging=false;el.classList.remove('panning')};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 }

 function renderWorkspace(){
  if(swipeObserver){swipeObserver.disconnect();swipeObserver=null}
  const ws=$('#cmp-workspace');
  if(!state.a&&!state.b){
   ws.innerHTML='<div class="empty">Load two images above to compare them side by side, with a swipe slider, or via pixel diff.</div>';
   return;
  }
  if(!state.a||!state.b){
   const loaded=state.a?{s:'A',d:state.a}:{s:'B',d:state.b};
   const missing=state.a?'B':'A';
   ws.innerHTML=`<div class="cmp-panel"><div class="cmp-panel-head"><span><strong>${loaded.s}</strong> · ${esc(loaded.d.name)}</span><span class="stat">${loaded.d.width} × ${loaded.d.height}</span></div><div class="cmp-viewport ${state.checker?'cmp-checker':''}"><img src="${loaded.d.url}" alt="Image ${loaded.s}"></div></div><p class="muted" style="margin-top:10px">Load Image ${missing} to start comparing.</p>`;
   return;
  }

  const mismatch=state.a.width!==state.b.width||state.a.height!==state.b.height;
  ws.innerHTML=`
   <div class="cmp-toolbar">
    <div class="cmp-tabs" role="tablist" aria-label="Comparison mode">
     <button type="button" class="cmp-tab ${state.mode==='side'?'active':''}" data-mode="side">Side by Side</button>
     <button type="button" class="cmp-tab ${state.mode==='swipe'?'active':''}" data-mode="swipe">Swipe</button>
     <button type="button" class="cmp-tab ${state.mode==='diff'?'active':''}" data-mode="diff">Diff</button>
    </div>
    <div class="cmp-controls">
     ${mismatch?`<span class="cmp-warn">Size mismatch: ${state.a.width}×${state.a.height} vs ${state.b.width}×${state.b.height}</span>`:''}
     <div class="cmp-inline-field">
      <button type="button" class="btn" id="cmp-zoom-out" title="Zoom out">−</button>
      <span class="stat" id="cmp-zoom-val" style="min-width:34px;text-align:center">${state.zoom.toFixed(state.zoom%1?1:0)}×</span>
      <button type="button" class="btn" id="cmp-zoom-in" title="Zoom in">+</button>
      <button type="button" class="btn" id="cmp-zoom-reset">Fit</button>
     </div>
     <label class="check"><input type="checkbox" id="cmp-checker" ${state.checker?'checked':''}> Checker</label>
     <button type="button" class="btn" id="cmp-swap">Swap A ↔ B</button>
     <button type="button" class="btn danger" id="cmp-clear-all">Clear</button>
    </div>
   </div>
   <div id="cmp-stage-area"></div>
  `;

  $$('[data-mode]',ws).forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;renderWorkspace()});
  $('#cmp-zoom-out').onclick=()=>setZoom(state.zoom/1.4);
  $('#cmp-zoom-in').onclick=()=>setZoom(state.zoom*1.4);
  $('#cmp-zoom-reset').onclick=resetView;
  $('#cmp-checker').onchange=e=>{state.checker=e.target.checked;$$('.cmp-stage-bg').forEach(el=>el.classList.toggle('cmp-checker',state.checker))};
  $('#cmp-swap').onclick=()=>{[state.a,state.b]=[state.b,state.a];state.diffCache=null;updateSlotUI('a');updateSlotUI('b');renderWorkspace()};
  $('#cmp-clear-all').onclick=()=>{revoke('a');revoke('b');state.diffCache=null;state.zoom=1;state.panX=0;state.panY=0;updateSlotUI('a');updateSlotUI('b');renderWorkspace()};

  if(state.mode==='side')renderSide();
  else if(state.mode==='swipe')renderSwipe();
  else renderDiff();
 }

 function alignOptionsHtml(){
  return `<label class="cmp-inline-field">Align
   <select class="input" id="cmp-align">
    <option value="fitA" ${state.align==='fitA'?'selected':''}>Scale B to A</option>
    <option value="contain" ${state.align==='contain'?'selected':''}>Contain (centered)</option>
    <option value="native" ${state.align==='native'?'selected':''}>Native 1:1 (top-left)</option>
   </select>
  </label>`;
 }

 function renderSide(){
  const area=$('#cmp-stage-area');
  const bg=state.checker?'cmp-checker':'';
  area.innerHTML=`
   <div class="cmp-side-grid">
    <div class="cmp-panel">
     <div class="cmp-panel-head"><span><strong>A</strong> · ${esc(state.a.name)}</span><span class="stat">${state.a.width} × ${state.a.height}</span></div>
     <div class="cmp-viewport cmp-stage-bg ${bg}" data-pannable><img src="${state.a.url}" alt="Image A" data-zoom-target></div>
    </div>
    <div class="cmp-panel">
     <div class="cmp-panel-head"><span><strong>B</strong> · ${esc(state.b.name)}</span><span class="stat">${state.b.width} × ${state.b.height}</span></div>
     <div class="cmp-viewport cmp-stage-bg ${bg}" data-pannable><img src="${state.b.url}" alt="Image B" data-zoom-target></div>
    </div>
   </div>
   <p class="muted" style="margin-top:10px">Scroll to zoom both panels in sync; drag when zoomed to pan together.</p>
  `;
  $$('[data-pannable]',area).forEach(attachPanZoom);
  applyViewTransform();
 }

 function renderSwipe(){
  const area=$('#cmp-stage-area');
  const bg=state.checker?'cmp-checker':'';
  area.innerHTML=`
   <div class="cmp-subbar">
    <label class="cmp-inline-field">Direction
     <select class="input" id="cmp-swipe-dir">
      <option value="vertical" ${state.swipeDir==='vertical'?'selected':''}>Vertical</option>
      <option value="horizontal" ${state.swipeDir==='horizontal'?'selected':''}>Horizontal</option>
     </select>
    </label>
    <label class="cmp-inline-field">Split
     <input type="range" id="cmp-split-range" min="0" max="100" step="0.5" value="${state.split}">
     <span class="stat" id="cmp-split-val" style="min-width:42px">${Math.round(state.split)}%</span>
    </label>
    <button type="button" class="btn" id="cmp-split-center">50%</button>
    ${alignOptionsHtml()}
   </div>
   <div class="cmp-swipe-wrap cmp-stage-bg ${bg}" id="cmp-swipe-wrap" tabindex="0">
    <div class="cmp-swipe-box" id="cmp-swipe-box" data-pannable>
     <div class="cmp-swipe-layer"><img id="cmp-swipe-b" src="${state.b.url}" alt="Image B" data-zoom-target></div>
     <div class="cmp-swipe-layer" id="cmp-swipe-top"><img id="cmp-swipe-a" src="${state.a.url}" alt="Image A" data-zoom-target></div>
     <span class="cmp-badge left">A · ${state.a.width}×${state.a.height}</span>
     <span class="cmp-badge right">B · ${state.b.width}×${state.b.height}</span>
     <div class="cmp-divider ${state.swipeDir}" id="cmp-divider" role="slider" aria-label="Swipe position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(state.split)}">
      <div class="cmp-handle" title="Drag to compare">${state.swipeDir==='vertical'?'⇆':'⇕'}</div>
     </div>
    </div>
   </div>
   <p class="muted" style="margin-top:10px">Drag the handle (or use arrow keys) to swipe. Scroll to zoom; drag the image when zoomed to pan.</p>
  `;

  const wrap=$('#cmp-swipe-wrap'),box=$('#cmp-swipe-box'),topLayer=$('#cmp-swipe-top'),div=$('#cmp-divider'),imgA=$('#cmp-swipe-a'),imgB=$('#cmp-swipe-b');

  function layoutSwipeBox(){
   const w=Math.max(120,wrap.clientWidth-16),h=Math.max(120,wrap.clientHeight-16);
   const refW=state.align==='fitA'?state.a.width:Math.max(state.a.width,state.b.width);
   const refH=state.align==='fitA'?state.a.height:Math.max(state.a.height,state.b.height);
   const s=Math.min(w/refW,h/refH);
   box.style.width=Math.max(1,Math.round(refW*s))+'px';
   box.style.height=Math.max(1,Math.round(refH*s))+'px';
   if(state.align==='fitA'){
    imgA.style.cssText='left:0;top:0;width:100%;height:100%;object-fit:fill';
    imgB.style.cssText='left:0;top:0;width:100%;height:100%;object-fit:fill';
   }else if(state.align==='contain'){
    imgA.style.cssText='left:0;top:0;width:100%;height:100%;object-fit:contain';
    imgB.style.cssText='left:0;top:0;width:100%;height:100%;object-fit:contain';
   }else{
    imgA.style.cssText=`left:0;top:0;width:${(state.a.width/refW)*100}%;height:${(state.a.height/refH)*100}%;object-fit:fill`;
    imgB.style.cssText=`left:0;top:0;width:${(state.b.width/refW)*100}%;height:${(state.b.height/refH)*100}%;object-fit:fill`;
   }
   applyViewTransform();
  }

  function applySplit(val){
   state.split=Math.max(0,Math.min(100,val));
   const pct=state.split;
   if(state.swipeDir==='vertical'){
    topLayer.style.clipPath=`inset(0 ${100-pct}% 0 0)`;
    div.style.left=pct+'%';div.style.top='0';
   }else{
    topLayer.style.clipPath=`inset(0 0 ${100-pct}% 0)`;
    div.style.top=pct+'%';div.style.left='0';
   }
   div.setAttribute('aria-valuenow',String(Math.round(pct)));
   $('#cmp-split-range').value=String(pct);
   $('#cmp-split-val').textContent=Math.round(pct)+'%';
  }

  const updateFromPointer=e=>{
   const r=box.getBoundingClientRect();
   const pct=state.swipeDir==='vertical'?(e.clientX-r.left)/Math.max(1,r.width)*100:(e.clientY-r.top)/Math.max(1,r.height)*100;
   applySplit(pct);
  };

  let dragMode=null,sx=0,sy=0,ox=0,oy=0;
  box.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   const onHandle=!!e.target.closest('#cmp-divider');
   if(onHandle||state.zoom<=1){
    dragMode='swipe';
    updateFromPointer(e);
   }else{
    dragMode='pan';
    sx=e.clientX;sy=e.clientY;ox=state.panX;oy=state.panY;
   }
   box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove',e=>{
   if(dragMode==='swipe')updateFromPointer(e);
   else if(dragMode==='pan'){
    const lim=Math.max(box.clientWidth,box.clientHeight)*state.zoom*0.6;
    state.panX=Math.max(-lim,Math.min(lim,ox+(e.clientX-sx)));
    state.panY=Math.max(-lim,Math.min(lim,oy+(e.clientY-sy)));
    applyViewTransform();
   }
  });
  const endDrag=()=>{dragMode=null};
  box.addEventListener('pointerup',endDrag);box.addEventListener('pointercancel',endDrag);
  wrap.addEventListener('wheel',e=>{e.preventDefault();setZoom(state.zoom*(e.deltaY<0?1.18:1/1.18))},{passive:false});
  wrap.addEventListener('keydown',e=>{
   const step=e.shiftKey?5:1;
   if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();applySplit(state.split-step)}
   else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();applySplit(state.split+step)}
  });

  $('#cmp-swipe-dir').onchange=e=>{state.swipeDir=e.target.value;renderWorkspace()};
  $('#cmp-split-range').oninput=e=>applySplit(+e.target.value);
  $('#cmp-split-center').onclick=()=>applySplit(50);
  $('#cmp-align').onchange=e=>{state.align=e.target.value;state.diffCache=null;layoutSwipeBox()};

  swipeObserver=new ResizeObserver(layoutSwipeBox);
  swipeObserver.observe(wrap);
  layoutSwipeBox();
  applySplit(state.split);
 }

 function ensureDiffCache(){
  const key=`${state.a.url}|${state.b.url}|${state.align}`;
  if(state.diffCache&&state.diffCache.key===key)return state.diffCache;
  const MAX_DIM=4096;
  const rawW=state.align==='fitA'?state.a.width:Math.max(state.a.width,state.b.width);
  const rawH=state.align==='fitA'?state.a.height:Math.max(state.a.height,state.b.height);
  const s=Math.min(1,MAX_DIM/Math.max(rawW,rawH));
  const w=Math.max(1,Math.round(rawW*s)),h=Math.max(1,Math.round(rawH*s));
  const scaled=s<1;

  const drawAligned=item=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const ctx=c.getContext('2d',{willReadFrequently:true});
   if(state.align==='fitA'){
    ctx.drawImage(item.img,0,0,w,h);
   }else if(state.align==='contain'){
    const r=Math.min(w/item.width,h/item.height);
    const dw=item.width*r,dh=item.height*r;
    ctx.drawImage(item.img,(w-dw)/2,(h-dh)/2,dw,dh);
   }else{
    ctx.drawImage(item.img,0,0,item.width*s,item.height*s);
   }
   return ctx.getImageData(0,0,w,h).data;
  };

  const dataA=drawAligned(state.a),dataB=drawAligned(state.b);
  state.diffCache={key,w,h,scaled,dataA,dataB,outImgData:new ImageData(w,h)};
  return state.diffCache;
 }

 function renderDiff(){
  const area=$('#cmp-stage-area');
  const bg=state.checker?'cmp-checker':'';
  const showThresh=state.diffMode==='highlight'||state.diffMode==='mask';
  const showAmp=state.diffMode==='highlight'||state.diffMode==='absolute';
  const showBlend=state.diffMode==='onion';

  area.innerHTML=`
   <div class="cmp-subbar">
    <label class="cmp-inline-field">Diff style
     <select class="input" id="cmp-diff-mode">
      <option value="highlight" ${state.diffMode==='highlight'?'selected':''}>Highlight</option>
      <option value="absolute" ${state.diffMode==='absolute'?'selected':''}>Absolute diff</option>
      <option value="mask" ${state.diffMode==='mask'?'selected':''}>Threshold mask</option>
      <option value="onion" ${state.diffMode==='onion'?'selected':''}>Onion skin</option>
     </select>
    </label>
    ${alignOptionsHtml()}
    ${showThresh?`<label class="cmp-inline-field">Threshold <input type="range" id="cmp-thresh" min="0" max="100" value="${state.threshold}"><span class="stat" id="cmp-thresh-val" style="min-width:26px">${state.threshold}</span></label>`:''}
    ${showAmp?`<label class="cmp-inline-field">Gain <input type="range" id="cmp-amp" min="1" max="16" value="${state.amp}"><span class="stat" id="cmp-amp-val" style="min-width:26px">${state.amp}×</span></label>`:''}
    ${showBlend?`<label class="cmp-inline-field">Blend <input type="range" id="cmp-blend" min="0" max="100" value="${state.blend}"><span class="stat" id="cmp-blend-val" style="min-width:34px">${state.blend}%</span></label>`:''}
    ${state.diffMode!=='onion'?`<label class="check"><input type="checkbox" id="cmp-ignore-alpha" ${state.ignoreAlpha?'checked':''}> Ignore alpha</label>`:''}
    <button type="button" class="btn primary" id="cmp-diff-download" style="margin-left:auto">Download Diff PNG</button>
   </div>
   <div class="cmp-panel">
    <div class="cmp-viewport cmp-stage-bg ${bg}" id="cmp-diff-viewport" data-pannable>
     <canvas id="cmp-diff-canvas" data-zoom-target></canvas>
     <span class="cmp-badge left" id="cmp-diff-badge"></span>
    </div>
   </div>
   <div class="cmp-stats" id="cmp-stats"></div>
  `;

  const canvas=$('#cmp-diff-canvas'),ctx=canvas.getContext('2d');
  attachPanZoom($('#cmp-diff-viewport'));
  applyViewTransform();

  function paintDiff(){
   const cache=ensureDiffCache();
   if(canvas.width!==cache.w||canvas.height!==cache.h){canvas.width=cache.w;canvas.height=cache.h}
   const stats=computeImageDiff(cache.dataA,cache.dataB,cache.outImgData.data,{
    mode:state.diffMode,threshold:state.threshold,amp:state.amp,blend:state.blend,ignoreAlpha:state.ignoreAlpha
   });
   ctx.putImageData(cache.outImgData,0,0);
   const modeLabel={highlight:'Highlight',absolute:'Absolute',mask:'Mask',onion:'Onion Skin'}[state.diffMode];
   $('#cmp-diff-badge').textContent=`${modeLabel} · ${cache.w}×${cache.h}${cache.scaled?' (scaled)':''}`;
   const identical=stats.changed===0;
   const psnrTxt=stats.psnr===Infinity?'∞ dB':stats.psnr.toFixed(2)+' dB';
   $('#cmp-stats').innerHTML=`
    <div class="cmp-stat ${identical?'ok':''}">Changed: <strong>${stats.changed.toLocaleString()} / ${stats.total.toLocaleString()} (${stats.pct.toFixed(2)}%)</strong></div>
    <div class="cmp-stat">Mean Δ: <strong>${stats.mae.toFixed(2)} / 255</strong></div>
    <div class="cmp-stat">Max Δ: <strong>${stats.maxDelta}</strong></div>
    <div class="cmp-stat ${identical?'ok':''}">PSNR: <strong>${psnrTxt}</strong></div>
   `;
  }

  const schedulePaint=()=>{cancelAnimationFrame(state.diffRaf);state.diffRaf=requestAnimationFrame(paintDiff)};

  $('#cmp-diff-mode').onchange=e=>{state.diffMode=e.target.value;renderDiff()};
  $('#cmp-align').onchange=e=>{state.align=e.target.value;state.diffCache=null;paintDiff()};
  if($('#cmp-thresh'))$('#cmp-thresh').oninput=e=>{state.threshold=+e.target.value;$('#cmp-thresh-val').textContent=state.threshold;schedulePaint()};
  if($('#cmp-amp'))$('#cmp-amp').oninput=e=>{state.amp=+e.target.value;$('#cmp-amp-val').textContent=state.amp+'×';schedulePaint()};
  if($('#cmp-blend'))$('#cmp-blend').oninput=e=>{state.blend=+e.target.value;$('#cmp-blend-val').textContent=state.blend+'%';schedulePaint()};
  if($('#cmp-ignore-alpha'))$('#cmp-ignore-alpha').onchange=e=>{state.ignoreAlpha=e.target.checked;paintDiff()};
  $('#cmp-diff-download').onclick=()=>canvas.toBlob(b=>{if(b)download(b,'image-diff.png');else toast('Could not export diff')});

  paintDiff();
 }

 if(pendingCompare){
  const handoff=pendingCompare;pendingCompare=null;
  if(handoff.mode)state.mode=handoff.mode;
  Promise.all([
   handoff.a?loadSlot('a',handoff.a):Promise.resolve(),
   handoff.b?loadSlot('b',handoff.b):Promise.resolve()
  ]);
 }else{
  renderWorkspace();
 }
}

const W2X_BASE='https://cdn.jsdelivr.net/gh/nagadomi/waifu2x@master/models';
const W2X_TFJS_URL='https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js';
let w2xTfPromise=null;
const w2xModelCache=new Map();

function w2xLoadTf(){
 if(window.tf)return Promise.resolve(window.tf);
 if(w2xTfPromise)return w2xTfPromise;
 w2xTfPromise=new Promise((res,rej)=>{
  const s=document.createElement('script');
  s.src=W2X_TFJS_URL;
  s.onload=async()=>{
   try{await window.tf.ready();res(window.tf)}catch(e){w2xTfPromise=null;rej(e)}
  };
  s.onerror=()=>{w2xTfPromise=null;rej(new Error('Failed to load TensorFlow.js from CDN'))};
  document.head.append(s);
 });
 return w2xTfPromise;
}

/**
 * Returns the ordered model pass list for the requested Waifu2x configuration.
 * @param {{arch:string, style:string, scale:number, denoise:string}} opts
 */
function w2xGetPassPlan(opts){
 const {arch,style,scale,denoise}=opts;
 const prefix=denoise==='none'?'':`noise${denoise}_`;
 if(scale===1){
  if(denoise==='none')return [];
  return [{url:`${W2X_BASE}/vgg_7/${style}/noise${denoise}_model.json`,label:`vgg_7 ${style} denoise ${denoise}`}];
 }
 const pass1=[];
 if(arch==='upconv_7'){
  pass1.push({url:`${W2X_BASE}/upconv_7/${style}/${prefix}scale2.0x_model.json`,label:`upconv_7 ${style} ${denoise==='none'?'2×':`denoise ${denoise} + 2×`}`});
 }else{
  if(denoise!=='none')pass1.push({url:`${W2X_BASE}/vgg_7/${style}/noise${denoise}_model.json`,label:`vgg_7 ${style} denoise ${denoise}`});
  pass1.push({url:`${W2X_BASE}/vgg_7/${style}/scale2.0x_model.json`,label:`vgg_7 ${style} 2×`});
 }
 if(scale===4){
  pass1.push({url:`${W2X_BASE}/${arch}/${style}/scale2.0x_model.json`,label:`${arch} ${style} 2× (pass 2)`});
 }
 return pass1;
}

function w2xBuildModel(tf,jsonLayers){
 const cfg=jsonLayers[0]?.model_config||{};
 const scale=cfg.scale_factor||1;
 const offset=cfg.offset||7;
 const layers=jsonLayers.map(l=>{
  const bias=tf.tensor1d(Float32Array.from(l.bias));
  if(l.class_name==='nn.SpatialConvolutionMM'){
   const nOut=l.nOutputPlane,nIn=l.nInputPlane,kH=l.kH,kW=l.kW;
   const buf=new Float32Array(kH*kW*nIn*nOut);
   for(let o=0;o<nOut;o++){
    const wo=l.weight[o];
    for(let i=0;i<nIn;i++){
     const woi=wo[i];
     for(let y=0;y<kH;y++){
      const row=woi[y];
      for(let x=0;x<kW;x++)buf[((y*kW+x)*nIn+i)*nOut+o]=row[x];
     }
    }
   }
   return{type:'conv',kernel:tf.tensor4d(buf,[kH,kW,nIn,nOut]),bias};
  }
  if(l.class_name==='nn.SpatialFullConvolution'){
   const nIn=l.nInputPlane,nOut=l.nOutputPlane,kH=l.kH,kW=l.kW;
   const buf=new Float32Array(kH*kW*nOut*nIn);
   for(let i=0;i<nIn;i++){
    const wi=l.weight[i];
    for(let o=0;o<nOut;o++){
     const wio=wi[o];
     for(let y=0;y<kH;y++){
      const row=wio[y];
      for(let x=0;x<kW;x++)buf[((y*kW+x)*nOut+o)*nIn+i]=row[x];
     }
    }
   }
   return{type:'deconv',kernel:tf.tensor4d(buf,[kH,kW,nOut,nIn]),bias,kH,kW,nOut,dH:l.dH||2,dW:l.dW||2,padH:l.padH??3,padW:l.padW??3};
  }
  throw new Error('Unsupported Waifu2x layer: '+l.class_name);
 });
 return{scale,offset,pad:Math.round(offset/scale),layers};
}

async function w2xLoadModel(tf,url,signal,onProgress){
 if(w2xModelCache.has(url)){
  const cached=w2xModelCache.get(url);
  w2xModelCache.delete(url);w2xModelCache.set(url,cached);
  return cached;
 }
 let res=await fetch(url,{signal});
 if(!res.ok&&url.startsWith(W2X_BASE)){
  const rawUrl=url.replace('https://cdn.jsdelivr.net/gh/nagadomi/waifu2x@master/','https://raw.githubusercontent.com/nagadomi/waifu2x/master/');
  res=await fetch(rawUrl,{signal});
 }
 if(!res.ok)throw new Error(`Model download failed (HTTP ${res.status})`);
 let json;
 if(res.body?.getReader){
  const total=+res.headers.get('content-length')||0;
  const reader=res.body.getReader(),chunks=[];
  let received=0;
  while(true){
   const{done,value}=await reader.read();
   if(done)break;
   chunks.push(value);received+=value.byteLength;
   onProgress?.(received,total);
  }
  const merged=new Uint8Array(received);
  let pos=0;for(const c of chunks){merged.set(c,pos);pos+=c.byteLength}
  json=JSON.parse(new TextDecoder().decode(merged));
 }else{
  json=await res.json();
 }
 const compiled=w2xBuildModel(tf,json);
 if(w2xModelCache.size>=2){
  const oldestKey=w2xModelCache.keys().next().value;
  const old=w2xModelCache.get(oldestKey);
  old?.layers?.forEach(l=>{l.kernel.dispose();l.bias.dispose()});
  w2xModelCache.delete(oldestKey);
 }
 w2xModelCache.set(url,compiled);
 return compiled;
}

function w2xBuildTileInput(rgb,w,h,x0,y0,tw,th,pad){
 const pw=tw+2*pad,ph=th+2*pad;
 const buf=new Float32Array(ph*pw*3);
 for(let dy=0;dy<ph;dy++){
  const sy=Math.max(0,Math.min(h-1,y0+dy-pad));
  for(let dx=0;dx<pw;dx++){
   const sx=Math.max(0,Math.min(w-1,x0+dx-pad));
   const src=(sy*w+sx)*3,dst=(dy*pw+dx)*3;
   buf[dst]=rgb[src];buf[dst+1]=rgb[src+1];buf[dst+2]=rgb[src+2];
  }
 }
 return{buf,pw,ph};
}

async function w2xRunTile(tf,model,tileBuf,ph,pw){
 const outTensor=tf.tidy(()=>{
  let x=tf.tensor4d(tileBuf,[1,ph,pw,3]);
  const n=model.layers.length;
  for(let i=0;i<n;i++){
   const l=model.layers[i];
   if(l.type==='conv'){
    x=tf.add(tf.conv2d(x,l.kernel,1,'valid'),l.bias);
   }else{
    const curH=x.shape[1],curW=x.shape[2];
    const fullH=(curH-1)*l.dH+l.kH,fullW=(curW-1)*l.dW+l.kW;
    x=tf.conv2dTranspose(x,l.kernel,[1,fullH,fullW,l.nOut],[l.dH,l.dW],'valid');
    x=tf.slice(x,[0,l.padH,l.padW,0],[1,fullH-2*l.padH,fullW-2*l.padW,l.nOut]);
    x=tf.add(x,l.bias);
   }
   if(i<n-1)x=tf.leakyRelu(x,0.1);
  }
  return tf.clipByValue(x,0,1);
 });
 try{return await outTensor.data()}
 finally{outTensor.dispose()}
}

function waifu2xTool(){
 const p=$('#tool-panel');
 const ac=new AbortController();
 const state={
  file:null,imgUrl:null,img:null,name:'',width:0,height:0,size:0,
  arch:'upconv_7',style:'art',scale:2,denoise:'1',tile:128,format:'image/png',
  running:false,runAbort:null,done:false,resultBlob:null
 };

 const revokeImg=()=>{if(state.imgUrl){URL.revokeObjectURL(state.imgUrl);state.imgUrl=null}};

 activeToolCleanup=()=>{
  ac.abort();
  state.runAbort?.abort();
  revokeImg();
 };

 p.innerHTML=`
  <div class="w2x-grid">
   <div class="w2x-sidebar">
    <div class="cmp-drop" id="w2x-drop" tabindex="0" role="button" aria-label="Choose image to upscale">
     <div class="cmp-thumb" id="w2x-thumb">IMG</div>
     <div class="cmp-drop-meta">
      <div class="cmp-drop-title" id="w2x-drop-title">Choose an image</div>
      <div class="cmp-drop-sub" id="w2x-drop-sub">Click, drop, or paste (Ctrl+V)</div>
     </div>
     <button type="button" class="cmp-clear-slot hidden" id="w2x-clear" title="Remove image" aria-label="Remove image">×</button>
    </div>
    <input type="file" id="w2x-file" accept="image/*" class="hidden">

    <div class="row">
     ${field('Style',`<select class="input" id="w2x-style"><option value="art" selected>Artwork / Anime</option><option value="photo">Photo</option></select>`)}
     ${field('Scale',`<select class="input" id="w2x-scale"><option value="1">1× (Denoise)</option><option value="2" selected>2×</option><option value="4">4×</option></select>`)}
    </div>
    <div class="row">
     ${field('Denoise',`<select class="input" id="w2x-denoise"><option value="none">None</option><option value="0">Low (0)</option><option value="1" selected>Medium (1)</option><option value="2">High (2)</option><option value="3">Highest (3)</option></select>`)}
     ${field('Model',`<select class="input" id="w2x-arch"><option value="upconv_7" selected>Quality (upconv_7)</option><option value="vgg_7">Fast (vgg_7)</option></select>`)}
    </div>
    <div class="row">
     ${field('Tile size',`<select class="input" id="w2x-tile"><option value="64">64 px (safe)</option><option value="128" selected>128 px</option><option value="256">256 px (fast)</option></select>`)}
     ${field('Export',`<select class="input" id="w2x-format"><option value="image/png" selected>PNG</option><option value="image/webp">WebP</option><option value="image/jpeg">JPEG</option></select>`)}
    </div>

    <div id="w2x-target-info" class="stat">Select an image to begin.</div>

    <div class="actions" style="margin-top:4px">
     <button type="button" class="btn primary" id="w2x-run" disabled style="flex:1">Upscale image</button>
     <button type="button" class="btn danger hidden" id="w2x-cancel">Cancel</button>
    </div>

    <div class="w2x-progress hidden" id="w2x-progress">
     <div class="w2x-progress-head"><span id="w2x-status">Preparing…</span><span id="w2x-pct">0%</span></div>
     <div class="w2x-bar"><div class="w2x-bar-fill" id="w2x-bar"></div></div>
    </div>

    <p class="muted">Runs 100% locally in your browser using TensorFlow.js (WebGL GPU) and official MIT Waifu2x weights (~5.5–10.6 MB, cached by browser after first load).</p>
   </div>

   <div id="w2x-main">
    <div class="w2x-stage-head">
     <span class="stat" id="w2x-stage-label">Output preview</span>
     <div class="actions" style="margin-top:0">
      <button type="button" class="btn" id="w2x-send-compare" disabled>Send to Compare →</button>
      <button type="button" class="btn" id="w2x-copy" disabled>Copy PNG</button>
      <button type="button" class="btn primary" id="w2x-download" disabled>Download</button>
     </div>
    </div>
    <div id="w2x-result-box" class="w2x-stage cmp-checker">
     <div class="empty" id="w2x-empty">Your upscaled image will stream here tile by tile.</div>
     <canvas id="w2x-canvas" class="hidden"></canvas>
    </div>
    <div class="cmp-stats" id="w2x-stats"></div>
   </div>
  </div>
 `;

 const drop=$('#w2x-drop'),fileIn=$('#w2x-file'),canvas=$('#w2x-canvas'),ctx=canvas.getContext('2d');

 function syncTargetInfo(){
  const info=$('#w2x-target-info');
  if(!state.img){info.textContent='Select an image to begin.';info.className='stat';return}
  const ow=state.width*state.scale,oh=state.height*state.scale;
  const warn=Math.max(ow,oh)>4096?' · large output (tiled)':'';
  info.textContent=`${state.width}×${state.height} → ${ow}×${oh}${warn}`;
  info.className=Math.max(ow,oh)>4096?'cmp-warn':'stat';
 }

 function syncControls(){
  if(state.scale===1&&state.denoise==='none'){
   state.denoise='1';$('#w2x-denoise').value='1';
  }
  const noneOpt=$('#w2x-denoise option[value="none"]');
  if(noneOpt)noneOpt.disabled=state.scale===1;
  $('#w2x-arch').disabled=state.scale===1;
  $('#w2x-run').disabled=!state.img||state.running;
  $('#w2x-cancel').classList.toggle('hidden',!state.running);
  $('#w2x-download').disabled=!state.done||state.running;
  $('#w2x-send-compare').disabled=!state.done||state.running;
  $('#w2x-copy').disabled=!state.done||state.running||!navigator.clipboard?.write||typeof ClipboardItem==='undefined';
  syncTargetInfo();
 }

 async function loadImage(file){
  if(!file||!file.type.startsWith('image/')){toast('Choose a valid image file');return}
  if(state.running)state.runAbort?.abort();
  const url=URL.createObjectURL(file);
  const img=new Image();
  img.src=url;
  try{await img.decode()}catch{
   const ok=await new Promise(res=>{
    if(img.complete)res(img.naturalWidth>0);
    else{img.onload=()=>res(img.naturalWidth>0);img.onerror=()=>res(false)}
   });
   if(!ok){URL.revokeObjectURL(url);toast('Could not decode image');return}
  }
  if(!img.naturalWidth){URL.revokeObjectURL(url);toast('Image has zero dimensions');return}
  revokeImg();
  state.file=file;state.imgUrl=url;state.img=img;state.name=file.name||'pasted-image.png';
  state.width=img.naturalWidth;state.height=img.naturalHeight;state.size=file.size;
  state.done=false;state.resultBlob=null;
  drop.classList.add('loaded');
  $('#w2x-thumb').innerHTML=`<img src="${url}" alt="">`;
  $('#w2x-drop-title').textContent=state.name;
  $('#w2x-drop-sub').textContent=`${state.width} × ${state.height} · ${formatBytes(state.size)}`;
  $('#w2x-clear').classList.remove('hidden');
  canvas.width=state.width;canvas.height=state.height;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0);
  canvas.classList.remove('hidden');
  $('#w2x-empty').classList.add('hidden');
  $('#w2x-stage-label').textContent=`Input preview · ${state.width} × ${state.height}`;
  $('#w2x-stats').innerHTML='';
  syncControls();
 }

 function clearImage(){
  if(state.running)state.runAbort?.abort();
  revokeImg();
  state.file=null;state.img=null;state.done=false;state.resultBlob=null;
  drop.classList.remove('loaded');
  $('#w2x-thumb').textContent='IMG';
  $('#w2x-drop-title').textContent='Choose an image';
  $('#w2x-drop-sub').textContent='Click, drop, or paste (Ctrl+V)';
  $('#w2x-clear').classList.add('hidden');
  canvas.classList.add('hidden');
  $('#w2x-empty').classList.remove('hidden');
  $('#w2x-progress').classList.add('hidden');
  $('#w2x-stage-label').textContent='Output preview';
  $('#w2x-stats').innerHTML='';
  syncControls();
 }

 function setProgress(text,pct){
  $('#w2x-progress').classList.remove('hidden');
  $('#w2x-status').textContent=text;
  const pVal=Math.max(0,Math.min(100,Math.round(pct)));
  $('#w2x-pct').textContent=pVal+'%';
  $('#w2x-bar').style.width=pVal+'%';
 }

 async function runUpscale(){
  if(!state.img||state.running)return;
  const plan=w2xGetPassPlan({arch:state.arch,style:state.style,scale:state.scale,denoise:state.denoise});
  if(!plan.length){toast('Select a scale or denoise level');return}

  state.running=true;state.done=false;state.resultBlob=null;
  const runAc=new AbortController();
  state.runAbort=runAc;
  const runSig=runAc.signal;
  syncControls();
  const t0=performance.now();

  try{
   setProgress('Loading TensorFlow.js runtime…',2);
   const tf=await w2xLoadTf();
   if(runSig.aborted)throw new DOMException('Aborted','AbortError');

   // Extract source RGBA -> RGB float [0,1] + detect alpha
   const srcW=state.width,srcH=state.height;
   const srcCanvas=document.createElement('canvas');srcCanvas.width=srcW;srcCanvas.height=srcH;
   const srcCtx=srcCanvas.getContext('2d',{willReadFrequently:true});
   srcCtx.drawImage(state.img,0,0);
   const srcRgba=srcCtx.getImageData(0,0,srcW,srcH).data;

   let curW=srcW,curH=srcH;
   let curRgb=new Float32Array(curW*curH*3);
   let hasAlpha=false;
   for(let i=0;i<curW*curH;i++){
    const s=i*4,d=i*3;
    curRgb[d]=srcRgba[s]/255;
    curRgb[d+1]=srcRgba[s+1]/255;
    curRgb[d+2]=srcRgba[s+2]/255;
    if(srcRgba[s+3]<255)hasAlpha=true;
   }

   const finalW=srcW*state.scale,finalH=srcH*state.scale;
   let alphaFull=null;
   if(hasAlpha){
    const aCan=document.createElement('canvas');aCan.width=finalW;aCan.height=finalH;
    const aCtx=aCan.getContext('2d',{willReadFrequently:true});
    aCtx.imageSmoothingEnabled=true;aCtx.imageSmoothingQuality='high';
    aCtx.drawImage(srcCanvas,0,0,finalW,finalH);
    alphaFull=aCtx.getImageData(0,0,finalW,finalH).data;
   }

   // Prepare output canvas with initial preview so user sees tiles sharpen live
   canvas.width=finalW;canvas.height=finalH;
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(srcCanvas,0,0,finalW,finalH);
   canvas.classList.remove('hidden');
   $('#w2x-empty').classList.add('hidden');

   const tileSize=state.tile;
   let totalTilesProcessed=0;

   for(let pIdx=0;pIdx<plan.length;pIdx++){
    const pass=plan[pIdx];
    const passBasePct=(pIdx/plan.length)*100;
    const passSpanPct=100/plan.length;
    const isFinalPass=pIdx===plan.length-1;

    setProgress(`Pass ${pIdx+1}/${plan.length}: fetching ${pass.label}…`,passBasePct+passSpanPct*0.05);
    const model=await w2xLoadModel(tf,pass.url,runSig,(got,tot)=>{
     const mb=(got/1048576).toFixed(1),totMb=tot?(tot/1048576).toFixed(1):'?';
     const frac=tot?got/tot:0.5;
     setProgress(`Downloading ${pass.label} (${mb}/${totMb} MB)…`,passBasePct+passSpanPct*(0.05+0.15*frac));
    });
    if(runSig.aborted)throw new DOMException('Aborted','AbortError');

    const outW=curW*model.scale,outH=curH*model.scale;
    const nextRgb=isFinalPass?null:new Float32Array(outW*outH*3);
    const cols=Math.ceil(curW/tileSize),rows=Math.ceil(curH/tileSize),totalTiles=cols*rows;
    let tileDone=0;

    for(let ty=0;ty<rows;ty++){
     const y0=ty*tileSize,th=Math.min(tileSize,curH-y0);
     for(let tx=0;tx<cols;tx++){
      if(runSig.aborted)throw new DOMException('Aborted','AbortError');
      const x0=tx*tileSize,tw=Math.min(tileSize,curW-x0);
      const{buf,pw,ph}=w2xBuildTileInput(curRgb,curW,curH,x0,y0,tw,th,model.pad);
      const outTile=await w2xRunTile(tf,model,buf,ph,pw);
      const ow=tw*model.scale,oh=th*model.scale,ox=x0*model.scale,oy=y0*model.scale;

      if(isFinalPass){
       const imgData=ctx.createImageData(ow,oh);
       const dst=imgData.data;
       for(let y=0;y<oh;y++){
        const fy=oy+y;
        for(let x=0;x<ow;x++){
         const s=(y*ow+x)*3,d=(y*ow+x)*4;
         dst[d]=Math.round(outTile[s]*255);
         dst[d+1]=Math.round(outTile[s+1]*255);
         dst[d+2]=Math.round(outTile[s+2]*255);
         dst[d+3]=alphaFull?alphaFull[(fy*finalW+(ox+x))*4+3]:255;
        }
       }
       ctx.putImageData(imgData,ox,oy);
      }else{
       for(let y=0;y<oh;y++){
        const srcRow=y*ow*3,dstRow=((oy+y)*outW+ox)*3;
        nextRgb.set(outTile.subarray(srcRow,srcRow+ow*3),dstRow);
       }
      }

      tileDone++;totalTilesProcessed++;
      const pct=passBasePct+passSpanPct*(0.2+0.8*(tileDone/totalTiles));
      setProgress(`Pass ${pIdx+1}/${plan.length} · Tile ${tileDone}/${totalTiles}`,pct);
      await new Promise(r=>setTimeout(r,0));
     }
    }
    curRgb=nextRgb;curW=outW;curH=outH;
   }

   state.resultBlob=await new Promise(res=>canvas.toBlob(res,'image/png'));
   state.done=true;
   $('#w2x-stage-label').textContent=`Upscaled · ${finalW} × ${finalH}`;
   const sec=((performance.now()-t0)/1000).toFixed(2);
   const backend=tf.getBackend()||'unknown';
   setProgress('Complete',100);
   $('#w2x-stats').innerHTML=`
    <div class="cmp-stat ok">Output: <strong>${finalW} × ${finalH}</strong></div>
    <div class="cmp-stat">Scale: <strong>${state.scale}×</strong></div>
    <div class="cmp-stat">Time: <strong>${sec}s</strong></div>
    <div class="cmp-stat">Tiles: <strong>${totalTilesProcessed}</strong></div>
    <div class="cmp-stat">Backend: <strong>${esc(backend)}</strong></div>
   `;
   toast('Upscaling complete');
  }catch(err){
   if(err.name==='AbortError'){
    setProgress('Cancelled',0);
    toast('Upscaling cancelled');
   }else{
    console.error('Waifu2x failed:',err);
    setProgress('Error: '+(err.message||String(err)),0);
    toast('Waifu2x failed: '+(err.message||'check network/WebGL'));
   }
  }finally{
   state.running=false;state.runAbort=null;
   syncControls();
  }
 }

 drop.addEventListener('click',()=>fileIn.click());
 drop.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fileIn.click()}});
 fileIn.addEventListener('change',e=>{if(e.target.files[0])loadImage(e.target.files[0]);fileIn.value=''});
 $('#w2x-clear').addEventListener('click',e=>{e.stopPropagation();clearImage()});
 drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag')});
 drop.addEventListener('dragleave',()=>drop.classList.remove('drag'));
 drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('drag');if(e.dataTransfer?.files?.[0])loadImage(e.dataTransfer.files[0])});

 document.addEventListener('paste',e=>{
  if(currentTool!=='waifu2x')return;
  const item=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));
  const file=item?.getAsFile();
  if(!file)return;
  e.preventDefault();loadImage(file);toast('Pasted image');
 },{signal:ac.signal});

 $('#w2x-style').onchange=e=>{state.style=e.target.value};
 $('#w2x-scale').onchange=e=>{state.scale=+e.target.value;syncControls()};
 $('#w2x-denoise').onchange=e=>{state.denoise=e.target.value;syncControls()};
 $('#w2x-arch').onchange=e=>{state.arch=e.target.value};
 $('#w2x-tile').onchange=e=>{state.tile=+e.target.value};
 $('#w2x-format').onchange=e=>{state.format=e.target.value};
 $('#w2x-run').onclick=runUpscale;
 $('#w2x-cancel').onclick=()=>state.runAbort?.abort();
 $('#w2x-send-compare').onclick=async()=>{
  if(!state.done||!state.file)return;
  const blob=state.resultBlob||await new Promise(res=>canvas.toBlob(res,'image/png'));
  if(!blob){toast('Could not prepare image for compare');return}
  const base=(state.name||'image').replace(/\.[^.]+$/,'');
  const outFile=new File([blob],`${base}_w2x_${state.scale}x.png`,{type:'image/png'});
  pendingCompare={a:state.file,b:outFile,mode:'swipe'};
  openTool('compare');
 };

 $('#w2x-download').onclick=()=>{
  if(!state.done)return;
  const ext={'image/png':'png','image/webp':'webp','image/jpeg':'jpg'}[state.format]||'png';
  const base=(state.name||'image').replace(/\.[^.]+$/,'');
  canvas.toBlob(b=>{if(b)download(b,`${base}_w2x_${state.scale}x.${ext}`);else toast('Export failed')},state.format,0.94);
 };
 $('#w2x-copy').onclick=()=>{
  if(!state.done)return;
  canvas.toBlob(async b=>{
   if(!b){toast('Copy failed');return}
   try{await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Copied PNG to clipboard')}
   catch{toast('Clipboard image copy unavailable')}
  },'image/png');
 };

 syncControls();
}
