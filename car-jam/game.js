"use strict";
/* ================= Car Jam: Parking Jam Puzzle ================= */
const $=s=>document.querySelector(s);
const LANG=(navigator.language||"en").slice(0,2);
const TX={
en:{level:"Level",play:"Play",win:"Great job!",next:"Next",x2:"x2 coins",lost:"No space left!",lostD:"The parking lot is full.",slot1:"+1 parking spot",reorder:"Reorder line",retry:"Retry",settings:"Settings",sound:"Sound",music:"Music",vib:"Vibration",home:"Home",privacy:"Privacy policy",
 bSlot:"Extra parking spot",bSlotD:"Adds one more parking spot for this level.",bMag:"Magnet",bMagD:"Passengers that match your parked cars jump in right away.",bTow:"Tow truck",bTowD:"Lift any car out of the jam, even if it's blocked.",
 watch:"Watch video",buy:"Buy",nocoins:"Not enough coins",maxslot:"Already at max parking spots",nomatch:"No matching passengers in line",towTap:"Tap a car to lift it",nofree:"No free parking spot!",
 tut:"Tap a car to move it. Match its color with the passengers!",blocked:"Blocked!",gift:"Daily gift",giftD:"Here are your free coins!",take:"Collect",giftLater:"Come back tomorrow for another gift",
 rateT:"Enjoying Car Jam?",rateD:"Give us 5 stars! It helps us make more levels",rate:"Rate",later:"Later",adT:"Ad",free:"FREE",hard:"Hard",hardD:"Hard level! x3 coins",
 notes:"Cars must match the passengers' color",n1t:"Your cars are waiting! 🚗",n1b:"The parking lot is full. Come clear the jam!",n2t:"Daily gift ready 🎁",n2b:"Free coins are waiting for you in Car Jam.",n3t:"New levels to solve 🧩",n3b:"Can you beat the next traffic jam?"},
es:{level:"Nivel",play:"Jugar",win:"¡Muy bien!",next:"Siguiente",x2:"x2 monedas",lost:"¡No hay lugar!",lostD:"El estacionamiento está lleno.",slot1:"+1 lugar",reorder:"Ordenar la fila",retry:"Reintentar",settings:"Ajustes",sound:"Sonido",music:"Música",vib:"Vibración",home:"Inicio",privacy:"Política de privacidad",
 bSlot:"Lugar extra",bSlotD:"Agrega un lugar más de estacionamiento en este nivel.",bMag:"Imán",bMagD:"Los pasajeros que coinciden con tus autos estacionados suben ya.",bTow:"Grúa",bTowD:"Saca cualquier auto del atasco, aunque esté bloqueado.",
 watch:"Ver video",buy:"Comprar",nocoins:"No tienes monedas suficientes",maxslot:"Ya tienes el máximo de lugares",nomatch:"No hay pasajeros de esos colores en la fila",towTap:"Toca un auto para levantarlo",nofree:"¡No hay lugar libre!",
 tut:"Toca un auto para moverlo. ¡Que coincida con el color de los pasajeros!",blocked:"¡Bloqueado!",gift:"Regalo diario",giftD:"¡Aquí tienes tus monedas gratis!",take:"Recoger",giftLater:"Vuelve mañana por otro regalo",
 rateT:"¿Te gusta Car Jam?",rateD:"¡Danos 5 estrellas! Nos ayuda a crear más niveles",rate:"Calificar",later:"Más tarde",adT:"Anuncio",free:"GRATIS",hard:"Difícil",hardD:"¡Nivel difícil! x3 monedas",notes:"",n1t:"¡Tus autos te esperan! 🚗",n1b:"El estacionamiento está lleno. ¡Vení a destrabar el atasco!",n2t:"Regalo diario listo 🎁",n2b:"Tenés monedas gratis esperándote en Car Jam.",n3t:"Nuevos niveles para resolver 🧩",n3b:"¿Podés con el próximo atasco?"},
pt:{level:"Nível",play:"Jogar",win:"Muito bem!",next:"Próximo",x2:"x2 moedas",lost:"Sem vagas!",lostD:"O estacionamento está cheio.",slot1:"+1 vaga",reorder:"Organizar a fila",retry:"Tentar de novo",settings:"Configurações",sound:"Som",music:"Música",vib:"Vibração",home:"Início",privacy:"Política de privacidade",
 bSlot:"Vaga extra",bSlotD:"Adiciona mais uma vaga neste nível.",bMag:"Ímã",bMagD:"Os passageiros que combinam com seus carros estacionados entram na hora.",bTow:"Guincho",bTowD:"Tira qualquer carro do engarrafamento, mesmo bloqueado.",
 watch:"Ver vídeo",buy:"Comprar",nocoins:"Moedas insuficientes",maxslot:"Você já tem o máximo de vagas",nomatch:"Não há passageiros dessas cores na fila",towTap:"Toque em um carro para levantá-lo",nofree:"Não há vaga livre!",
 tut:"Toque em um carro para movê-lo. Combine a cor com os passageiros!",blocked:"Bloqueado!",gift:"Presente diário",giftD:"Aqui estão suas moedas grátis!",take:"Pegar",giftLater:"Volte amanhã para outro presente",
 rateT:"Curtindo Car Jam?",rateD:"Dê 5 estrelas! Isso nos ajuda a criar mais níveis",rate:"Avaliar",later:"Mais tarde",adT:"Anúncio",free:"GRÁTIS",hard:"Difícil",hardD:"Nível difícil! x3 moedas",notes:"",n1t:"Seus carros estão esperando! 🚗",n1b:"O estacionamento está cheio. Venha desfazer o engarrafamento!",n2t:"Presente diário pronto 🎁",n2b:"Moedas grátis esperando por você no Car Jam.",n3t:"Novos níveis para resolver 🧩",n3b:"Consegue vencer o próximo engarrafamento?"}};
const T=TX[LANG]||TX.en;

/* ---------- guardado ---------- */
const S=(()=>{try{return JSON.parse(localStorage.getItem("carjam"))||{}}catch(e){return{}}})();
if(S.lv==null)S.lv=1;if(S.coins==null)S.coins=100;if(!S.inv)S.inv={slot:1,mag:1,tow:1};
const save=()=>{try{localStorage.setItem("carjam",JSON.stringify(S))}catch(e){}};
const today=()=>new Date().toISOString().slice(0,10);

