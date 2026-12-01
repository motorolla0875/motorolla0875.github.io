"use strict";
/* ================= Snake Out: Arrow Puzzle ================= */
const $=s=>document.querySelector(s);
const LANG=(navigator.language||"en").slice(0,2);
const TX={
en:{level:"Level",play:"Play",win:"Great job!",next:"Next",x2:"x2 coins",lost:"Out of lives!",lostD:"You bumped into too many snakes.",more:"+3 lives",retry:"Retry",settings:"Settings",home:"Home",privacy:"Privacy policy",
 hint:"Hint",hintD:"Shows a snake that can get out right now.",watch:"Watch video",nocoins:"Not enough coins",tut:"Tap a snake to send it out the way its head points!",
 gift:"Daily gift",giftD:"Here are your free coins!",take:"Collect",giftLater:"Come back tomorrow for another gift",rateT:"Enjoying Snake Out?",rateD:"Give us 5 stars! It helps us make more levels",rate:"Rate",adT:"Ad",hard:"Hard",hardD:"Hard level! x3 coins",perfect:"Perfect!"},
es:{level:"Nivel",play:"Jugar",win:"¡Muy bien!",next:"Siguiente",x2:"x2 monedas",lost:"¡Sin vidas!",lostD:"Chocaste demasiadas víboras.",more:"+3 vidas",retry:"Reintentar",settings:"Ajustes",home:"Inicio",privacy:"Política de privacidad",
 hint:"Pista",hintD:"Te muestra una víbora que puede salir ahora.",watch:"Ver video",nocoins:"No tienes monedas suficientes",tut:"¡Toca una víbora para que salga hacia donde mira su cabeza!",
 gift:"Regalo diario",giftD:"¡Aquí tienes tus monedas gratis!",take:"Recoger",giftLater:"Vuelve mañana por otro regalo",rateT:"¿Te gusta Snake Out?",rateD:"¡Danos 5 estrellas! Nos ayuda a crear más niveles",rate:"Calificar",adT:"Anuncio",hard:"Difícil",hardD:"¡Nivel difícil! x3 monedas",perfect:"¡Perfecto!"},
pt:{level:"Nível",play:"Jogar",win:"Muito bem!",next:"Próximo",x2:"x2 moedas",lost:"Sem vidas!",lostD:"Você bateu em cobras demais.",more:"+3 vidas",retry:"Tentar de novo",settings:"Configurações",home:"Início",privacy:"Política de privacidade",
 hint:"Dica",hintD:"Mostra uma cobra que pode sair agora.",watch:"Ver vídeo",nocoins:"Moedas insuficientes",tut:"Toque em uma cobra para ela sair para onde a cabeça aponta!",
 gift:"Presente diário",giftD:"Aqui estão suas moedas grátis!",take:"Pegar",giftLater:"Volte amanhã para outro presente",rateT:"Curtindo Snake Out?",rateD:"Dê 5 estrelas! Isso nos ajuda a criar mais níveis",rate:"Avaliar",adT:"Anúncio",hard:"Difícil",hardD:"Nível difícil! x3 moedas",perfect:"Perfeito!"}};
const T=TX[LANG]||TX.en;

/* ---------- guardado ---------- */
const S=(()=>{try{return JSON.parse(localStorage.getItem("snakeout"))||{}}catch(e){return{}}})();
if(S.lv==null)S.lv=1;if(S.coins==null)S.coins=100;if(S.hints==null)S.hints=3;if(!S.freed)S.freed=0;
const save=()=>{try{localStorage.setItem("snakeout",JSON.stringify(S))}catch(e){}};
const today=()=>new Date().toISOString().slice(0,10);

