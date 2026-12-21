(() => {
'use strict';

const $=q=>document.querySelector(q), main=$('main'), modal=$('dialog'), field=$('input'), nav=$('nav');
const index=$('#fn-index'), base=document.body.dataset.home;
const esc=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const categories=['All posts'],posts=[];
const aliases={HackTheBox:'Hack The Box','CTF Competitions':'CTFs',Vulnhub:'VulnHub'};
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Existing index.md is the source of titles, dates, links, categories and topics.
// Keep the original Markdown output intact as a fallback if it can't be parsed.
let section='Write-ups';
if(index){
  for(const el of index.querySelectorAll('h2,h3,li')){
    const txt=el.textContent.trim();
    if(el.tagName!=='LI'){
      const name=txt.replace(/[:~#\s]+$/,'');
      section=Object.hasOwn(aliases,name)?aliases[name]:name;
      continue;
    }
    const stamp=txt.match(/^\[+\s*([a-zA-Z]+)\s+(\d{1,2}),?\s+(\d{4})\s*\]+/);
    if(!stamp) continue;
    // A Markdown renderer can leave links containing spaces as literal text.
    const literal=txt.slice(stamp[0].length).match(/^\s*\[([^\]]+)\]\(([^)]+)\)/);
    const link=el.querySelector('a[href]');
    const title=(literal?.[1]||link?.textContent||'').trim();
    const path=literal?.[2]||link?.getAttribute('href');
    if(!title||!path)continue;
    let url;
    try {url=new URL(path,location.href)} catch {continue}
    if(!['http:','https:'].includes(url.protocol))continue;
    const topics=[...el.querySelectorAll('code')].map(n=>n.textContent.trim()).filter(Boolean);
    const month=monthNames.findIndex(m=>m.toLowerCase()===stamp[1].slice(0,3).toLowerCase());
    if(month<0) continue;
    if(!categories.includes(section))categories.push(section);
    posts.push({title,url:url.href,summary:topics.join(' · '),cat:categories.indexOf(section),
      year:stamp[3],sort:Date.UTC(+stamp[3],month,+stamp[2]),date:monthNames[month]+' '+stamp[2].padStart(2,'0')+', '+stamp[3]});
  }
  posts.sort((a,b)=>b.sort-a.sort);
}
const icons=['','<path d="M3 3 7 4 20 17 17 20 4 7 3 3ZM14 20l6-6M18.5 18.5 22 22M3 21l6-6M4 14l6 6M14 7l4-4h3v3l-4 4"/>','<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 8 4 4-4 4m7 0h5"/>','<path d="M5 22V3c5-5 9 5 15 0v11c-6 5-10-5-15 0"/>','<path d="M9 3h6m-5 0v7L3.8 19a1.4 1.4 0 0 0 1.1 2h14.2a1.4 1.4 0 0 0 1.1-2L14 10V3M7 15h10"/>'];
let filter=0,list=false;
const svg=body=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+body+'</svg>';
// Names are permanent keys so a new post cannot reshuffle the artwork.
// Each sheet has two columns and three rows, numbered from the top left.
const prints=new Map([
 ['opacity', [1,0]], ['hijack',[1,1]], ['alfred',[1,2]], ['pov',[1,3]],
 ['blueprint',[1,4]], ['bounty hacker',[1,5]],
 ['ide',[2,0]], ['source',[2,1]], ['monitoring',[2,2]], ['cmess',[2,3]],
 ['overpass',[2,4]], ['jangow',[2,5]],
 ['cereal',[3,0]], ['res',[3,1]], ['topology',[3,2]],
 ['htb cyber apocalypse 2024',[3,3]], ['wordpress security research',[3,4]],
 ['red: vulnhub machine walkthrough',[3,5]]
]);
const cover=p=>{
 const position=prints.get(p.title.toLowerCase().trim());
 if(!position)return `<div class="cover letterpress" aria-hidden="true">${esc(p.title.slice(0,2).toUpperCase())}</div>`;
 const [sheet,tile]=position;
 return `<div class="cover print sheet-${sheet}" aria-hidden="true" style="--x:${tile%2*100}%;--y:${Math.floor(tile/2)*50}%"></div>`;
};
const wp={title:'WordPress Security Research',url:'#wordpress',summary:'Plugin security · Patchstack · Wordfence · CVEs',date:'Research',label:'WordPress'};
const red={title:'RED: VulnHub Machine Walkthrough',url:'https://medium.com/@juden098/red-vulnhub-machine-walkthrough-ccd0620a3812',
 summary:'A WordPress investigation from a blue team perspective.',label:'Medium',date:'Jan 11, 2023',year:'2023',sort:Date.UTC(2023,0,11)};
const articles=[...posts.filter(p=>/^(articles|wordpress( security)?( research)?)$/i.test(categories[p.cat])),red];
const library=[...posts,red].sort((a,b)=>b.sort-a.sort);
const arrow='<span class="direction" aria-hidden="true">↗</span>';
const profiles=[
 {name:'Patchstack',count:'305',unit:'Reports',url:'https://patchstack.com/database/researchers/4e4561e4-5f79-419b-9832-33d7fd94c5a4'},
 {name:'Wordfence',count:'323',unit:'All-time discoveries',url:'https://www.wordfence.com/threat-intel/vulnerabilities/researchers/0xd4rk5id3'}
];
const label=p=>p.label||categories[p.cat];
const portal=(page,p,heading,line)=>`<a href="#${page}" class="portal">${cover(p)}<div><h2>${heading}</h2><p>${line}</p></div><span aria-hidden="true">→</span></a>`;
const shelves=`<section class="wrap shelves" aria-label="Featured sections">
 ${portal('wordpress',wp,'WordPress Security','Research & disclosures')}
 ${portal('articles',red,'Articles','Writing on security')}
</section>`;
for(const [key,title] of [['wordpress','WordPress'],['articles','Articles']]){
 const link=document.createElement('a');
 link.href=base+'#'+key;link.textContent=title;
 nav.insertBefore(link,nav.querySelector('a[href$="#archive"]'));
}
function readingList(items){
 return items.map(p=>`<a class="feature" href="${esc(p.url)}">${cover(p)}<div>
 <div class="byline">${esc(label(p))} &nbsp; / &nbsp; ${esc(p.date)}</div>
 <h2>${esc(p.title)} ${p===red?arrow:''}</h2><p>${esc(p.summary)}</p></div></a>`).join('');
}
function researchPage(){
 const related=articles.filter(p=>/wordpress/i.test([label(p),p.title,p.summary].join(' ')));
 return `<section class="wrap inner desk">
 <div class="lead"><div><div class="kicker">Security research</div><h1 class="title">WordPress</h1>
 <p>I research WordPress plugins and themes. My public reports and disclosure credits are listed on Patchstack and Wordfence under <b>0xd4rk5id3</b>.</p></div>${cover(wp)}</div>
 <div class="credits">${profiles.map(p=>`<a href="${p.url}"><div class="credit-name">${p.name} ${arrow}</div><div class="count"><strong>${p.count}</strong> ${p.unit}</div></a>`).join('')}</div>
 <p class="asof">Profile counts as of 21 December 2026. Each platform counts reports separately.</p>
 <div class="kicker related">Related writing</div>${readingList(related)}
 </section>`;
}
function articlesPage(){
 return `<section class="wrap inner desk"><div class="kicker">Jude Nwadinobi</div><h1 class="title">Articles</h1>
 ${readingList(articles)}<a class="more" href="https://medium.com/@juden098">My Medium profile ${arrow}</a></section>`;
}

const tag=p=>`<span class="tag">${svg(icons[1+(p.cat||0)%4])}${esc(label(p))}</span>`;
const meta=p=>`<div class="meta">${tag(p)}<span class="date">${p.date}</span></div>`;
const card=p=>`<a class="post" href="${esc(p.url)}">${cover(p)}<div>${meta(p)}<h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p></div></a>`;
const row=(p,search=false)=>`<a class="row" href="${esc(p.url)}">${search?cover(p):'<time>'+p.date+'</time>'}<strong>${esc(p.title)}</strong>${tag(p)}</a>`;
function refresh(){
 document.querySelectorAll('.tabs button,.switch button').forEach(el=>{
 const active=el.dataset.view?el.dataset.view===(list?'list':'grid'):+el.dataset.cat===filter;
 el.classList.toggle('active',active);el.setAttribute('aria-pressed',active)});
 $('.posts').classList.toggle('list',list);
 $('.posts').innerHTML=posts.filter(p=>!filter||p.cat===filter).map(card).join('');
}
// Field Notes · Midnight. All coordinates match the window and CRT on the 1942 × 809 print.
let unmountMotion=()=>{};
const quiet=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionChoice=null;
try{motionChoice=localStorage.getItem('fn:motion')}catch{}
function mountMotion(){
 const scene=$('.night-scene'), canvas=scene.querySelector('canvas'), toggle=$('.motion-toggle');
 const ctx=canvas.getContext('2d');
 if(!ctx){toggle.hidden=true;return}
 const {sin,cos,PI}=Math, two=2*PI;
 let seed=2359;
 function rng(){seed=seed*16807%2147483647;return seed/2147483647}
 const rain=Array.from({length:320},()=>[440+1380*rng(),rng()*550,250+rng()*550,7+27*rng(),rng()]);
 const drops=Array.from({length:24},()=>[440+1380*rng(),rng()*580,8+18*rng(),20*rng()]);
 const panes=new Path2D('M448 101L767 87V259L448 208Z M815 83L1286 52Q1180 122 1100 251Q1074 292 1177 450L1103 510H815Z M1440 47L1805 31V372L1720 483L1680 453L1664 414L1623 414L1600 380L1579 370Q1607 316 1542 240Q1510 120 1440 47Z');
 const crt=new Path2D('M458 268Q568 246 732 293Q764 302 768 358L770 507Q766 553 735 558Q623 575 471 568Q438 567 438 521L435 323Q435 279 458 268');
 const pixels=[
 '     ######     ',
 '   ##########   ',
 '  ############  ',
 ' ############## ',
 ' ############## ',
 ' ############## ',
 ' ##    ##    ## ',
 ' ##    ##    ## ',
 ' ###  ####  ### ',
 '  #####  #####  ',
 '  ####    ####  ',
 '    ########    ',
 '    # ## ## #   ',
 '    # ## ## #   '];
 let elapsed=0,frame=0,last=0,seen=true,running=false;
 let enabled=motionChoice==='play'||(motionChoice!=='pause'&&!quiet.matches);
 function halo(x,y,r,strength){
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,'rgba(255,92,38,'+strength+')');glow.addColorStop(1,'rgba(255,17,0,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function line(x1,y1,x2,y2){ctx.moveTo(x1,y1);ctx.lineTo(x2,y2)}
 function city(t){
  ctx.save();ctx.clip(panes);
  // Three depths of windblown rain. Small rivulets pause as they run down the glass.
  for(let k=0;k<3;k++){
   ctx.beginPath();
   for(let i=k;i<rain.length;i+=3){
    const [x,y,s,len,j]=rain[i],v=(y+s*t)%560-36,w=x+sin(j*12+t*.5)*8-v*.05;
    line(w,v,w-len*.05,v+len)
   }
   ctx.strokeStyle=['#ffb39655','#ffe3c46b','#9e00005e'][k];ctx.lineWidth=[1.5,2.1,2.6][k];ctx.stroke();
  }
  for(const [x,y,s,f] of drops){
   const v=(y+s*t+6*sin(1.3*t+f))%580-27;
   ctx.fillStyle='#ffccb273';ctx.beginPath();ctx.ellipse(x,v,1.7,3,0,0,two);ctx.fill();
   ctx.beginPath();line(x,v-2,x+cos(f+t*.5),v-22);ctx.strokeStyle='#ffb08c55';ctx.lineWidth=1.2;ctx.stroke();
  }
  for(const [x,y,o] of [[871,86,0],[994,208,.5],[1654,54,1.1],[1749,79,1.4],[672,93,1.7],[1040,246,.25]]){
   const b=Math.pow(.5+.5*cos(2.6*t+o*3),7);
   if(b<.04)continue;
   halo(x,y,24,b);ctx.fillStyle='rgba(255,225,154,'+b+')';ctx.fillRect(x-3,y-3,6,6)
  }
  const moving=(t*48)%1450;
  for(const [x,offset] of [[465,0],[479,1]]){let y=145+25*sin(t*.19)+offset;halo(x+moving,y,13,.5);ctx.fillStyle='#ffe0b9';ctx.fillRect(x+moving,y,4,3)}
  ctx.restore();
 }
 function monitor(t){
  const phase=t%12;
  ctx.save();ctx.clip(crt);
  ctx.fillStyle='rgba(37,4,3,'+(.08+.035*sin(t*3)+.012*cos(t*11))+')';ctx.fillRect(420,244,384,352);
  ctx.save();ctx.transform(1,.032,.025,1,602,409);
  ctx.fillStyle='#170805';
  // The display switches between a pixel portrait and a scrolling signal graph.
  if(phase<8.5){
   const blink=phase>4.3&&phase<4.58;
   for(let j=0;j<pixels.length;j++){
    const drift=phase>7.7&&j===Math.floor((phase-7.7)*18)?10:0;
    for(let i=0;i<16;i++){
     if(pixels[j][i]==='#'||(blink&&j>=6&&j<=8&&j!==7&&i>1&&i<14))ctx.fillRect((i-8)*11+drift,j*11-100,11.5,11.5);
    }
   }
  }else{
   ctx.fillStyle='#29000063';
   for(let x=-132;x<=132;x+=22)ctx.fillRect(x,-93,1.6,155);
   for(let y=-93;y<65;y+=22)ctx.fillRect(-132,y,264,1.6);
   ctx.beginPath();
   for(let x=-138;x<=138;x+=2){
    const a=x/40+t*3.2;
    const y=-16+sin(a*4.5)*cos(a*.7)*46+13*sin(a*8);
    if(x===-138)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   ctx.lineWidth=5;ctx.strokeStyle='#160401';ctx.stroke();
  }
  // A constantly changing row of meters at the bottom of the glass.
  ctx.fillStyle='#1c0808';
  for(let i=0;i<43;i++){
   const h=3+Math.abs(sin(i*.36+t*3.7)*cos(i*.145-t*1.3)*cos(t*2+i*.7))*34;
   ctx.fillRect(-127+i*6,99-h/2,4,h)
  }
  ctx.restore();
  const strip=(t*102)%405+220, g=ctx.createLinearGradient(0,strip-43,0,strip);
  g.addColorStop(0,'rgba(255,153,91,0)');g.addColorStop(1,'rgba(255,169,100,.21)');ctx.fillStyle=g;ctx.fillRect(420,strip-43,370,43);
  ctx.fillStyle='#2c020229';for(let i=252;i<580;i+=5)ctx.fillRect(423,i,368,2);
  ctx.restore();
 }
 function steam(t){
  for(let n=0;n<3;n++){
   ctx.beginPath();
   for(let i=0;i<=42;i++){
    const h=i/42, y=572-h*(115+12*sin(t*.75+n));
    const x=848+13*n+(5+15*h)*sin(h*7-1.6*t+n*.93)-h*17;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   const g=ctx.createLinearGradient(0,572,0,448);
   g.addColorStop(0,'#ffd8bd14');g.addColorStop(.39,'#ffe1c85e');g.addColorStop(1,'#ffecdb00');
   ctx.lineWidth=n===1?5:3;ctx.strokeStyle=g;ctx.stroke()
  }
 }
 function draw(t){
  ctx.clearRect(0,0,1942,809);city(t);monitor(t);steam(t);
  const b=.55+.38*sin(t*2.6);halo(1221,300,69,b*.35);
  if(sin(t*5)>-.3){halo(586,642,14,.8);ctx.fillStyle='#ffe3bb';ctx.fillRect(582,640,8,4)}
 }
 function loop(now){
  if(!running)return;
  if(!last)last=now;
  if(now-last>=40){elapsed+=Math.min(100,now-last)/1000;last=now;draw(elapsed)}
  frame=requestAnimationFrame(loop)
 }
 function update(){
  const play=enabled&&seen&&!document.hidden&&!modal.open;
  const msg=enabled?'Pause animation':'Play animation';
  toggle.title=msg;toggle.setAttribute('aria-label',msg);
  toggle.innerHTML=svg(enabled?'<path d="M8 5v14m8-14v14" stroke-width="3.4"/>':'<path d="M7 4v16l13-8Z" fill="currentColor"/>');
  scene.closest('.hero').classList.toggle('paused',!play);
  if(play===running)return;
  running=play;last=0;cancelAnimationFrame(frame);if(play)frame=requestAnimationFrame(loop)
 }
 function resize(){
  const scale=Math.min(1,canvas.clientWidth*Math.min(window.devicePixelRatio||1,2)/1942);
  canvas.width=Math.max(1,Math.round(1942*scale));canvas.height=Math.max(1,Math.round(809*scale));
  ctx.setTransform(canvas.width/1942,0,0,canvas.height/809,0,0);draw(elapsed);
 }
 function onQuiet(){enabled=!quiet.matches;update()}
 toggle.onclick=()=>{enabled=!enabled;motionChoice=enabled?'play':'pause';try{localStorage.setItem('fn:motion',motionChoice)}catch{}update()};
 const observer=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;update()});
 const dimensions=new ResizeObserver(resize);
 const dialogEvents=new MutationObserver(update);
 observer.observe(scene);dimensions.observe(scene);dialogEvents.observe(modal,{attributes:true,attributeFilter:['open']});
 quiet.addEventListener('change',onQuiet);document.addEventListener('visibilitychange',update);
 resize();update();
 unmountMotion=()=>{
  running=false;cancelAnimationFrame(frame);observer.disconnect();dimensions.disconnect();dialogEvents.disconnect();
  quiet.removeEventListener('change',onQuiet);document.removeEventListener('visibilitychange',update);
  unmountMotion=()=>{};
 };
}

function home(){
 main.innerHTML=`<section class="hero"><div class="night-scene" aria-hidden="true"><canvas></canvas></div><button type="button" class="motion-toggle" aria-label="Pause animation"></button><div class="wrap"><div class="kicker"><span class="signal" aria-hidden="true"><i style="--h:4px;--d:-0.00s"></i><i style="--h:10px;--d:-0.37s"></i><i style="--h:16px;--d:-0.74s"></i><i style="--h:7px;--d:-1.11s"></i><i style="--h:20px;--d:-1.48s"></i><i style="--h:14px;--d:-1.85s"></i><i style="--h:6px;--d:-2.22s"></i><i style="--h:13px;--d:-2.59s"></i><i style="--h:8px;--d:-2.96s"></i><i style="--h:4px;--d:-3.33s"></i></span>Offensive Security</div>
 <h1>FIELD NOTES</h1><p>I research WordPress security and write about red teaming, penetration testing, and CTFs.</p></div></section>
 ${shelves}
 <section class="wrap" aria-label="Write-ups"><div class="tabbar">
 <div role="group" aria-label="Topics" class="tabs">${categories.map((c,i)=>'<button data-cat="'+i+'">'+esc(c)+'</button>').join('')}</div>
 <div class="switch" role="group" aria-label="Post layout"><button aria-label="Grid view" data-view="grid">${svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>')}</button>
 <button aria-label="List view" data-view="list">${svg('<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>')}</button></div></div>
 <div class="posts" aria-live="polite"></div></section>`;
 mountMotion();
 $('.tabbar').onclick=e=>{let btn=e.target.closest('button');if(!btn)return;if(btn.dataset.view)list=btn.dataset.view==='list';else filter=+btn.dataset.cat;refresh()};refresh()
}
function closeMenu(){nav.classList.remove('open');$('.menu').setAttribute('aria-expanded',false)}
function render(){
 unmountMotion();
 const key=location.hash.slice(1)||'home';
 closeMenu();modal.close();
 document.querySelectorAll('nav a').forEach(a=>{
   const on=a.hash==='#'+key;a.classList.toggle('active',on);
   if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 if(key==='wordpress'){
  main.innerHTML=researchPage();
 } else if(key==='articles'){
  main.innerHTML=articlesPage();
 } else if(key==='archive'){
  main.innerHTML='<section class="wrap inner archive"><div class="kicker">Articles &amp; write-ups</div><h1 class="title">Archive</h1>'+
  [...new Set(library.map(p=>p.year))].map(year=>'<h2>'+year+'</h2>'+library.filter(p=>p.year===year).map(p=>row(p)).join('')).join('')+'</section>';
 } else if(key==='about'){
  main.innerHTML=`<section class="wrap inner bio">
    <div class="kicker">About the author</div>
    <h1 class="title">Jude Nwadinobi</h1>
    <div class="photo" aria-hidden="true"></div>
    <div class="prose">
      <p>Hey, I’m Jude. Online, I go by <strong>0xd4rk5id3</strong>. I’m a security researcher and CTF player based in Nigeria. Welcome to Field Notes.</p>
      <p>Have you ever finished reading a write-up, understood every single step, and still wondered, <em>“How did you know to look there?”</em></p>
      <p>That’s the part I want to write about.</p>
      <p>In January 2023, I published a <a href="${esc(red.url)}">walkthrough of RED</a>, a challenge on VulnHub. Back then, WordPress was part of the puzzle. These days, I spend most of my research time reading the code behind <a href="#wordpress">WordPress plugins and themes</a>.</p>
      <p>One thing changes when you go from a CTF to a real plugin. In a CTF, someone has gone to the trouble of hiding a flag for you. With a plugin, I can spend an entire evening following a hunch only to find out the developer thought of it too.</p>
      <p>That evening might take up one sentence in a finished write-up. To me, it’s often the most interesting part of the story.</p>
      <p>So when I write about a challenge, a red team exercise or a piece of research, I try to leave those moments in. What caught my eye? Where did I get stuck? What finally made me change my mind?</p>
      <p>If you’re curious about the same things, <a href="#archive">pick a write-up</a>. When you get to the first clue, pause for a second. Where would you look next?</p>
      <p class="micro">eJPT certified &nbsp; · &nbsp; <a href="https://github.com/d4rk5id3r" target="_blank" rel="noopener">GitHub</a> &nbsp; · &nbsp; <a href="#articles">Articles</a></p>
    </div>
  </section>`;
 } else {
  home();
  if(key==='search'){
    history.replaceState(null,'',base);
    showSearch();
  }
 }
 document.title=(key==='wordpress'?'WordPress Security Research':key==='articles'?'Articles':key==='archive'?'Archive':key==='about'?'About':'Field Notes')+' • 0xd4rk5id3';
 window.scrollTo(0,0);
}
function search(){
 const terms=field.value.trim().toLowerCase().split(/\s+/);
 const results=[wp,...library].filter(p=>terms.every(t=>[p.title,p.summary,label(p),p===red?"articles":"",p.date].join(' ').toLowerCase().includes(t)));
 $('#results').innerHTML=results.map(p=>row(p,true)).join('')||'<p>No matching posts. Try “CTF” or “WordPress”.</p>'
}
function showSearch(){if(!index){location.href=base+'#search';return}closeMenu();field.value='';search();modal.showModal();field.focus()}
$('.search').onclick=showSearch;field.oninput=search;
$('.closebar button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target.closest('a')||e.target===modal)modal.close()};
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',nav.classList.toggle('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();if(!modal.open&&(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.key==='k')){e.preventDefault();showSearch()}});

nav.addEventListener('click',closeMenu);
if(index && posts.length){
  window.addEventListener('hashchange',render);
  render();
}
})();