/* ---------- imágenes ---------- */
const COLORS=["red","orange","yellow","green","cyan","blue","purple","pink"];
const HEX={red:"#ff4d4d",orange:"#ff9a2e",yellow:"#ffd93b",green:"#45c936",cyan:"#2fd8c8",blue:"#3d7bff",purple:"#a55eea",pink:"#ff7ac6",gray:"#9aa0a6"};
const TYPES={small:{len:3,cap:4},suv:{len:3,cap:6},bus:{len:4,cap:8}};
const THEMES=[{k:"park",c:"#c3e6a9",e:"#7fbf9c",ln:"rgba(255,255,255,.85)"},{k:"beach",c:"#f3e2b8",e:"#d8b27e",ln:"rgba(150,105,60,.75)"},{k:"snow",c:"#e4eefa",e:"#9fb6d8",ln:"rgba(255,255,255,.9)"},{k:"fair",c:"#f7d6e8",e:"#b98ab8",ln:"rgba(255,255,255,.85)"},{k:"desert",c:"#f1cfa5",e:"#b8733f",ln:"rgba(255,240,220,.85)"},{k:"sea",c:"#bfe8e6",e:"#4c9ea0",ln:"rgba(255,255,255,.85)"}];
const IM={};
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function loadAll(){
  const L=[];
  for(const t in TYPES)for(const c of [...COLORS,"gray"])L.push(`car_${t}_${c}`);
  for(const c of [...COLORS,"gray"])L.push(`p_${c}_0`,`p_${c}_1`);
  THEMES.forEach(t=>L.push("bg_"+t.k,"road_"+t.k,"floor_"+t.k));
  await Promise.all(L.map(n=>loadImg(`img/${n}.webp`).then(i=>{IM[n]=i})));
}

/* ---------- sonido ---------- */
let sndOn=S.snd!==false,musOn=S.music!==false,vibOn=S.vib!==false;
const SFX={};["tap","horn","leave","bump","pop","ding","win","lose","coin"].forEach(n=>{const a=new Audio(`snd/${n}.mp3`);a.preload="auto";SFX[n]=a});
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
// Bloques reales de AdMob (cuenta dmith.builds, app Car Jam ca-app-pub-2217401957684585~3255210412)
const ADS={banner:"ca-app-pub-2217401957684585/7050471846",inter:"ca-app-pub-2217401957684585/4229701533",premio:"ca-app-pub-2217401957684585/5622674252",last:Date.now(),gap:120000};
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

/* ---------- canvas y medidas ---------- */
const cv=$("#cv"),cx=cv.getContext("2d");
let W=0,H=0,DPR=1,LY={};
function resize(){
  const a=$("#app");W=a.clientWidth;H=a.clientHeight;DPR=Math.min(2.5,window.devicePixelRatio||1);
  cv.width=W*DPR|0;cv.height=H*DPR|0;layout();
}
window.addEventListener("resize",resize);
function layout(){
  const sat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat"))||0;
  const sw=Math.min((W-16)/7,74);
  const sceneH=Math.max(112,Math.min(W*.34,175))+sat+8;
  const parkY=sceneH,parkH=sw*1.5,roadY=parkY+parkH,roadH=sw*.62;
  const boardTop=roadY+roadH,boardBot=H-84;
  const lane=Math.min(sw*.55,30);
  LY={sat,sw,sceneH,parkY,parkH,roadY,roadH,boardTop,boardBot,lane,roadCY:roadY+roadH/2};
  // pasajeros
  LY.ph=Math.min(sw*1.05,(sceneH-sat)*.46);LY.ps=LY.ph*.42;LY.qY=sceneH-LY.ph*.18;LY.qX=W*.5-LY.ps*0.5;
  if(G)gridLayout();
}
function gridLayout(){
  const {lane,boardTop,boardBot}=LY;
  const availW=W-2*lane-4,availH=boardBot-boardTop-lane-6;
  const u=Math.min(availW/G.C,availH/G.R);
  G.u=u;G.gx0=(W-G.C*u)/2;G.gy0=boardTop+6+Math.max(0,(availH-G.R*u)/2);
  G.laneL=Math.max(lane*.55,G.gx0-lane*.6);G.laneR=Math.min(W-lane*.55,G.gx0+G.C*u+lane*.6);G.laneB=G.gy0+G.R*u+lane*.6;
}
// posiciones de lugares de estacionamiento (7, el 7º bloqueado si no hay extra)
function slotPos(i){const {sw,parkY,parkH}=LY;const tot=7;const x0=(W-sw*tot)/2;return {x:x0+sw*(i+.5),y:parkY+parkH*.5}}