/* ---------- imágenes ---------- */
const COLORS=["red","orange","yellow","green","cyan","blue","purple","pink"];
const HEX={red:["#ff5a52","#c8302b"],orange:["#ff9d3b","#d06a12"],yellow:["#ffd84a","#d6a514"],green:["#5fd04a","#2f9a25"],cyan:["#3fd8d0","#1c9e98"],blue:["#4d86ff","#2552c8"],purple:["#ad6bf0","#7a3cc0"],pink:["#ff86c8","#d2508f"],gray:["#a7adb5","#6f767f"]};
const WORLDS=[{c:"#d9eec4",e:"#9ccf86",g:"rgba(80,140,60,.10)"},{c:"#f3e3bd",e:"#d9b77c",g:"rgba(150,110,50,.10)"},{c:"#e6effa",e:"#a9c1e3",g:"rgba(70,100,150,.10)"},{c:"#f8dcea",e:"#e0a8c8",g:"rgba(150,60,110,.10)"},{c:"#d4eef0",e:"#89c9cc",g:"rgba(40,120,130,.10)"},{c:"#e9e2d2",e:"#b9a988",g:"rgba(100,90,60,.12)"}];
const IM={};
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function loadAll(){const L=[...COLORS,"gray"].map(c=>"h_"+c).concat(["bg_jungle","i_heart"]);await Promise.all(L.map(n=>loadImg(`img/${n}.webp`).then(i=>{IM[n]=i})))}
/* ---------- sonido ---------- */
let sndOn=S.snd!==false,musOn=S.music!==false,vibOn=S.vib!==false;
const SFX={};["tap","bump","pop","ding","win","lose","coin"].forEach(n=>{const a=new Audio(`snd/${n}.mp3`);a.preload="auto";SFX[n]=a});
let lastSfx={};
function sfx(n,vol=.8,minGap=0){if(!sndOn||!SFX[n])return;const t=performance.now();if(minGap&&t-(lastSfx[n]||0)<minGap)return;lastSfx[n]=t;try{const c=SFX[n].cloneNode();c.volume=vol;c.play().catch(()=>{})}catch(e){}}
function vib(ms=18){if(vibOn&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
const MUS=[new Audio("snd/music1.mp3"),new Audio("snd/music2.mp3")];MUS.forEach(m=>{m.loop=true;m.volume=.3;m.preload="auto"});
let musIdx=0,musWant=false;
function music(on=true){musWant=on;MUS.forEach((m,i)=>{if(on&&musOn&&i===musIdx)m.play().catch(()=>{});else m.pause()})}
function pauseMusic(){MUS.forEach(m=>m.pause())}
document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseMusic();else if(musWant)music(true)});
document.addEventListener("pointerdown",function f(){if(!musWant)music(true);document.removeEventListener("pointerdown",f)});

/* ---------- anuncios (AdMob) ---------- */
// AHORA SON LOS BLOQUES DE PRUEBA DE GOOGLE. Para producción: poner los bloques reales de AdMob.
const ADS={banner:"ca-app-pub-3940256099942544/6300978111",inter:"ca-app-pub-3940256099942544/1033173712",premio:"ca-app-pub-3940256099942544/5224354917",last:Date.now(),gap:120000};
const AM=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.AdMob?C.Plugins.AdMob:null}catch(e){return null}};
let premioCargado=false,adsListos=false,interCargado=false;
function setBH(px){document.documentElement.style.setProperty("--bh",px+"px");setTimeout(resize,60)}
function cargarPremio(){const M=AM();if(!M||!adsListos)return;M.prepareRewardVideoAd({adId:ADS.premio}).then(()=>{premioCargado=true}).catch(()=>{premioCargado=false;setTimeout(cargarPremio,30000)})}
function cargarInter(){const M=AM();if(!M||!adsListos)return;M.prepareInterstitial({adId:ADS.inter}).then(()=>{interCargado=true}).catch(()=>{interCargado=false;setTimeout(cargarInter,30000)})}
async function arrancarAnuncios(){
  const M=AM();
  if(!M){if(!/[?&]shot/.test(location.search)){$("#fakebanner").style.display="flex";setBH(50)}return}
  try{await M.initialize({})}catch(e){}
  try{const ci=await M.requestConsentInfo();if(ci&&ci.isConsentFormAvailable&&ci.status==="REQUIRED")await M.showConsentForm()}catch(e){}
  adsListos=true;setBH(60);
  try{M.addListener("bannerAdSizeChanged",sz=>{if(sz&&sz.height)setBH(sz.height)})}catch(e){}
  try{await M.showBanner({adId:ADS.banner,adSize:"ADAPTIVE_BANNER",position:"BOTTOM_CENTER",margin:0})}catch(e){}
  cargarPremio();cargarInter();
}
function showInterstitial(){
  if(Date.now()-ADS.last<ADS.gap)return Promise.resolve();
  ADS.last=Date.now();
  const M=AM();
  if(!M)return fakeVideo(2);
  return new Promise(ok=>{
    pauseMusic();let fin=false;const done=()=>{if(fin)return;fin=true;interCargado=false;cargarInter();if(musWant)music(true);ok()};
    const go=()=>M.showInterstitial().then(()=>{}).catch(done);
    try{M.addListener("interstitialAdDismissed",done);M.addListener("interstitialAdFailedToShow",done)}catch(e){}
    (interCargado?go():M.prepareInterstitial({adId:ADS.inter}).then(go)).catch(done);
    setTimeout(done,60000);
  });
}
function fakeVideo(n){pauseMusic();return new Promise(res=>{const v=$("#adv");$("#adv-t").textContent=T.adT+" (test)";$("#adv-n").textContent=n;v.classList.add("on");
  const t=setInterval(()=>{n--;$("#adv-n").textContent=n;if(n<=0){clearInterval(t);v.classList.remove("on");if(musWant)music(true);res(true)}},1000)})}
function rewardVideo(){
  const M=AM();
  if(!M)return fakeVideo(3);
  return new Promise(async ok=>{
    let dado=false,fin=false;const hs=[];
    pauseMusic();const terminar=r=>{if(fin)return;fin=true;if(musWant)music(true);hs.forEach(h=>{try{h.remove()}catch(e){}});premioCargado=false;cargarPremio();ADS.last=Date.now();ok(r)};
    try{
      if(!premioCargado)await M.prepareRewardVideoAd({adId:ADS.premio});
      hs.push(await M.addListener("onRewardedVideoAdReward",()=>{dado=true}));
      hs.push(await M.addListener("onRewardedVideoAdDismissed",()=>terminar(dado)));
      hs.push(await M.addListener("onRewardedVideoAdFailedToShow",()=>terminar(false)));
      M.showRewardVideoAd().then(()=>{dado=true}).catch(()=>terminar(false));
    }catch(e){terminar(false)}
    setTimeout(()=>terminar(dado),150000);
  });
}

/* ---------- ventanas ---------- */
let modalOpen=false;
function modal(title,html,closable=true,onClose=null){$("#mtitle").textContent=title;$("#mbody").innerHTML=html;$("#m-x").style.display=closable?"":"none";$("#m-x").onclick=()=>{sfx("tap");closeModal();onClose&&onClose()};$("#modal").classList.add("on");modalOpen=true;return $("#mbody")}
function closeModal(){$("#modal").classList.remove("on");modalOpen=false}
function bigBtn(html,fn,cls=""){const b=document.createElement("button");b.className="big "+cls;b.innerHTML=html;b.onclick=()=>{sfx("tap");fn()};return b}
const coinImg=w=>`<img src="img/i_coin.webp" style="width:${w}px;height:${w}px" alt="">`;
let toastT=0;function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),1600)}
function updCoins(){$("#coins").textContent=S.coins;$("#hcoins").textContent=S.coins}


/* ---------- Google Play Juegos (logros y rankings) ---------- */
// Los IDs se completan cuando se crean en Play Console (Servicios de Juegos de Google Play).
const PG_ACH={first:"",free100:"",free1000:"",free10000:"",lv10:"",lv50:"",lv100:"",lv500:"",perfect:"",hard:"",streak7:"",nohint:""};
const PG_LB={level:"",freed:""};
const PGP=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.PlayGames?C.Plugins.PlayGames:null}catch(e){return null}};
let pgOk=false;
async function pgInit(){const P=PGP();if(!P)return;try{const r=await P.signIn();pgOk=!!(r&&r.signedIn)}catch(e){pgOk=false}
  $("#h-ach").style.display=$("#h-lb").style.display=pgOk?"":"none"}
function pgUnlock(k){S.ach=S.ach||{};if(S.ach[k])return;S.ach[k]=1;save();const P=PGP();if(P&&pgOk&&PG_ACH[k])P.unlockAchievement({id:PG_ACH[k]}).catch(()=>{})}
function pgScore(k,v){const P=PGP();if(P&&pgOk&&PG_LB[k])P.submitScore({id:PG_LB[k],score:v}).catch(()=>{})}
$("#h-ach").onclick=()=>{sfx("tap");const P=PGP();P&&P.showAchievements().catch(()=>{})};
$("#h-lb").onclick=()=>{sfx("tap");const P=PGP();P&&P.showLeaderboard({id:PG_LB.level}).catch(()=>{})};

/* ---------- canvas y medidas ---------- */
const cv=$("#cv"),cx=cv.getContext("2d");
let W=0,H=0,DPR=1,LY={};
function resize(){const a=$("#app");W=a.clientWidth;H=a.clientHeight;DPR=Math.min(2.5,window.devicePixelRatio||1);cv.width=W*DPR|0;cv.height=H*DPR|0;layout()}
window.addEventListener("resize",resize);
function layout(){
  const sat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat"))||0;
  LY={sat,top:sat+100,bot:H-96};
  if(G)gridLayout();
}
function gridLayout(){
  const pad=14,availW=W-pad*2,availH=LY.bot-LY.top;
  const u=Math.min(availW/(G.C+.6),availH/(G.R+.6),64);
  G.u=u;G.gx0=(W-G.C*u)/2;G.gy0=LY.top+(availH-G.R*u)/2;
}

/* ---------- aleatorio ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- niveles ---------- */
const SHAPES=["rect","heart","circle","diamond","rect","hex","rect","cross","circle","heart"];
function inShape(sh,x,y,C,R){const nx=(x+.5)/C*2-1,ny=(y+.5)/R*2-1;
  switch(sh){case "circle":return nx*nx+ny*ny<=1.05;case "diamond":return Math.abs(nx)+Math.abs(ny)<=1.2;
  case "heart":{const X=nx*1.15,Y=-ny*1.15+.25;const q=X*X+Y*Y-1;return q*q*q-X*X*Y*Y*Y<=0.03}
  case "hex":return Math.abs(ny)<=.95&&Math.abs(nx)+Math.abs(ny)*.5<=1.08;case "cross":return Math.abs(nx)<.5||Math.abs(ny)<.45;default:return true}}