/* ---------- aleatorio con semilla ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- generador de niveles ---------- */
const SHAPES=["rect","heart","circle","diamond","rect","hex","rect","heart","circle","cross"];
function inShape(sh,x,y,C,R){ // x,y celda; normaliza a -1..1
  const nx=(x+.5)/C*2-1,ny=(y+.5)/R*2-1;
  switch(sh){
    case "circle":return nx*nx+ny*ny<=1.02;
    case "diamond":return Math.abs(nx)+Math.abs(ny)<=1.15;
    case "heart":{const X=nx*1.15,Y=-ny*1.15+.25;const q=X*X+Y*Y-1;return q*q*q-X*X*Y*Y*Y<=0.02}
    case "hex":return Math.abs(ny)<=.95&&Math.abs(nx)+Math.abs(ny)*.5<=1.05;
    case "cross":return Math.abs(nx)<.45||Math.abs(ny)<.42;
    default:return true;
  }
}
function isHard(n){return n>=10&&n%10===0}
function params(n){
  const C=Math.min(18,8+2*Math.floor((n-1)/3));
  const hard=isHard(n),late=Math.max(0,n-27);
  return {
    C,R:Math.min(22,Math.round(C*1.18/2)*2),hard,
    colors:Math.min(8,3+Math.floor((n-1)/3)+(hard?1:0)),
    density:hard?.98:Math.min(.97,.62+n*.02),
    win:(n<3?1:n<8?2:n<20?3:n<45?4:5)+(hard&&n>=8?1:0),
    mystery:n>=9?Math.min(hard?.45:.38,.08+(n-9)*.012+late*.002+(hard?.1:0)):0,
    bus:n>=3,
    shape:n<5?"rect":SHAPES[(n-5)%SHAPES.length],
  };
}
function genLevel(n){
  const P=params(n),r=rng(n*7919+13);
  const {C,R}=P;
  const occ=Array.from({length:R},()=>new Int16Array(C).fill(-1));
  let cars=[];
  const fits=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||j<0||i>=C||j>=R||occ[j][i]>=0||!inShape(P.shape,i,j,C,R))return false}return true};
  // 1) llenar el tablero de autos (empaquetado denso)
  const cells=[];for(let j=0;j<R;j++)for(let i=0;i<C;i++)cells.push([i,j]);
  // recorrido por filas con un poco de desorden para que no quede todo igual
  for(const [i,j] of cells){
    if(occ[j][i]>=0||!inShape(P.shape,i,j,C,R))continue;
    if(r()>P.density)continue;
    const opts=[];
    for(const type of (P.bus?["bus","suv","small"]:["suv","small"])){const len=TYPES[type].len;
      opts.push({type,w:2,h:len},{type,w:len,h:2});}
    for(let k=opts.length-1;k>0;k--){const q=Math.floor(r()*(k+1));[opts[k],opts[q]]=[opts[q],opts[k]]}
    // preferir columnas/filas alineadas
    for(const o of opts){if((o.w===2&&i%2)||(o.h===2&&j%2))continue;if(fits(i,j,o.w,o.h)){const id=cars.length;for(let y=j;y<j+o.h;y++)for(let x=i;x<i+o.w;x++)occ[y][x]=id;cars.push({id,type:o.type,gx:i,gy:j,w:o.w,h:o.h,cap:TYPES[o.type].cap});break}}
  }
  // 2) asignar direcciones sacando autos que tienen salida (así siempre hay solución)
  const clear=(c,d)=>{const {gx:x,gy:y,w,h}=c;
    if(d==="u"){for(let j=0;j<y;j++)for(let i=x;i<x+w;i++)if(occ[j][i]>=0)return false}
    if(d==="d"){for(let j=y+h;j<R;j++)for(let i=x;i<x+w;i++)if(occ[j][i]>=0)return false}
    if(d==="l"){for(let i=0;i<x;i++)for(let j=y;j<y+h;j++)if(occ[j][i]>=0)return false}
    if(d==="r"){for(let i=x+w;i<C;i++)for(let j=y;j<y+h;j++)if(occ[j][i]>=0)return false}
    return true};
  const left=new Set(cars.map(c=>c.id));const order=[];
  while(left.size){
    const cand=[];
    for(const id of left){const c=cars[id];const ds=(c.w===2?["u","d"]:["l","r"]).filter(d=>clear(c,d));if(ds.length)cand.push([id,ds])}
    if(!cand.length){ // no debería pasar: sacar uno al azar
      const id=[...left][Math.floor(r()*left.size)];const c=cars[id];c.drop=true;left.delete(id);for(let y=c.gy;y<c.gy+c.h;y++)for(let x=c.gx;x<c.gx+c.w;x++)occ[y][x]=-1;continue}
    // elegir al azar, con preferencia por los del medio (así el atasco se abre desde varios lados)
    const [id,ds]=cand[Math.floor(r()*cand.length)];const c=cars[id];
    c.dir=ds[Math.floor(r()*ds.length)];order.push(id);left.delete(id);
    for(let y=c.gy;y<c.gy+c.h;y++)for(let x=c.gx;x<c.gx+c.w;x++)occ[y][x]=-1;
  }
  cars=cars.filter(c=>!c.drop);const map={};cars.forEach((c,i)=>{map[c.id]=i;c.id=i});
  const ord=order.map(id=>map[id]);ord.forEach((id,i)=>cars[id].ord=i);
  // colores repartidos
  const pal=COLORS.slice();for(let i=pal.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pal[i],pal[j]]=[pal[j],pal[i]]}
  const use=pal.slice(0,P.colors);
  cars.forEach(c=>{c.color=use[Math.floor(r()*use.length)];c.hidden=P.mystery>0&&r()<P.mystery});
  // fila de pasajeros siguiendo el orden de solución con una ventana de autos
  const queue=[];const rem={};cars.forEach(c=>rem[c.id]=c.cap);
  let k=0;const win=[];
  while(k<ord.length||win.length){
    while(win.length<P.win&&k<ord.length)win.push(ord[k++]);
    const wi=P.win===1?0:Math.floor(r()*win.length);const id=win[wi];
    const c=cars[id];const chunk=P.win===1?rem[id]:Math.min(rem[id],1+Math.floor(r()*Math.max(1,c.cap/2)));
    for(let q=0;q<chunk;q++)queue.push(c.color);
    rem[id]-=chunk;if(rem[id]<=0)win.splice(wi,1);
  }
  return {P,cars,queue};
}