const isHard=n=>n>=10&&n%10===0;
function params(n){const hard=isHard(n);const C=Math.min(13,4+Math.floor((n+1)/2));
  return {C,R:Math.min(17,Math.round(C*1.3)),maxLen:Math.min(14,3+Math.floor(n/2)+(hard?2:0)),dens:Math.min(.97,.7+n*.012+(hard?.05:0)),
    straight:Math.max(.35,.75-n*.012),shape:n<6?"rect":SHAPES[(n-6)%SHAPES.length],colors:Math.min(8,3+Math.floor(n/4)),hard}}
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
function genLevel(n){
  const P=params(n),r=rng(n*104729+7),{C,R}=P;
  const occ=Array.from({length:R},()=>new Int16Array(C).fill(-1));
  const ok=(x,y)=>x>=0&&y>=0&&x<C&&y<R&&occ[y][x]<0&&inShape(P.shape,x,y,C,R);
  let snakes=[];
  const cells=[];for(let y=0;y<R;y++)for(let x=0;x<C;x++)cells.push([x,y]);
  for(let i=cells.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  for(const [sx,sy] of cells){
    if(!ok(sx,sy)||r()>P.dens)continue;
    const want=2+Math.floor(r()*(P.maxLen-1));const path=[[sx,sy]];occ[sy][sx]=snakes.length;
    let d=Math.floor(r()*4);
    while(path.length<want){const [x,y]=path[path.length-1];const opts=[];
      if(r()<P.straight)opts.push(d);for(const k of [0,1,2,3].sort(()=>r()-.5))if(k!==((d+2)%4)&&!opts.includes(k))opts.push(k);
      let moved=false;for(const k of opts){const nx=x+DIRS[k][0],ny=y+DIRS[k][1];if(ok(nx,ny)){path.push([nx,ny]);occ[ny][nx]=snakes.length;d=k;moved=true;break}}
      if(!moved)break}
    if(path.length<2){occ[sy][sx]=-1;continue}
    snakes.push({path})
  }
  // asignar cabezas pelando: siempre hay una víbora con salida
  const rayClear=(s,end)=>{const p=s.path;const h=end?p[p.length-1]:p[0],q=end?p[p.length-2]:p[1];const dx=h[0]-q[0],dy=h[1]-q[1];
    let x=h[0]+dx,y=h[1]+dy;while(x>=0&&y>=0&&x<C&&y<R){if(occ[y][x]>=0)return false;x+=dx;y+=dy}return true};
  const left=new Set(snakes.map((s,i)=>i));const order=[];
  while(left.size){const cand=[];
    for(const i of left){const s=snakes[i];const e=[];if(rayClear(s,true))e.push(true);if(rayClear(s,false))e.push(false);if(e.length)cand.push([i,e])}
    if(!cand.length){const i=[...left][Math.floor(r()*left.size)];snakes[i].drop=true;left.delete(i);for(const [x,y] of snakes[i].path)occ[y][x]=-1;continue}
    const [i,e]=cand[Math.floor(r()*cand.length)];const s=snakes[i];const end=e[Math.floor(r()*e.length)];
    if(!end)s.path.reverse();order.push(i);left.delete(i);for(const [x,y] of s.path)occ[y][x]=-1}
  snakes=snakes.filter(s=>!s.drop);
  const pal=COLORS.slice().sort(()=>r()-.5).slice(0,P.colors);
  snakes.forEach(s=>{s.color=pal[Math.floor(r()*pal.length)];const p=s.path,h=p[p.length-1],q=p[p.length-2];s.dx=h[0]-q[0];s.dy=h[1]-q[1]});
  return {P,snakes};
}

/* ---------- estado ---------- */
let G=null;
function startLevel(n){
  const L=genLevel(n);
  G={n,C:L.P.C,R:L.P.R,shape:L.P.shape,hard:L.P.hard,world:WORLDS[Math.floor((n-1)/5)%WORLDS.length],snakes:L.snakes.map((s,i)=>Object.assign(s,{id:i,state:"board",s:0,shake:0})),
    hearts:3,lost:0,usedHint:false,fx:[],over:false,hint:null,tut:n===1,idle:0,total:L.snakes.length};
  G.occ=Array.from({length:G.R},()=>new Int16Array(G.C).fill(-1));
  G.snakes.forEach(s=>s.path.forEach(([x,y])=>G.occ[y][x]=s.id));
  gridLayout();
  $("#lvl").textContent=G.hard?`${T.level} ${n} · ${T.hard}`:`${T.level} ${n}`;$("#lvl").classList.toggle("hard",G.hard);if(G.hard)setTimeout(()=>toast(T.hardD),400);
  musIdx=Math.floor((n-1)/5)%2;if(musWant)music(true);
  drawHearts();updHint();
}
function drawHearts(){$("#hearts").innerHTML=[0,1,2].map(i=>`<img src="img/i_heart.webp" class="${i<G.hearts?"":"lost"}" alt="">`).join("")}
function updHint(){const b=$("#bs-hint b");b.textContent=S.hints>0?S.hints:"+";b.className=S.hints>0?"":"ad"}
function blockOf(s){const h=s.path[s.path.length-1];let x=h[0]+s.dx,y=h[1]+s.dy,k=0;
  while(x>=0&&y>=0&&x<G.C&&y<G.R){const v=G.occ[y][x];if(v>=0&&v!==s.id)return {gap:k,s:G.snakes[v]};x+=s.dx;y+=s.dy;k++}return null}
function exitDist(s){const h=s.path[s.path.length-1];let k=0;let x=h[0],y=h[1];while(x>=0&&y>=0&&x<G.C&&y<G.R){x+=s.dx;y+=s.dy;k++}return k+s.path.length+1}

function tapSnake(s){
  if(G.over||s.state!=="board")return;G.idle=0;G.tut=false;G.hint=null;
  const b=blockOf(s);
  if(b){s.state="bump";s.target=b.gap+.15;s.back=false;s.onHit=()=>{b.s.shake=.35;sfx("bump",.9);vib(40);loseHeart()};return}
  s.state="exit";s.target=exitDist(s);s.vel=0;
  s.path.forEach(([x,y])=>{if(G.occ[y][x]===s.id)G.occ[y][x]=-1});
  whoosh();vib(12);
}
function loseHeart(){G.hearts--;G.lost++;drawHearts();if(G.hearts<=0){G.over=true;setTimeout(onLose,600)}}

/* ---------- sonido de deslizar (sintetizado) ---------- */
let AC=null;
function whoosh(){if(!sndOn)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
  const len=.35,buf=AC.createBuffer(1,AC.sampleRate*len,AC.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const src=AC.createBufferSource();src.buffer=buf;const f=AC.createBiquadFilter();f.type="bandpass";f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2600,t+len);
  const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(f);f.connect(g);g.connect(AC.destination);src.start(t)}catch(e){}}