/* ---------- estado de juego ---------- */
let G=null;
function startLevel(n){
  const L=genLevel(n);
  G={n,C:L.P.C,R:L.P.R,shape:L.P.shape,theme:THEMES[Math.floor((n-1)/5)%THEMES.length],
    cars:L.cars.map(c=>Object.assign(c,{state:"board",seats:0,incoming:0,shake:0,x:0,y:0,ang:0,sc:1,slot:-1})),
    queue:L.queue.slice(),total:L.queue.length,qShift:0,
    slots:Array(7).fill(null),nslots:6,flyers:[],fx:[],boardT:0,over:false,towMode:false,
    tut:n===1,idle:0,started:performance.now(),moves:0};
  G.occ=Array.from({length:G.R},()=>new Int16Array(G.C).fill(-1));
  G.cars.forEach(c=>{for(let j=c.gy;j<c.gy+c.h;j++)for(let i=c.gx;i<c.gx+c.w;i++)G.occ[j][i]=c.id});
  const mk=(n,sc)=>{const im=IM[n];if(!im)return null;const p=cx.createPattern(im,"repeat");try{p.setTransform(new DOMMatrix().scale(sc))}catch(e){}return p};
  G.patRoad=mk("road_"+G.theme.k,.42);G.patFloor=mk("floor_"+G.theme.k,.36);
  gridLayout();
  $("#lvl").textContent=isHard(n)?`${T.level} ${n} · ${T.hard}`:`${T.level} ${n}`;$("#lvl").classList.toggle("hard",isHard(n));if(isHard(n))setTimeout(()=>toast(T.hardD),400);
  musIdx=Math.floor((n-1)/5)%2;if(musWant)music(true);
  setTowMode(false);updBoost();
}
const DV={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
const ANG={u:0,r:Math.PI/2,d:Math.PI,l:-Math.PI/2};
function carBoardPos(c){return {x:G.gx0+(c.gx+c.w/2)*G.u,y:G.gy0+(c.gy+c.h/2)*G.u}}
function findBlock(c){
  const {C,R,occ}=G;let k=0;
  while(true){
    k++;let cells=[];
    if(c.dir==="u"){const y=c.gy-k;if(y<0)return null;for(let i=c.gx;i<c.gx+c.w;i++)cells.push(occ[y][i])}
    if(c.dir==="d"){const y=c.gy+c.h-1+k;if(y>=R)return null;for(let i=c.gx;i<c.gx+c.w;i++)cells.push(occ[y][i])}
    if(c.dir==="l"){const x=c.gx-k;if(x<0)return null;for(let j=c.gy;j<c.gy+c.h;j++)cells.push(occ[j][x])}
    if(c.dir==="r"){const x=c.gx+c.w-1+k;if(x>=C)return null;for(let j=c.gy;j<c.gy+c.h;j++)cells.push(occ[j][x])}
    const hit=cells.find(v=>v>=0&&v!==c.id);if(hit!==undefined)return {gap:k-1,car:G.cars[hit]};
  }
}
function freeSlot(){for(let i=0;i<G.nslots;i++)if(!G.slots[i])return i;return -1}
function removeFromGrid(c){for(let j=c.gy;j<c.gy+c.h;j++)for(let i=c.gx;i<c.gx+c.w;i++)if(G.occ[j][i]===c.id)G.occ[j][i]=-1}

function tapCar(c){
  if(G.over)return;
  G.idle=0;
  if(G.towMode){towCar(c);return}
  const b=findBlock(c);
  const p=carBoardPos(c);const [dx,dy]=DV[c.dir];
  if(b){ // choca
    const dist=b.gap*G.u+G.u*.25;
    c.state="bump";c.x=p.x;c.y=p.y;c.ang=ANG[c.dir];
    c.path=[{x:p.x+dx*dist,y:p.y+dy*dist,sp:900},{x:p.x,y:p.y,sp:500}];
    c.onSeg=i=>{if(i===0){b.car.shake=.35;sfx("bump",.9);sfx("horn",.5,700);vib(30)}};
    c.onEnd=()=>{c.state="board"};
    return;
  }
  const si=freeSlot();
  if(si<0){c.shake=.35;sfx("bump");toast(T.nofree);flashSlots();return}
  G.moves++;G.tut=false;
  removeFromGrid(c);G.slots[si]=c;c.slot=si;
  c.state="drive";c.x=p.x;c.y=p.y;c.ang=ANG[c.dir];
  sfx("leave",.6,120);vib(12);
  if(c.hidden){c.hidden=false;puff(p.x,p.y,HEX[c.color])}
  const sp=slotPos(si),{roadCY}=LY,v=1100;
  const P=[];
  if(c.dir==="u")P.push({x:p.x,y:roadCY,sp:v});
  if(c.dir==="l"||c.dir==="r"){const lx=c.dir==="l"?G.laneL:G.laneR;P.push({x:lx,y:p.y,sp:v},{x:lx,y:roadCY,sp:v})}
  if(c.dir==="d"){const lx=p.x<W/2?G.laneL:G.laneR;P.push({x:p.x,y:G.laneB,sp:v},{x:lx,y:G.laneB,sp:v},{x:lx,y:roadCY,sp:v})}
  P.push({x:sp.x,y:roadCY,sp:v},{x:sp.x,y:sp.y,sp:600,park:true});
  c.path=P;c.onSeg=null;c.onEnd=()=>{c.state="park";c.ang=0;sfx("pop",.5)};
}
function towCar(c){
  const si=freeSlot();if(si<0){toast(T.nofree);return}
  setTowMode(false);S.inv.tow--;save();updBoost();
  const p=carBoardPos(c);removeFromGrid(c);G.slots[si]=c;c.slot=si;
  if(c.hidden)c.hidden=false;
  c.state="tow";c.x=p.x;c.y=p.y;c.ang=ANG[c.dir];c.t=0;c.from=p;c.to=slotPos(si);
  sfx("leave",.6);vib(20);
}
function setTowMode(on){if(!G)return;G.towMode=on;$("#tapmode").style.display=on?"block":"none";$("#tapmode").textContent=T.towTap;$("#bs-tow").classList.toggle("on",on)}
let slotFlash=0;function flashSlots(){slotFlash=.8}

/* ---------- pasajeros ---------- */
function qPosR(i){ // la fila va de izquierda (frente) hacia la derecha
  const f=LY.ps;const x0=Math.max(LY.ps*1.2,W*.06);return {x:x0+(i+G.qShift)*f,y:LY.qY}}
function boardStep(dt){
  G.boardT-=dt;
  if(G.qShift>0)G.qShift=Math.max(0,G.qShift-dt*9);
  if(G.boardT>0||!G.queue.length)return;
  const col=G.queue[0];
  // auto estacionado del mismo color con lugar (el que llegó primero)
  let best=null;
  for(let i=0;i<7;i++){const c=G.slots[i];if(c&&c.state==="park"&&c.color===col&&c.seats+c.incoming<c.cap){best=c;break}}
  if(!best)return;
  const from=qPosR(0);G.queue.shift();G.qShift+=1;
  launchFlyer(col,from,best);G.boardT=.085;
}
function launchFlyer(col,from,car){car.incoming++;const to=slotPos(car.slot);G.flyers.push({col,x0:from.x,y0:from.y-LY.ph*.5,x1:to.x,y1:to.y,t:0,car})}
function flyersStep(dt){
  for(const f of G.flyers){f.t+=dt/.32;if(f.t>=1&&!f.done){f.done=true;const c=f.car;c.incoming--;c.seats++;c.bounce=.2;sfx("pop",.55,45);
    if(c.seats>=c.cap){c.full=.45;sfx("ding",.6)}}}
  G.flyers=G.flyers.filter(f=>!f.done);
}
function magnet(){
  let any=false;
  for(let i=0;i<7;i++){const c=G.slots[i];if(!c||c.state!=="park")continue;
    let need=c.cap-c.seats-c.incoming;
    for(let q=0;q<G.queue.length&&need>0;q++){if(G.queue[q]===c.color){const from=qPosR(Math.min(q,18));G.queue.splice(q,1);q--;need--;launchFlyer(c.color,from,c);any=true}}}
  return any;
}
function reorderQueue(){ // pasa adelante los que tienen auto esperando
  const need={};for(const c of G.slots)if(c&&(c.state==="park"||c.state==="drive"||c.state==="tow"))need[c.color]=(need[c.color]||0)+c.cap-c.seats-c.incoming;
  const front=[],back=[];for(const col of G.queue){if(need[col]>0){front.push(col);need[col]--}else back.push(col)}
  G.queue=front.concat(back);
}

/* ---------- efectos ---------- */
function puff(x,y,col,n=12){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=60+Math.random()*140;G.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:.5+Math.random()*.3,col,r:3+Math.random()*4})}}
function confetti(){for(let i=0;i<90;i++)G.fx.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*80,vy:120+Math.random()*160,t:0,life:3,col:HEX[COLORS[i%8]],r:4+Math.random()*4,sq:1,rot:Math.random()*6})}

/* ---------- ciclo principal ---------- */
let lastT=performance.now(),running=true;
function frame(t){
  const dt=Math.min(.05,(t-lastT)/1000);lastT=t;
  if(G&&!document.hidden)update(dt);
  draw(t/1000);
  requestAnimationFrame(frame);
}
function moveAlong(c,dt){
  let rest=dt;
  while(rest>0&&c.path&&c.path.length){
    const p=c.path[0];const dx=p.x-c.x,dy=p.y-c.y;const d=Math.hypot(dx,dy);
    if(d>0.5){const ta=Math.atan2(dx,-dy);if(c.state!=="bump")c.ang=lerpAng(c.ang,ta,Math.min(1,rest*14));}
    const step=p.sp*rest;
    if(step>=d){c.x=p.x;c.y=p.y;rest-=d/p.sp;c.path.shift();c.segI=(c.segI||0)+1;c.onSeg&&c.onSeg(c.segI-1);}
    else{c.x+=dx/d*step;c.y+=dy/d*step;rest=0}
  }
  if(c.path&&!c.path.length){c.path=null;c.segI=0;const f=c.onEnd;c.onEnd=null;f&&f()}
}
function lerpAng(a,b,k){let d=b-a;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;return a+d*k}
function update(dt){
  if(slotFlash>0)slotFlash-=dt;
  for(const c of G.cars){
    if(c.shake>0)c.shake-=dt;
    if(c.bounce>0)c.bounce-=dt;
    if(c.state==="bump"||c.state==="drive"||c.state==="leave")moveAlong(c,dt);
    if(c.state==="tow"){c.t+=dt/.75;const k=Math.min(1,c.t),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      c.x=c.from.x+(c.to.x-c.from.x)*e;c.y=c.from.y+(c.to.y-c.from.y)*e-Math.sin(k*Math.PI)*90;c.sc=1+Math.sin(k*Math.PI)*.35;c.ang=lerpAng(c.ang,0,dt*5);
      if(k>=1){c.state="park";c.sc=1;c.ang=0;sfx("pop",.6)}}
    if(c.state==="park"&&c.full!==undefined&&c.full>0&&c.incoming===0){c.full-=dt;if(c.full<=0)leaveCar(c)}
  }
  boardStep(dt);flyersStep(dt);
  for(const f of G.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.sq)f.vy+=300*dt;else f.rot+=dt*4}
  G.fx=G.fx.filter(f=>f.t<f.life);
  if(!G.over&&!modalOpen){G.idle+=dt;checkEnd()}
}
function leaveCar(c){
  c.full=undefined;c.state="leave";const sp=slotPos(c.slot);const {roadCY}=LY;
  c.x=sp.x;c.y=sp.y;c.ang=0;
  c.path=[{x:sp.x,y:roadCY,sp:500},{x:W+80,y:roadCY,sp:1100}];
  c.onSeg=i=>{if(i===0){G.slots[c.slot]=null;c.slot=-1}};
  c.onEnd=()=>{c.state="gone";coinPop()};
  sfx("leave",.5,150);
}
function coinPop(){}
function checkEnd(){
  const active=G.cars.some(c=>c.state==="drive"||c.state==="tow"||c.state==="bump"||c.state==="leave"||(c.state==="park"&&(c.incoming>0||c.full!==undefined)))||G.flyers.length;
  if(!G.queue.length&&!active&&G.cars.every(c=>c.state==="gone")){G.over=true;setTimeout(onWin,500);return}
  if(active||!G.queue.length)return;
  const col=G.queue[0];
  const match=G.slots.some(c=>c&&c.state==="park"&&c.color===col&&c.seats<c.cap);
  if(match)return;
  if(freeSlot()>=0)return;
  G.over=true;setTimeout(onLose,450);
}