/* ---------- ciclo ---------- */
let lastT=performance.now();
function frame(t){const dt=Math.min(.05,(t-lastT)/1000);lastT=t;if(G&&!document.hidden)update(dt);draw(t/1000);requestAnimationFrame(frame)}
function update(dt){
  for(const s of G.snakes){
    if(s.shake>0)s.shake-=dt;
    if(s.state==="exit"){s.vel=Math.min(26,s.vel+dt*90);s.s+=s.vel*dt;if(s.s>=s.target){s.state="gone";S.freed++;onFreed(s)}}
    if(s.state==="bump"){if(!s.back){s.s+=dt*14;if(s.s>=s.target){s.s=s.target;s.back=true;s.onHit&&s.onHit()}}else{s.s-=dt*10;if(s.s<=0){s.s=0;s.state="board"}}}
  }
  for(const f of G.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.sq)f.vy+=300*dt;else f.rot+=dt*4}
  G.fx=G.fx.filter(f=>f.t<f.life);
  if(!G.over&&!modalOpen){G.idle+=dt;if(G.snakes.every(s=>s.state==="gone")){G.over=true;setTimeout(onWin,350)}}
}
function onFreed(s){sfx("pop",.5,40);const h=pt(s,s.path.length-1+s.s);puff(h[0],h[1],HEX[s.color][0]);
  if(S.freed>=1)pgUnlock("first");if(S.freed>=100)pgUnlock("free100");if(S.freed>=1000)pgUnlock("free1000");if(S.freed>=10000)pgUnlock("free10000")}
function puff(x,y,col,n=12){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=60+Math.random()*140;G.fx.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:.5+Math.random()*.3,col,r:3+Math.random()*4})}}
function confetti(){for(let i=0;i<90;i++)G.fx.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*80,vy:120+Math.random()*160,t:0,life:3,col:HEX[COLORS[i%8]][0],r:4+Math.random()*4,sq:1,rot:Math.random()*6})}

/* ---------- geometría de la víbora ---------- */
// punto en el camino extendido (celdas del cuerpo + recta de salida), en px
function cellC(x,y){return [G.gx0+(x+.5)*G.u,G.gy0+(y+.5)*G.u]}
function pt(s,d){const p=s.path,n=p.length;
  if(d<=0){const [x,y]=cellC(p[0][0],p[0][1]);return [x,y]}
  if(d>=n-1){const h=p[n-1];const e=d-(n-1);return cellC(h[0]+s.dx*e,h[1]+s.dy*e)}
  const i=Math.floor(d),f=d-i;const a=cellC(p[i][0],p[i][1]),b=cellC(p[i+1][0],p[i+1][1]);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
function bodyPts(s){const n=s.path.length;const L=n-1+.12;const out=[];const st=.2;
  for(let d=0;d<L;d+=st)out.push(pt(s,d+s.s));out.push(pt(s,L+s.s));return out}

/* ---------- dibujo ---------- */
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function draw(time){
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);if(!G)return;
  const bg=IM.bg_jungle;if(bg){const s=Math.max(W/bg.width,H/bg.height);const iw=bg.width*s,ih=bg.height*s;cx.drawImage(bg,(W-iw)/2,(H-ih)/2,iw,ih)}
  const {gx0,gy0,u,C,R}=G,w=G.world,pad=u*.45;
  cx.save();cx.shadowColor="rgba(0,0,0,.22)";cx.shadowBlur=14;cx.shadowOffsetY=5;cx.fillStyle=w.e;rr(gx0-pad,gy0-pad,C*u+pad*2,R*u+pad*2,u*.7);cx.fill();cx.restore();
  cx.fillStyle=w.c;rr(gx0-pad+4,gy0-pad+4,C*u+pad*2-8,R*u+pad*2-8,u*.6);cx.fill();
  // puntos de la grilla
  cx.fillStyle=w.g;for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(inShape(G.shape,x,y,C,R)){cx.beginPath();cx.arc(gx0+(x+.5)*u,gy0+(y+.5)*u,u*.09,0,Math.PI*2);cx.fill()}
  // víboras (las que salen arriba de todo)
  const order=G.snakes.filter(s=>s.state!=="gone").sort((a,b)=>(a.state==="board"?0:1)-(b.state==="board"?0:1));
  for(const s of order)drawSnake(s,time);
  // pista
  const hs=G.hint||((G.tut||(G.idle>9&&G.n<=4))?hintSnake():null);
  if(hs&&hs.state==="board"&&!G.over){const h=pt(hs,hs.path.length-1);const k=(time*1.6)%1;cx.strokeStyle=`rgba(255,255,255,${1-k})`;cx.lineWidth=4;cx.beginPath();cx.arc(h[0],h[1],u*(.7+k*1.1),0,Math.PI*2);cx.stroke();
    if(G.tut){cx.font=`${u*1.3}px sans-serif`;cx.textAlign="center";cx.textBaseline="top";cx.fillText("👆",h[0]+u*.3,h[1]+u*.3+Math.sin(time*6)*4)}}
  for(const f of G.fx){cx.globalAlpha=Math.max(0,1-f.t/f.life);cx.fillStyle=f.col;if(f.sq){cx.save();cx.translate(f.x,f.y);cx.rotate(f.rot);cx.fillRect(-f.r,-f.r*.6,f.r*2,f.r*1.2);cx.restore()}else{cx.beginPath();cx.arc(f.x,f.y,f.r,0,Math.PI*2);cx.fill()}}
  cx.globalAlpha=1;
}
function drawSnake(s,time){
  const u=G.u,[c1,c2]=HEX[s.color];let P=bodyPts(s);
  let ox=0,oy=0;if(s.shake>0){const a=Math.sin(s.shake*70)*u*.08;ox=a*s.dy;oy=a*s.dx}
  if(ox||oy)P=P.map(p=>[p[0]+ox,p[1]+oy]);
  const W1=u*.62;
  const line=(w,col,cap="round")=>{cx.lineWidth=w;cx.strokeStyle=col;cx.lineCap=cap;cx.lineJoin="round";cx.beginPath();cx.moveTo(P[0][0],P[0][1]);for(const p of P)cx.lineTo(p[0],p[1]);cx.stroke()};
  cx.save();cx.translate(0,u*.07);line(W1,"rgba(0,0,0,.18)");cx.restore();
  line(W1,c2);line(W1*.78,c1);
  // escamas: puntos claros a lo largo
  cx.fillStyle="rgba(255,255,255,.28)";for(let i=2;i<P.length-3;i+=2){const p=P[i];cx.beginPath();cx.arc(p[0]-W1*.12,p[1]-W1*.12,W1*.11,0,Math.PI*2);cx.fill()}
  // brillo
  cx.save();cx.translate(-W1*.12,-W1*.14);cx.globalAlpha=.35;line(W1*.18,"#fff");cx.restore();
  // lengüita sola (sin cabeza)
  let h=pt(s,s.path.length-1+.12+s.s);if(ox||oy)h=[h[0]+ox,h[1]+oy];const ang=Math.atan2(-s.dx,s.dy);
  const fl=.75+.25*Math.sin((time||performance.now())/140+s.path.length);
  cx.save();cx.translate(h[0],h[1]);cx.rotate(ang);cx.strokeStyle="#e8213a";cx.lineCap="round";cx.lineJoin="round";
  const L1=u*.42*fl,F=u*.16;cx.lineWidth=u*.085;cx.beginPath();cx.moveTo(0,W1*.3);cx.lineTo(0,W1*.3+L1);cx.stroke();
  cx.lineWidth=u*.07;cx.beginPath();cx.moveTo(-F*.7,W1*.3+L1+F);cx.lineTo(0,W1*.3+L1);cx.lineTo(F*.7,W1*.3+L1+F);cx.stroke();
  cx.restore();
}
function hintSnake(){for(const s of G.snakes)if(s.state==="board"&&!blockOf(s))return s;return null}