/* ---------- dibujo ---------- */
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function draw(time){
  cx.setTransform(DPR,0,0,DPR,0,0);
  cx.clearRect(0,0,W,H);
  if(!G){return}
  const th=G.theme;
  drawScene(time);
  // estacionamiento
  const {parkY,parkH,roadY,roadH,sw,boardTop}=LY;
  cx.fillStyle=G.patRoad||"#6c7489";cx.fillRect(0,parkY,W,H-parkY);
  // acera entre escena y estacionamiento
  cx.fillStyle="#e8e4dc";cx.fillRect(0,parkY-4,W,6);
  for(let i=0;i<7;i++){
    const p=slotPos(i);const locked=i>=G.nslots;
    cx.strokeStyle=slotFlash>0&&!locked?`rgba(255,90,90,${.5+.5*Math.sin(time*30)})`:th.ln;cx.lineWidth=3;cx.setLineDash([7,6]);
    cx.beginPath();cx.moveTo(p.x-sw/2+2,parkY+6);cx.lineTo(p.x-sw/2+2,parkY+parkH-4);cx.moveTo(p.x+sw/2-2,parkY+6);cx.lineTo(p.x+sw/2-2,parkY+parkH-4);cx.moveTo(p.x-sw/2+2,parkY+6);cx.lineTo(p.x+sw/2-2,parkY+6);cx.stroke();cx.setLineDash([]);
    if(locked){cx.globalAlpha=.85;const im=IMG_LOCK;if(im)cx.drawImage(im,p.x-sw*.32,p.y-sw*.32,sw*.64,sw*.64);cx.globalAlpha=1}
  }
  // calle
  cx.fillStyle="rgba(0,0,0,.16)";cx.fillRect(0,roadY,W,roadH);
  cx.strokeStyle=th.ln;cx.lineWidth=3;cx.setLineDash([18,14]);cx.beginPath();cx.moveTo(0,LY.roadCY);cx.lineTo(W,LY.roadCY);cx.stroke();cx.setLineDash([]);
  // tablero
  const {gx0,gy0,u,C,R}=G;const pad=u*.5;
  cx.fillStyle="rgba(0,0,0,.08)";cx.fillRect(0,boardTop,W,H-boardTop);
  cx.save();cx.shadowColor="rgba(0,0,0,.25)";cx.shadowBlur=12;cx.shadowOffsetY=4;
  cx.fillStyle=th.e;rr(gx0-pad,gy0-pad,C*u+pad*2,R*u+pad*2,u*1.2);cx.fill();cx.restore();
  cx.fillStyle=G.patFloor||th.c;rr(gx0-pad+5,gy0-pad+5,C*u+pad*2-10,R*u+pad*2-10,u*1.0);cx.fill();
  // forma (sombra suave de la silueta)
  if(G.shape!=="rect"){cx.fillStyle="rgba(255,255,255,.28)";for(let j=0;j<R;j++)for(let i=0;i<C;i++)if(inShape(G.shape,i,j,C,R))cx.fillRect(gx0+i*u,gy0+j*u,u+.5,u+.5)}
  // autos en el tablero
  const board=G.cars.filter(c=>c.state==="board").sort((a,b)=>a.gy-b.gy);
  for(const c of board){const p=carBoardPos(c);drawCar(c,p.x,p.y,ANG[c.dir],boardW(),c.len||TYPES[c.type].len*u,true,time)}
  // pista de ayuda
  if((G.tut||(G.idle>8&&G.n<=6))&&!G.over){const h=hintCar();if(h){const p=carBoardPos(h);const k=(time*2)%1;cx.strokeStyle=`rgba(255,255,255,${1-k})`;cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y,u*(1.6+k*1.4),0,Math.PI*2);cx.stroke();drawHand(p.x+u*.6,p.y+u*.6+Math.sin(time*6)*5)}}
  // estacionados
  for(let i=0;i<7;i++){const c=G.slots[i];if(c&&c.state==="park"){const p=slotPos(i);const b=c.bounce>0?1+Math.sin(c.bounce*30)*.05:1;drawCar(c,p.x,p.y,0,sw*.74*b,null,false,time);drawSeats(c,p.x,p.y,sw*.74)}}
  // en movimiento
  for(const c of G.cars)if(c.state==="drive"||c.state==="bump"||c.state==="leave"||c.state==="tow"){
    let wd=boardW();
    if(c.state==="drive"){const k=Math.max(0,Math.min(1,(c.y-LY.roadY)/Math.max(1,G.gy0-LY.roadY)));wd=sw*.74+(boardW()-sw*.74)*k}
    if(c.state==="leave"||c.state==="tow")wd=sw*.74;
    if(c.state==="tow")wd*=c.sc;
    drawCar(c,c.x,c.y,c.ang,wd,null,c.state==="bump",time);
  }
  // pasajeros volando
  for(const f of G.flyers){const k=Math.min(1,f.t);const x=f.x0+(f.x1-f.x0)*k,y=f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*60;const s=1-k*.45;drawPerson(f.col,x,y+LY.ph*.5*s,LY.ph*s,1)}
  // efectos
  for(const f of G.fx){cx.globalAlpha=Math.max(0,1-f.t/f.life);cx.fillStyle=f.col;if(f.sq){cx.save();cx.translate(f.x,f.y);cx.rotate(f.rot);cx.fillRect(-f.r,-f.r*.6,f.r*2,f.r*1.2);cx.restore()}else{cx.beginPath();cx.arc(f.x,f.y,f.r,0,Math.PI*2);cx.fill()}}
  cx.globalAlpha=1;
}
function boardW(){return 2*G.u*.9}
let IMG_LOCK=null,IMG_HAND=null;
function drawHand(x,y){cx.save();cx.font=`${G.u*2.6}px sans-serif`;cx.textAlign="center";cx.textBaseline="top";cx.fillText("👆",x,y);cx.restore()}
function hintCar(){
  const col=G.queue[0];let any=null;
  for(let k=G.cars.length-1;k>=0;k--){const c=G.cars[k];if(c.state!=="board")continue;if(!findBlock(c)){if(!c.hidden&&c.color===col)return c;if(!any)any=c}}
  return any;
}
function drawScene(time){
  const {sceneH,qY,ph,ps}=LY;const bg=IM["bg_"+G.theme.k];
  if(bg){let s=W/bg.width;let ih=bg.height*s;if(ih<sceneH*1.05){s=sceneH*1.05/bg.height;ih=bg.height*s}const iw=bg.width*s;
    let oy=qY-0.79*ih;oy=Math.min(0,Math.max(sceneH-ih,oy));cx.drawImage(bg,(W-iw)/2,oy,iw,ih)}
  // fila
  const n=Math.min(G.queue.length,Math.ceil(W/ps)+1);
  for(let i=n-1;i>=0;i--){const p=qPosR(i);drawPerson(G.queue[i],p.x,p.y+Math.sin(time*5+i)*(i===0?2:1),ph,0)}
  // contador
  const txt=String(G.queue.length);cx.font=`900 ${Math.round(ph*.3)}px system-ui,sans-serif`;
  const tw=cx.measureText(txt).width+ph*.55;const bx=W-tw-8,by=LY.sat+58;
  cx.fillStyle="rgba(40,52,80,.78)";rr(bx,by,tw,ph*.42,ph*.21);cx.fill();
  cx.fillStyle="#fff";cx.textAlign="right";cx.textBaseline="middle";cx.fillText(txt,bx+tw-ph*.14,by+ph*.21+1);
  const pi=IM.p_blue_0;if(pi)cx.drawImage(pi,bx+ph*.08,by+ph*.03,ph*.36*pi.width/pi.height,ph*.36);
}
function drawPerson(col,x,y,h,pose){const im=IM[`p_${col}_${pose}`];if(!im)return;const w=h*im.width/im.height;
  cx.fillStyle="rgba(0,0,0,.18)";cx.beginPath();cx.ellipse(x,y,w*.35,h*.06,0,0,Math.PI*2);cx.fill();cx.drawImage(im,x-w/2,y-h,w,h)}
function drawCar(c,x,y,ang,wd,maxLen,onBoard,time){
  const im=IM[`car_${c.type}_${c.hidden?"gray":c.color}`];if(!im)return;
  let ln=wd*im.height/im.width;if(maxLen&&ln>maxLen*.97){ln=maxLen*.97}
  let sx=0;if(c.shake>0)sx=Math.sin(c.shake*60)*G.u*.18;
  cx.save();cx.translate(x,y);cx.rotate(ang);cx.translate(sx,0);
  cx.fillStyle="rgba(0,0,0,.22)";rr(-wd*.46,-ln*.44+3,wd*.92,ln*.92,wd*.3);cx.fill();
  cx.drawImage(im,-wd/2,-ln/2,wd,ln);
  if(onBoard){ // flecha
    const a=wd*.36;cx.translate(0,ln*.06);
    cx.beginPath();cx.moveTo(0,-a);cx.lineTo(a*.85,-a*.05);cx.lineTo(a*.32,-a*.05);cx.lineTo(a*.32,a*.85);cx.lineTo(-a*.32,a*.85);cx.lineTo(-a*.32,-a*.05);cx.lineTo(-a*.85,-a*.05);cx.closePath();
    cx.lineJoin="round";cx.lineWidth=Math.max(2,wd*.07);cx.strokeStyle="rgba(30,40,60,.55)";cx.stroke();cx.fillStyle="#fff";cx.fill();
    if(c.hidden){cx.rotate(-ang);cx.font=`900 ${wd*.42}px system-ui,sans-serif`;cx.textAlign="center";cx.textBaseline="middle";cx.lineWidth=3;cx.strokeStyle="#4b5563";cx.strokeText("?",0,-wd*.02);cx.fillStyle="#ffe066";cx.fillText("?",0,-wd*.02)}
  }
  cx.restore();
}
function drawSeats(c,x,y,wd){
  const cols=2,rows=Math.ceil(c.cap/2);const r=wd*.14;const gapx=wd*.32,gapy=r*2.3;
  const y0=y-(rows-1)*gapy/2;
  for(let k=0;k<c.cap;k++){const i=k%cols,j=Math.floor(k/cols);const px=x+(i-.5)*gapx,py=y0+j*gapy;
    cx.beginPath();cx.arc(px,py,r,0,Math.PI*2);cx.fillStyle=k<c.seats?HEX[c.color]:"rgba(255,255,255,.55)";cx.fill();cx.lineWidth=2;cx.strokeStyle="rgba(30,40,60,.6)";cx.stroke()}
}

/* ---------- toques ---------- */
cv.addEventListener("pointerdown",e=>{
  if(!G||modalOpen||$("#home").classList.contains("on"))return;
  const r=cv.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;
  const i=Math.floor((x-G.gx0)/G.u),j=Math.floor((y-G.gy0)/G.u);
  let id=-1;
  if(i>=0&&j>=0&&i<G.C&&j<G.R)id=G.occ[j][i];
  if(id<0){ // tolerancia: buscar la celda vecina más cercana
    let best=1e9;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=G.C||b>=G.R)continue;const v=G.occ[b][a];if(v<0)continue;const d=di*di+dj*dj;if(d<best){best=d;id=v}}}
  if(id>=0){const c=G.cars[id];if(c.state==="board"){sfx("tap",.4);tapCar(c)}}
});

/* ---------- ayudas ---------- */
const BOOST={slot:{ico:"i_slot",price:120,t:()=>T.bSlot,d:()=>T.bSlotD},mag:{ico:"i_magnet",price:90,t:()=>T.bMag,d:()=>T.bMagD},tow:{ico:"i_tow",price:100,t:()=>T.bTow,d:()=>T.bTowD}};
function updBoost(){for(const k in BOOST){const b=$(`#bs-${k} b`);const n=S.inv[k]||0;b.textContent=n>0?n:"+";b.className=n>0?"":"ad"}}
function canUse(k){
  if(k==="slot"&&G.nslots>=7){toast(T.maxslot);return false}
  if(k==="mag"&&!G.slots.some(c=>c&&c.state==="park"&&G.queue.includes(c.color)&&c.seats+c.incoming<c.cap)){toast(T.nomatch);return false}
  return true;
}
function applyBoost(k){logro("use_"+k);
  if(k==="slot"){G.nslots=7;sfx("ding");puff(slotPos(6).x,slotPos(6).y,"#ffd93b",16);return true}
  if(k==="mag"){if(magnet()){sfx("coin",.6);return true}toast(T.nomatch);return false}
  if(k==="tow"){setTowMode(true);return false}
}
function useBoost(k){
  if(!G||G.over)return;
  if(k==="tow"&&G.towMode){setTowMode(false);return}
  if(!canUse(k))return;
  if((S.inv[k]||0)>0){if(applyBoost(k)){S.inv[k]--;save();updBoost()}return}
  const B=BOOST[k];
  modal(B.t(),`<img class="ico" src="img/${B.ico}.webp" alt=""><p>${B.d()}</p><div class="col" id="m-c"></div>`);
  $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">${T.watch}`,async()=>{closeModal();if(await rewardVideo()){S.inv[k]=(S.inv[k]||0)+1;save();updBoost();useBoost(k)}},"b"));
  $("#m-c").appendChild(bigBtn(`${coinImg(34)} ${B.price}`,()=>{if(S.coins<B.price){toast(T.nocoins);return}S.coins-=B.price;S.inv[k]=(S.inv[k]||0)+1;save();updCoins();updBoost();closeModal();sfx("coin");useBoost(k)},"o"));
}
$("#bs-slot").onclick=()=>{sfx("tap");useBoost("slot")};
$("#bs-mag").onclick=()=>{sfx("tap");useBoost("mag")};
$("#bs-tow").onclick=()=>{sfx("tap");useBoost("tow")};

/* ---------- ganar / perder ---------- */
function reward(n){return (20+Math.floor(n/5)*5)*(isHard(n)?3:1)}
function onWin(){
  sfx("win");vib(40);confetti();
  const got=reward(G.n);S.coins+=got;S.lv=G.n+1;S.wins=(S.wins||0)+1;if(isHard(G.n))S.hardWins=(S.hardWins||0)+1;save();updCoins();revisarLogros();if(S.wins===1)setTimeout(pedirPermisoAvisos,2500);
  setTimeout(()=>{
    modal(T.win,`<div id="wincoins">${coinImg(44)}+${got}</div><div class="col" id="m-c"></div>`,false);
    let dbl=false;
    const bx2=bigBtn(`<img src="img/i_video.webp" alt="">${T.x2}`,async()=>{if(dbl)return;if(await rewardVideo()){dbl=true;S.coins+=got;save();updCoins();sfx("coin");$("#wincoins").innerHTML=`${coinImg(44)}+${got*2}`;bx2.style.display="none"}},"b");
    $("#m-c").appendChild(bx2);
    $("#m-c").appendChild(bigBtn(T.next,()=>{closeModal();nextLevel()}));
  },900);
}
async function nextLevel(){
  await showInterstitial();
  startLevel(S.lv);
  if(!maybeRate()){}
}
function onLose(){
  sfx("lose",.7);vib(60);
  modal(T.lost,`<p>${T.lostD}</p><div class="col" id="m-c"></div>`,false);
  if(G.nslots<7)$("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">${T.slot1}`,async()=>{closeModal();if(await rewardVideo()){G.nslots=7;G.over=false;sfx("ding");puff(slotPos(6).x,slotPos(6).y,"#ffd93b",16)}else onLose()},"b"));
  else $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">${T.reorder}`,async()=>{closeModal();if(await rewardVideo()){reorderQueue();G.over=false;sfx("ding")}else onLose()},"b"));
  $("#m-c").appendChild(bigBtn(`<img src="img/i_restart.webp" alt="">${T.retry}`,async()=>{closeModal();await showInterstitial();startLevel(G.n)},"o"));
}

/* ---------- calificar ---------- */
const STORE_URL="https://play.google.com/store/apps/details?id=com.dmithbuilds.carjam";
function maybeRate(){
  // la primera vez a las 3 victorias; si toca "Más tarde" o cierra, vuelve a aparecer cada 3 victorias hasta que califique
  const w=S.wins||0;
  if(S.rated||w<3)return false;
  if(S.rateAsk!=null&&w-S.rateAsk<3)return false;
  setTimeout(()=>{
    S.rateAsk=w;save();
    modal(T.rateT,`<div class="row" style="gap:2px;margin:4px 0">${'<img src="img/i_star.webp" style="width:54px" alt="">'.repeat(5)}</div><p>${T.rateD}</p><div class="col" id="m-c"></div>`,true);
    $("#m-c").appendChild(bigBtn(T.rate,()=>{S.rated=true;save();closeModal();openStore()}));
    $("#m-c").appendChild(bigBtn(T.later,()=>closeModal(),"o"));
  },700);
  return true;
}
// abre la ficha de Play Store, donde la persona deja sus estrellas
function openStore(){if(AM())location.href=STORE_URL;else window.open(STORE_URL,"_blank")}
function openReview(){
  try{const P=window.Capacitor&&Capacitor.Plugins;if(P&&P.InAppReview){P.InAppReview.requestReview().catch(()=>{});return}}catch(e){}
  if(AM())location.href=STORE_URL;else window.open(STORE_URL,"_blank");
}