/* ---------- toques ---------- */
cv.addEventListener("pointerdown",e=>{
  if(!G||modalOpen||$("#home").classList.contains("on"))return;
  const r=cv.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;
  const i=Math.floor((x-G.gx0)/G.u),j=Math.floor((y-G.gy0)/G.u);
  let id=-1;if(i>=0&&j>=0&&i<G.C&&j<G.R)id=G.occ[j][i];
  if(id<0){let best=9;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=G.C||b>=G.R)continue;const v=G.occ[b][a];if(v<0)continue;const d=di*di+dj*dj;if(d<best){best=d;id=v}}}
  if(id>=0)tapSnake(G.snakes[id]);
});

/* ---------- pista ---------- */
function useHint(){if(!G||G.over)return;const s=hintSnake();if(!s)return;
  if(S.hints>0){S.hints--;save();updHint();G.hint=s;G.usedHint=true;sfx("ding",.6);return}
  modal(T.hint,`<img class="ico" src="img/i_bulb.webp" alt=""><p>${T.hintD}</p><div class="col" id="m-c"></div>`);
  $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">${T.watch} (+3)`,async()=>{closeModal();if(await rewardVideo()){S.hints+=3;save();updHint();useHint()}},"b"));
  $("#m-c").appendChild(bigBtn(`${coinImg(34)} 60 (+3)`,()=>{if(S.coins<60){toast(T.nocoins);return}S.coins-=60;S.hints+=3;save();updCoins();updHint();closeModal();sfx("coin");useHint()},"o"));
}
$("#bs-hint").onclick=()=>{sfx("tap");useHint()};
$("#bs-restart").onclick=()=>{sfx("tap");if(G&&!G.over)startLevel(G.n)};

/* ---------- ganar / perder ---------- */
function reward(n){return (20+Math.floor(n/5)*5)*(isHard(n)?3:1)}
function onWin(){
  sfx("win");vib(40);confetti();
  const got=reward(G.n);S.coins+=got;S.lv=G.n+1;S.wins=(S.wins||0)+1;save();updCoins();
  const n=G.n;if(n>=10)pgUnlock("lv10");if(n>=50)pgUnlock("lv50");if(n>=100)pgUnlock("lv100");if(n>=500)pgUnlock("lv500");
  if(G.lost===0&&G.total>=8)pgUnlock("perfect");if(G.hard)pgUnlock("hard");if(!G.usedHint&&n>=20)pgUnlock("nohint");
  const d=today();if(S.lastDay!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.streak=S.lastDay===y?(S.streak||1)+1:1;S.lastDay=d;save();if(S.streak>=7)pgUnlock("streak7")}
  pgScore("level",n);pgScore("freed",S.freed);
  setTimeout(()=>{
    modal(G.lost===0?T.perfect:T.win,`<div id="wincoins">${coinImg(44)}+${got}</div><div class="col" id="m-c"></div>`,false);
    let dbl=false;
    const bx2=bigBtn(`<img src="img/i_video.webp" alt="">${T.x2}`,async()=>{if(dbl)return;if(await rewardVideo()){dbl=true;S.coins+=got;save();updCoins();sfx("coin");$("#wincoins").innerHTML=`${coinImg(44)}+${got*2}`;bx2.style.display="none"}},"b");
    $("#m-c").appendChild(bx2);$("#m-c").appendChild(bigBtn(T.next,()=>{closeModal();nextLevel()}));
  },900);
}
async function nextLevel(){await showInterstitial();startLevel(S.lv);maybeRate()}
function onLose(){
  sfx("lose",.7);vib(60);
  modal(T.lost,`<p>${T.lostD}</p><div class="col" id="m-c"></div>`,false);
  $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">${T.more}`,async()=>{closeModal();if(await rewardVideo()){G.hearts=3;G.over=false;drawHearts();sfx("ding")}else onLose()},"b"));
  $("#m-c").appendChild(bigBtn(`<img src="img/i_restart.webp" alt="">${T.retry}`,async()=>{closeModal();await showInterstitial();startLevel(G.n)},"o"));
}
/* ---------- calificar ---------- */
const STORE_URL="https://play.google.com/store/apps/details?id=com.dmithbuilds.snakeout";
function maybeRate(){
  if(S.rated||(S.wins||0)<4||S.rateDay===today())return false;
  if((S.wins||0)%4!==0)return false;
  setTimeout(()=>{
    S.rateDay=today();save();
    modal(T.rateT,`<div class="row" style="gap:2px;margin:4px 0">${'<img src="img/i_star.webp" style="width:54px" alt="">'.repeat(5)}</div><p>${T.rateD}</p><div class="col" id="m-c"></div>`,true);
    $("#m-c").appendChild(bigBtn(T.rate,()=>{S.rated=true;save();closeModal();openReview()}));
  },700);
  return true;
}
function openReview(){
  try{const P=window.Capacitor&&Capacitor.Plugins;if(P&&P.InAppReview){P.InAppReview.requestReview().catch(()=>{});return}}catch(e){}
  if(AM())location.href=STORE_URL;else window.open(STORE_URL,"_blank");
}