/* ---------- logros de Google Play Juegos ---------- */
const LOGROS={win1:"CgkIr5WEvaMDEAIQEQ",lv5:"CgkIr5WEvaMDEAIQDw",lv10:"CgkIr5WEvaMDEAIQEA",lv25:"CgkIr5WEvaMDEAIQCw",lv50:"CgkIr5WEvaMDEAIQCA",lv100:"CgkIr5WEvaMDEAIQDQ",lv200:"CgkIr5WEvaMDEAIQDA",hard1:"CgkIr5WEvaMDEAIQCg",hard10:"CgkIr5WEvaMDEAIQBQ",use_slot:"CgkIr5WEvaMDEAIQBg",use_mag:"CgkIr5WEvaMDEAIQCQ",use_tow:"CgkIr5WEvaMDEAIQBw",coins1000:"CgkIr5WEvaMDEAIQBA",gift:"CgkIr5WEvaMDEAIQDg"};  // clave -> id de Play Games (se completa con los ids de Play Console)
const PGS=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.PlayGames?C.Plugins.PlayGames:null}catch(e){return null}};
let pgsOk=false;
async function arrancarPGS(){
  const P=PGS();if(!P)return;
  $("#h-logros").style.display="";
  try{const r=await P.check();pgsOk=!!(r&&r.signedIn)}catch(e){}
  if(pgsOk)subirLogros();
}
function logro(k){
  if(!S.ach)S.ach={};
  const nuevo=!S.ach[k];S.ach[k]=1;if(nuevo)save();
  const P=PGS();if(P&&pgsOk&&LOGROS[k])P.unlockAchievement({id:LOGROS[k]}).catch(()=>{});
}
function subirLogros(){const P=PGS();if(!P||!pgsOk)return;for(const k in (S.ach||{}))if(LOGROS[k])P.unlockAchievement({id:LOGROS[k]}).catch(()=>{})}
function revisarLogros(){
  const v=(S.lv||1)-1; // niveles completados
  if((S.wins||0)>=1)logro("win1");
  for(const n of [5,10,25,50,100,200])if(v>=n)logro("lv"+n);
  if((S.hardWins||0)>=1)logro("hard1");
  if((S.hardWins||0)>=10)logro("hard10");
  if((S.coins||0)>=1000)logro("coins1000");
}
$("#h-logros").onclick=async()=>{sfx("tap");const P=PGS();if(!P)return;
  if(!pgsOk){try{const r=await P.signIn();pgsOk=!!(r&&r.signedIn)}catch(e){}if(pgsOk)subirLogros()}
  if(pgsOk)P.showAchievements().catch(()=>{})};

/* ---------- avisos para volver a jugar (a 1, 2 y 5 días, a las 19 h) ---------- */
const LN=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.LocalNotifications?C.Plugins.LocalNotifications:null}catch(e){return null}};
async function programarAvisos(){
  const L=LN();if(!L)return;
  try{
    await L.cancel({notifications:[{id:101},{id:102},{id:103}]}).catch(()=>{});
    const p=await L.checkPermissions();if(!p||p.display!=="granted")return;
    const cuando=d=>{const f=new Date();f.setDate(f.getDate()+d);f.setHours(19,0,0,0);return f};
    await L.schedule({notifications:[
      {id:101,title:T.n1t,body:T.n1b,schedule:{at:cuando(1),allowWhileIdle:true}},
      {id:102,title:T.n2t,body:T.n2b,schedule:{at:cuando(2),allowWhileIdle:true}},
      {id:103,title:T.n3t,body:T.n3b,schedule:{at:cuando(5),allowWhileIdle:true}},
    ]});
  }catch(e){}
}
async function pedirPermisoAvisos(){
  const L=LN();if(!L)return;
  try{const p=await L.checkPermissions();if(p.display!=="granted")await L.requestPermissions()}catch(e){}
  programarAvisos();
}
if(LN()){programarAvisos();document.addEventListener("visibilitychange",()=>{if(!document.hidden)programarAvisos()})}

/* ---------- ajustes ---------- */
function openSettings(){
  modal(T.settings,`<div class="row" style="margin:6px 0 12px">
    <button class="tog ${sndOn?"":"off"}" id="s-snd" style="background-image:url(img/i_sound.webp)"></button>
    <button class="tog ${musOn?"":"off"}" id="s-mus" style="background-image:url(img/i_music.webp)"></button>
    <button class="tog ${vibOn?"":"off"}" id="s-vib" style="background-image:url(img/i_heart.webp)"></button></div>
    <div class="col" id="m-c"></div><a class="lnk" href="https://motorolla0875.github.io/car-jam/privacy/" target="_blank">${T.privacy}</a>`);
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
  const th=THEMES[Math.floor((S.lv-1)/5)%THEMES.length];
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
  const give=n=>{S.giftDay=today();S.coins+=n;save();updCoins();sfx("coin");closeModal();goHome();logro("gift");revisarLogros()};
  $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">x2 (+${got*2})`,async()=>{if(await rewardVideo())give(got*2)},"b"));
  $("#m-c").appendChild(bigBtn(T.take,()=>give(got)));
};

/* ---------- botón atrás (Android) ---------- */
try{const App=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(App)App.addListener("backButton",()=>{
  if(modalOpen){closeModal();return}
  if(G&&G.towMode){setTowMode(false);return}
  if(!$("#home").classList.contains("on")){goHome();return}
  App.exitApp();
})}catch(e){}

/* ---------- arranque ---------- */
(async()=>{
  IMG_LOCK=await loadImg("img/i_lock.webp");
  await loadAll();
  resize();arrancarAnuncios();arrancarPGS();
  const q=new URLSearchParams(location.search);
  if(q.has("lv")){S.lv=+q.get("lv")}
  startLevel(S.lv);goHome();
  if(q.has("play")){$("#home").classList.remove("on")}
  requestAnimationFrame(frame);
})();
window.__G=()=>G;window.__tap=c=>tapCar(c);window.__smart=()=>{const col=G.queue[0];let best=null;for(const c of G.cars){if(c.state!=="board"||findBlock(c))continue;if(c.color===col&&(!best||c.ord<best.ord))best=c}if(best)return best;for(const c of G.cars){if(c.state!=="board"||findBlock(c))continue;if(!best||c.ord<best.ord)best=c}return best};window.__hint=()=>{const col=G.queue[0];const want=new Set(G.queue.slice(0,6));let any=null,good=null;for(let k=G.cars.length-1;k>=0;k--){const c=G.cars[k];if(c.state!=="board"||findBlock(c))continue;if(c.color===col)return c;if(!good&&want.has(c.color))good=c;if(!any)any=c}return good||any};