/* ---------- ajustes ---------- */
function openSettings(){
  modal(T.settings,`<div class="row" style="margin:6px 0 12px">
    <button class="tog ${sndOn?"":"off"}" id="s-snd" style="background-image:url(img/i_sound.webp)"></button>
    <button class="tog ${musOn?"":"off"}" id="s-mus" style="background-image:url(img/i_music.webp)"></button>
    <button class="tog ${vibOn?"":"off"}" id="s-vib" style="background-image:url(img/i_heart.webp)"></button></div>
    <div class="col" id="m-c"></div><a class="lnk" href="https://motorolla0875.github.io/snake-out/privacy/" target="_blank">${T.privacy}</a>`);
  $("#s-snd").onclick=()=>{sndOn=!sndOn;S.snd=sndOn;save();sfx("tap");openSettings()};
  $("#s-mus").onclick=()=>{musOn=!musOn;S.music=musOn;save();music(true);openSettings()};
  $("#s-vib").onclick=()=>{vibOn=!vibOn;S.vib=vibOn;save();vib(40);openSettings()};
  if(!$("#home").classList.contains("on")){
    $("#m-c").appendChild(bigBtn(`<img src="img/i_restart.webp" alt="">${T.retry}`,()=>{closeModal();startLevel(G.n)},"o"));
    $("#m-c").appendChild(bigBtn(`<img src="img/i_home.webp" alt="">${T.home}`,()=>{closeModal();goHome()},"b"));
  }
}
$("#b-set").onclick=()=>{sfx("tap");openSettings()};
$("#h-set").onclick=()=>{sfx("tap");openSettings()};

/* ---------- inicio ---------- */
function goHome(){
  $("#home").classList.add("on");
  $("#h-play").innerHTML=`${T.play} <small>· ${T.level} ${S.lv}</small>`;
  $("#giftdot").style.display=S.giftDay===today()?"none":"block";
  updCoins();
}
$("#h-play").onclick=async()=>{sfx("tap");music(true);$("#home").classList.remove("on");if((S.plays=(S.plays||0)+1)>1)await showInterstitial();save();startLevel(S.lv)};
$("#h-rate").onclick=()=>{sfx("tap");openReview()};
$("#h-gift").onclick=()=>{sfx("tap");
  if(S.giftDay===today()){toast(T.giftLater);return}
  const got=50;
  modal(T.gift,`<img class="ico" src="img/i_gift.webp" alt=""><p>${T.giftD}</p><div id="wincoins">${coinImg(44)}+${got}</div><div class="col" id="m-c"></div>`);
  const give=n=>{S.giftDay=today();S.coins+=n;save();updCoins();sfx("coin");closeModal();goHome()};
  $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">x2 (+${got*2})`,async()=>{if(await rewardVideo())give(got*2)},"b"));
  $("#m-c").appendChild(bigBtn(T.take,()=>give(got)));
};

/* ---------- botón atrás (Android) ---------- */
try{const App=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(App)App.addListener("backButton",()=>{
  if(modalOpen){closeModal();return}
  if(!$("#home").classList.contains("on")){goHome();return}
  App.exitApp();
})}catch(e){}


/* ---------- arranque ---------- */
(async()=>{
  await loadAll();
  resize();arrancarAnuncios();pgInit();
  const q=new URLSearchParams(location.search);
  if(q.has("lv"))S.lv=+q.get("lv");
  startLevel(S.lv);goHome();
  if(q.has("play"))$("#home").classList.remove("on");
  requestAnimationFrame(frame);
})();
window.__G=()=>G;window.__tap=s=>tapSnake(s);window.__hint=()=>hintSnake();
