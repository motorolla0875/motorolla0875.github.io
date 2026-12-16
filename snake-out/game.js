"use strict";
/* ================= Snake Out: Arrow Puzzle ================= */
const $=s=>document.querySelector(s);
const LANG=(navigator.language||"en").slice(0,2);
const TX={
en:{level:"Level",play:"Play",win:"Great job!",next:"Next",x2:"x2 coins",lost:"Out of lives!",lostD:"You bumped into too many snakes.",more:"+3 lives",retry:"Retry",settings:"Settings",home:"Home",privacy:"Privacy policy",
 hint:"Hint",hintD:"Shows a snake that can get out right now.",watch:"Watch video",nocoins:"Not enough coins",tut:"Tap a snake to send it out the way its head points!",
 gift:"Daily gift",giftD:"Here are your free coins!",take:"Collect",giftLater:"Come back tomorrow for another gift",rateT:"Enjoying Snake Out?",rateD:"Give us 5 stars! It helps us make more levels",rate:"Rate",adT:"Ad",hard:"Hard",hardD:"Hard level! x3 coins",perfect:"Perfect!",snakes:"Snakes",combo:"Combo",lives:"Lives left",total:"Total",open:"Tap the chest!",zoom:"Pinch with two fingers to zoom in!",bw:"Black & white",time:"Time",rec:"New time record!",best:"Record",world:"#{r} in the world"},
es:{level:"Nivel",play:"Jugar",win:"¡Muy bien!",next:"Siguiente",x2:"x2 monedas",lost:"¡Sin vidas!",lostD:"Chocaste demasiadas víboras.",more:"+3 vidas",retry:"Reintentar",settings:"Ajustes",home:"Inicio",privacy:"Política de privacidad",
 hint:"Pista",hintD:"Te muestra una víbora que puede salir ahora.",watch:"Ver video",nocoins:"No tienes monedas suficientes",tut:"¡Toca una víbora para que salga hacia donde mira su cabeza!",
 gift:"Regalo diario",giftD:"¡Aquí tienes tus monedas gratis!",take:"Recoger",giftLater:"Vuelve mañana por otro regalo",rateT:"¿Te gusta Snake Out?",rateD:"¡Danos 5 estrellas! Nos ayuda a crear más niveles",rate:"Calificar",adT:"Anuncio",hard:"Difícil",hardD:"¡Nivel difícil! x3 monedas",perfect:"¡Perfecto!",snakes:"Víboras",combo:"Combo",lives:"Vidas que quedan",total:"Total",open:"¡Toca el cofre!",zoom:"¡Pellizca con dos dedos para hacer zoom!",bw:"Blanco y negro",time:"Tiempo",rec:"¡Nuevo récord de tiempo!",best:"Récord",world:"Puesto {r} del mundo"},
pt:{level:"Nível",play:"Jogar",win:"Muito bem!",next:"Próximo",x2:"x2 moedas",lost:"Sem vidas!",lostD:"Você bateu em cobras demais.",more:"+3 vidas",retry:"Tentar de novo",settings:"Configurações",home:"Início",privacy:"Política de privacidade",
 hint:"Dica",hintD:"Mostra uma cobra que pode sair agora.",watch:"Ver vídeo",nocoins:"Moedas insuficientes",tut:"Toque em uma cobra para ela sair para onde a cabeça aponta!",
 gift:"Presente diário",giftD:"Aqui estão suas moedas grátis!",take:"Pegar",giftLater:"Volte amanhã para outro presente",rateT:"Curtindo Snake Out?",rateD:"Dê 5 estrelas! Isso nos ajuda a criar mais níveis",rate:"Avaliar",adT:"Anúncio",hard:"Difícil",hardD:"Nível difícil! x3 moedas",perfect:"Perfeito!",snakes:"Cobras",combo:"Combo",lives:"Vidas restantes",total:"Total",open:"Toque no baú!",zoom:"Faça pinça com dois dedos para dar zoom!",bw:"Preto e branco",time:"Tempo",rec:"Novo recorde de tempo!",best:"Recorde",world:"{r}º lugar no mundo"}};
const T=TX[LANG]||TX.en;
const BOSS=({es:["Gigante","¡Nivel gigante! x5 monedas"],pt:["Gigante","Nível gigante! x5 moedas"]})[LANG]||["Giant","Giant level! x5 coins"];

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
const BGS=["bg_jungle","bg_garden"]; // se suman desierto, nieve, playa, templo
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
async function loadAll(){const L=[...COLORS,"gray"].map(c=>"h_"+c).concat(["bg_jungle","bg_garden","i_heart","hole","hole_glow","spark"]);await Promise.all(L.map(n=>loadImg(`img/${n}.webp`).then(i=>{IM[n]=i})))}
/* ---------- sonido ---------- */
let sndOn=S.snd!==false,musOn=S.music!==false,vibOn=S.vib!==false;
const SFX={};["tap","bump","pop","ding","win","lose","coin","hole","combo","star","chest"].forEach(n=>{const a=new Audio(`snd/${n}.mp3`);a.preload="auto";SFX[n]=a});
let lastSfx={};
function sfx(n,vol=.8,minGap=0){if(!sndOn||!SFX[n])return;const t=performance.now();if(minGap&&t-(lastSfx[n]||0)<minGap)return;lastSfx[n]=t;try{const c=SFX[n].cloneNode();c.volume=vol;c.play().catch(()=>{})}catch(e){}}
function vib(ms=18){if(vibOn&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
const MUS=[new Audio("snd/music1.mp3")];MUS.forEach(m=>{m.loop=true;m.volume=.3;m.preload="auto"});
let musIdx=0,musWant=false;
function music(on=true){musWant=on;MUS.forEach((m,i)=>{if(on&&musOn&&i===musIdx)m.play().catch(()=>{});else m.pause()})}
function pauseMusic(){MUS.forEach(m=>m.pause())}
document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseMusic();else if(musWant)music(true)});
document.addEventListener("pointerdown",function f(){if(!musWant)music(true);document.removeEventListener("pointerdown",f)});

/* ---------- anuncios (AdMob) ---------- */
// AHORA SON LOS BLOQUES DE PRUEBA DE GOOGLE. Para producción: poner los bloques reales de AdMob.
const ADS={banner:"ca-app-pub-2217401957684585/8489553354",inter:"ca-app-pub-2217401957684585/1437059841",premio:"ca-app-pub-2217401957684585/9843444736",last:Date.now(),gap:120000};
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
const PG_ACH={first:"CgkI78_utKIPEAIQAA",free100:"CgkI78_utKIPEAIQAQ",free1000:"CgkI78_utKIPEAIQAg",free10000:"CgkI78_utKIPEAIQAw",lv10:"CgkI78_utKIPEAIQBA",lv50:"CgkI78_utKIPEAIQBQ",lv100:"CgkI78_utKIPEAIQBg",lv500:"CgkI78_utKIPEAIQBw",perfect:"CgkI78_utKIPEAIQCA",hard:"CgkI78_utKIPEAIQCQ",streak7:"CgkI78_utKIPEAIQCg",nohint:"CgkI78_utKIPEAIQCw"};
const PG_LB={level:"CgkI78_utKIPEAIQDA",freed:"CgkI78_utKIPEAIQDQ",fast:"CgkI78_utKIPEAIQDw"};
const FAST_MIN=30;
function fmtT(t){const s=Math.max(0,t);const m=Math.floor(s/60),r=s-m*60;return m+":"+(r<10?"0":"")+r.toFixed(1)}
const PGP=()=>{try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.PlayGames?C.Plugins.PlayGames:null}catch(e){return null}};
let pgOk=false,pgTry=0,pgBusy=false;
function pgBtns(){const P=PGP();$("#h-ach").style.display=$("#h-lb").style.display=P?"":"none"}
async function pgCheck(P,ask){try{const r=await(ask?P.signIn():P.check());return!!(r&&r.signedIn)}catch(e){return false}}
async function pgInit(ask){const P=PGP();pgBtns();if(!P||pgOk||pgBusy)return pgOk;pgBusy=true;
  let ok=await pgCheck(P,false);if(!ok&&(ask||pgTry===0))ok=await pgCheck(P,true);pgBusy=false;
  if(ok){pgOk=true;pgSync()}else if(++pgTry<8)setTimeout(()=>pgInit(false),4000);return pgOk}
function pgSync(){const P=PGP();if(!P||!pgOk)return;Object.keys(S.ach||{}).forEach(k=>{if(PG_ACH[k])P.unlockAchievement({id:PG_ACH[k]}).catch(()=>{})});
  if(S.lv>1)pgScore("level",S.lv-1);if(S.freed)pgScore("freed",S.freed);if(S.fastBest)pgScore("fast",Math.round(S.fastBest*1000))}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!pgOk)pgInit(false)});
function pgUnlock(k){S.ach=S.ach||{};if(S.ach[k])return;S.ach[k]=1;save();const P=PGP();if(P&&pgOk&&PG_ACH[k])P.unlockAchievement({id:PG_ACH[k]}).catch(()=>{})}
function pgScore(k,v){const P=PGP();if(P&&pgOk&&PG_LB[k])P.submitScore({id:PG_LB[k],score:v}).catch(()=>{})}
$("#h-ach").onclick=async()=>{sfx("tap");const P=PGP();if(P&&await pgInit(true))P.showAchievements().catch(()=>{})};
$("#h-lb").onclick=async()=>{sfx("tap");const P=PGP();if(P&&await pgInit(true))P.showLeaderboard({id:PG_LB.level}).catch(()=>{})};

/* ---------- canvas y medidas ---------- */
const cv=$("#cv"),cx=cv.getContext("2d");
let W=0,H=0,DPR=1,LY={};
function resize(){const a=$("#app");W=a.clientWidth;H=a.clientHeight;DPR=Math.min(2.5,window.devicePixelRatio||1);cv.width=W*DPR|0;cv.height=H*DPR|0;layout()}
window.addEventListener("resize",resize);
function layout(){
  const sat=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat"))||0;
  LY={sat,top:sat+124,bot:H-96};
  if(G)gridLayout();
}
function gridLayout(){
  const pad=14,availW=W-pad*2,availH=LY.bot-LY.top;
  const u=Math.min(availW/(G.C+.6),availH/(G.R+.6),64);
  G.u=u;G.gx0=(W-G.C*u)/2;G.gy0=LY.top+(availH-G.R*u)/2;
  G.zmax=Math.max(1,46/u);G.z=1;G.px=0;G.py=0;G.za=null;
  // fondo con la forma de la figura (tramos por fila) y puntitos, armados una sola vez
  const bp=new Path2D(),dp=new Path2D(),{C,R,reg}=G,gx=G.gx0,gy=G.gy0,e=.5;
  for(let y=0;y<R;y++){let x=0;while(x<C){if(reg[y][x]<0){x++;continue}let x2=x;while(x2<C&&reg[y][x2]>=0)x2++;bp.rect(gx+x*u-e,gy+y*u-e,(x2-x)*u+e*2,u+e*2);x=x2}
    for(let x=0;x<C;x++)if(reg[y][x]>=0){const cx0=gx+(x+.5)*u,cy0=gy+(y+.5)*u;dp.moveTo(cx0+u*.09,cy0);dp.arc(cx0,cy0,u*.09,0,Math.PI*2)}}
  G.bgPath=bp;G.dotPath=dp;
}
// cámara: pantalla = mundo*z + p
const toW=(x,y)=>[(x-G.px)/G.z,(y-G.py)/G.z],toS=(x,y)=>[x*G.z+G.px,y*G.z+G.py];
function clampCam(){const pad=G.u*.6,bx0=G.gx0-pad,bx1=G.gx0+G.C*G.u+pad,by0=G.gy0-pad,by1=G.gy0+G.R*G.u+pad,z=G.z;
  const fit=(a0,a1,lo,hi,p)=>{const w=(a1-a0)*z;if(w<=hi-lo)return (lo+hi)/2-(a0+a1)/2*z;return Math.min(lo-a0*z,Math.max(hi-a1*z,p))};
  G.px=fit(bx0,bx1,8,W-8,G.px);G.py=fit(by0,by1,LY.top-10,LY.bot,G.py)}

/* ---------- aleatorio ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- niveles ---------- */
const SHAPES=["rect","heart","circle","diamond","rect","hex","rect","cross","circle","heart"];
function inShape(sh,x,y,C,R){const nx=(x+.5)/C*2-1,ny=(y+.5)/R*2-1;
  switch(sh){case "circle":return nx*nx+ny*ny<=1.05;case "diamond":return Math.abs(nx)+Math.abs(ny)<=1.2;
  case "heart":{const X=nx*1.15,Y=-ny*1.15+.25;const q=X*X+Y*Y-1;return q*q*q-X*X*Y*Y*Y<=0.03}
  case "hex":return Math.abs(ny)<=.95&&Math.abs(nx)+Math.abs(ny)*.5<=1.08;case "cross":return Math.abs(nx)<.5||Math.abs(ny)<.45;default:return true}}
const FIGS={heart:"................|..rrrr....rrrr..|.rrkkrr..rrrrrr.|rrkkrrrrrrrrrrrr|rrkrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|.rrrrrrrrrrrrrr.|.rrrrrrrrrrrrrr.|..rrrrrrrrrrrr..|...rrrrrrrrrr...|....rrrrrrrr....|.....rrrrrr.....|......rrrr......|.......rr.......",
star:".......yy.......|.......yy.......|......yyyy......|......yyyy......|.....yyyyyy.....|yyyyyyyyyyyyyyyy|.yyyyyyyyyyyyyy.|...yyyyyyyyyy...|....yyyyyyyy....|....yyyyyyyy....|...yyyyyyyyyy...|...yyyyy.yyyyy..|..yyyyy...yyyy..|..yyyy.....yyy..|.yyy.........yy.|.yy.............",
cat:".oo..........oo.|.ooo........ooo.|.oooo......oooo.|.oooooooooooooo.|oooooooooooooooo|oooooooooooooooo|oooggoooooogggoo|oooggoooooogggoo|oooooooooooooooo|oooooookkooooooo|ooooooookoooooo.|.oooooooooooooo.|..oooooooooooo..|...oooooooooo...",
tree:".......gg.......|......gggg......|.....gggggg.....|....gggggggg....|.....gggggg.....|....gggggggg....|...gggggggggg...|..gggggggggggg..|....gggggggg....|...gggggggggg...|..gggggggggggg..|.gggggggggggggg.|gggggggggggggggg|......oooo......|......oooo......|......oooo......|.....oooooo.....",
house:".......rr.......|......rrrr......|.....rrrrrr..oo.|....rrrrrrrr.oo.|...rrrrrrrrrroo.|..rrrrrrrrrrrrr.|.rrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|.yyyyyyyyyyyyyy.|.yybbbyyyyybbby.|.yybbbyyyyybbby.|.yybbbyyyyybbby.|.yyyyyyooyyyyyy.|.yyyyyyooyyyyyy.|.yyyyyyooyyyyyy.|.yyyyyyooyyyyyy.",
fish:"................|......cccc......|....cccccccc..oo|..cccccccccccooo|.ccocccccccccooo|ccccccccccccoooo|cccccccccccooooo|ccccccccccoooooo|cccccccccccooooo|ccccccccccccoooo|.ccccccccccccooo|..cccccccccccooo|....cccccccc..oo|......cccc......",
mushroom:".....rrrrrr.....|...rrrrrrrrrr...|..rrryyrrrrrrr..|.rrryyyrrrryyrr.|.rrrrrrrrrryyrr.|rrrrrrrrrrrrrrrr|rrryyrrrrrrrrrrr|rrryyrrrrryyyrrr|rrrrrrrrrryyyrrr|rrrrrrrrrrrrrrrr|....yyyyyyyy....|....yyyyyyyy....|....yyyyyyyy....|....yyyyyyyy....|....yyyyyyyy....|.....yyyyyy.....",
moon:".....bbbbb......|...bbbbbbbb.....|..bbbbbbbb......|.bbbbbbbb.......|.bbbbbbb........|bbbbbbb.........|bbbbbbb.........|bbbbbbb.........|bbbbbbb.........|bbbbbbbb........|bbbbbbbbb.......|.bbbbbbbbbb....b|.bbbbbbbbbbbbbbb|..bbbbbbbbbbbbb.|...bbbbbbbbbbb..|.....bbbbbbb....",
flower:".....kkkkkk.....|....kkkkkkkk....|.kkkkkkkkkkkkkk.|kkkkkkyyyykkkkkk|kkkkkyyyyyykkkkk|kkkkkyyyyyykkkkk|kkkkkyyyyyykkkkk|.kkkkkyyyykkkkk.|.kkkkkkkkkkkkkk.|....kkkkkkkk....|.......gg.......|.ggg...gg.......|.gggg..gg..ggg..|..gggggggggggg..|.......gg.......|.......gg.......",
apple:"........gg......|.......gg.ggg...|.......ggggg....|...rrrrgrrrr....|.rrrrrrrrrrrrr..|rrrrrrrrrrrrrrr.|rrkkrrrrrrrrrrrr|rkkrrrrrrrrrrrrr|rkrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|rrrrrrrrrrrrrrrr|.rrrrrrrrrrrrrr.|..rrrrrrrrrrrr..|...rrrr..rrrr...",
butterfly:"pppp........pppp|pppppp....pppppp|ppkkppp..pppkkpp|ppkkpppbbpppkkpp|pppppppbbppppppp|.ppppppbbpppppp.|..pppppbbppppp..|....pppbbppp....|...kkkkbbkkkk...|..kkkkkbbkkkkk..|..kkppkbbkppkk..|..kkkkkbbkkkkk..|...kkkkbbkkkk...|....kk.bb.kk....",
anchor:"......bbbb......|.....bb..bb.....|.....bb..bb.....|......bbbb......|.......bb.......|...bbbbbbbbbb...|...bbbbbbbbbb...|.......bb.......|.......bb.......|.......bb.......|.......bb.......|b......bb......b|bb.....bb.....bb|bbb....bb....bbb|.bbb...bb...bbb.|..bbbbbbbbbbbb..|...bbbbbbbbbb...|.....bbbbbb.....",
rocket:".......rr.......|......rrrr......|.....rrrrrr.....|.....cccccc.....|.....cccccc.....|.....ccbbcc.....|.....cbbbbc.....|.....ccbbcc.....|.....cccccc.....|.....cccccc.....|....rcccccr.....|...rrcccccrr....|..rrrcccccrrr...|..rrrcccccrrr...|.....oyyyo......|......oyo.......|......oyo.......|.......o........",
icecream:".....kkkkk......|...kkkkkkkkk....|..kkkkkkkkkkk...|..kkkrkkkkkkk...|.kkkkkkkkkrkkk..|.kkkkkkkkkkkkk..|.kkrkkkkkkkkkk..|..kkkkkkkkkkk...|..ooooooooooo...|...ooooooooo....|...ooooooooo....|....ooooooo.....|....ooooooo.....|.....ooooo......|.....ooooo......|......ooo.......|.......o........",
crown:"y......y......y.|yy....yyy....yy.|yyy..yyyyy..yyy.|yyyyyyyyyyyyyyy.|yyyyyyyyyyyyyyy.|yyrryyybbyyyrry.|yyrryyybbyyyrry.|yyyyyyyyyyyyyyy.|yyyyyyyyyyyyyyy.|ooooooooooooooo.|ooooooooooooooo.",
boat:".......y........|.......yy.......|.......yyy......|.......yyyy.....|.......yyyyy....|.......yyyyyy...|.......yyyyyyy..|.......yyyyyyyy.|.......o........|.......o........|bbbbbbbbbbbbbbbb|.bbbbbbbbbbbbbb.|..bbbbbbbbbbbb..|...bbbbbbbbbb...|cccccccccccccccc|.cccc.cccc.cccc.",
duck:".....yyyy.......|....yyyyyy......|....yybyyyoo....|....yyyyyyooo...|.....yyyyy......|......yyy.......|.....yyyyy......|y...yyyyyyyy....|yy.yyyyyyyyyyy..|yyyyyyyyyyyyyyy.|yyyyyyyyyyyyyyy.|.yyyyyyyyyyyyyy.|..yyyyyyyyyyyy..|....yyyyyyyy....",
owl:".pp..........pp.|.ppp........ppp.|.pppppppppppppp.|ppyyyypppppyyyyp|pyyooyypppyyooyp|pyyooyypppyyooyp|ppyyyyppoppyyyyp|pppppppooopppppp|pppppppppppppppp|.ppppkkkkkkpppp.|.pppkkkkkkkkppp.|.pppkkkkkkkkppp.|..ppkkkkkkkkpp..|...pppppppppp...|....oo....oo....",
bolt:".......yyyyyyy..|......yyyyyyy...|.....yyyyyyy....|....yyyyyyy.....|...yyyyyyy......|..yyyyyyyyyyyyy.|.yyyyyyyyyyyyy..|.......yyyyyy...|......yyyyyy....|.....yyyyy......|....yyyy........|...yyy..........|..yy............",
key:"...oooooo.......|..oooooooo......|.ooo....ooo.....|.oo......oo.....|.oo......oo.....|.ooo....ooo.....|..oooooooo......|...oooooo.......|.....oo.........|.....oo.........|.....oooooo.....|.....oo.........|.....oooo.......|.....oo.........|.....ooooooo....",
snowman:".....bbbbbb.....|.....bbbbbb.....|....bbbbbbbb....|.....cccccc.....|....cccccccc....|....ccoccocc....|....cccccccc....|.....ccoocc.....|...rrrrrrrrrr...|...cccccccccc...|..ccccccccccc...|..cccccbcccccc..|..cccccccccccc..|..cccccbcccccc..|...cccccccccc...|..cccccccccccc..|.cccccccccccccc.|.cccccccccccccc.|..cccccccccccc..",
smile:".....yyyyyy.....|...yyyyyyyyyy...|..yyyyyyyyyyyy..|.yyyy..yy..yyyy.|.yyyy..yy..yyyy.|yyyyy..yy..yyyyy|yyyyyyyyyyyyyyyy|yyyyyyyyyyyyyyyy|yy..yyyyyyyy..yy|yyy..yyyyyy..yyy|.yyy........yyy.|.yyyyy....yyyyy.|..yyyyyyyyyyyy..|...yyyyyyyyyy...|.....yyyyyy.....",
gem:"...cccccccccc...|..ccbbccccbbcc..|.cccbbccccbbccc.|ccccbbccccbbcccc|bbbbbbbbbbbbbbbb|.bbbccccccccbbb.|..bbbccccccbbb..|...bbbccccbbb...|....bbbccbbb....|.....bbbbbb.....|......bbbb......|.......bb.......",
turtle:".....gggggg........|...ggyyggyygg......|..ggyyggggyygg.....|.ggggggyygggggg....|gggyygggggggyyggoo.|gggyyggyyggyygggooo|.gggggggggggggg.oo.|..gggggggggggg.....|.oo..........oo....|.oo..........oo....",
umbrella:".......pp.......|....pppppppp....|..pppppppppppp..|.pppkkppppkkppp.|ppkkkkppkkkkpppp|pkkkkkppkkkkkppp|pppp..pppp..pppp|.......oo.......|.......oo.......|.......oo.......|.......oo.......|.......oo.......|....o..oo.......|....oo.oo.......|.....ooo........",
ghost:".....pppppp.....|...pppppppppp...|..pppppppppppp..|.ppp..pppp..ppp.|.ppp..pppp..ppp.|pppppppppppppppp|pppppppppppppppp|pppppp....pppppp|pppppp....pppppp|pppppppppppppppp|pppppppppppppppp|pppppppppppppppp|ppp.pppp.pppp.pp|.p...pp...pp..p."};
const FIGN=Object.keys(FIGS),FCOL={r:"red",o:"orange",y:"yellow",g:"green",c:"cyan",b:"blue",p:"purple",k:"pink"};
const isHard=n=>n>=10&&n%10===0;
const isBoss=n=>n>=25&&n%25===0;
function figFor(i){const L=FIGN.length,cyc=Math.floor(i/L),r=rng(cyc*7919+31),a=FIGN.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a[i%L]}
function params(n){const hard=isHard(n),boss=isBoss(n);
  if(n<=10){const C=Math.min(13,4+Math.floor((n+1)/2));
    return {C,R:Math.min(31,Math.round(C*1.3)),maxLen:Math.min(14,3+Math.floor(n/2)+(hard?2:0)),longP:0,dens:Math.min(.97,.7+n*.012+(hard?.05:0)),
      straight:Math.max(.35,.75-n*.012),shape:n<6?"rect":SHAPES[(n-6)%SHAPES.length],fig:null,colors:Math.min(8,3+Math.floor(n/4)),hard,boss,cands:1}}
  // tamaño: crece rápido al principio y después más lento; olas cada 10 niveles para respirar
  let C=n<=30?14+(n-11)*7/19:n<=60?21+(n-30)/3:n<=100?31+(n-60)/4:41+Math.min(4,(n-100)/40);
  const w=n%10,wave=n<20?1:(w===1||w===2)?.85:(w===5||w===6)?.93:1;
  const fig=figFor(n-11),rows=FIGS[fig].split("|"),mw=rows[0].length,mh=rows.length;
  const fill=(FIGS[fig].replace(/[.|]/g,"").length)/(mw*mh);
  C=Math.round(Math.min(48,C*wave*(hard?1.08:1)*(boss?1.2:1)*Math.min(1.45,Math.max(1,Math.sqrt(.72/fill)))));
  const R=Math.round(Math.min(64,Math.max(C*.7,Math.min(C*1.45,C*mh/mw))));
  const letters=new Set(FIGS[fig].replace(/[.|]/g,""));
  return {C,R,fig,rows,mw,mh,multi:letters.size>1,shape:"fig",
    maxLen:Math.round(Math.min(42,(10+n*.32)*(boss?1.15:1)*(hard?1.1:1))),
    longP:Math.min(.5,.16+n*.004+(hard?.06:0)+(boss?.08:0)),dens:.96,
    straight:Math.max(.22,.55-n*.004),colors:Math.min(8,5+Math.floor(n/30)),hard,boss,cands:n<40?2:3}}
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
// regiones: -1 = vacío; si la figura tiene colores, cada color es una región
function buildRegions(P){const {C,R}=P;const reg=Array.from({length:R},()=>new Int8Array(C).fill(-1));const regCol=[];
  if(!P.fig){for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(inShape(P.shape,x,y,C,R))reg[y][x]=0;return {reg,regCol}}
  const idx={};for(let y=0;y<R;y++)for(let x=0;x<C;x++){const ch=P.rows[Math.min(P.mh-1,Math.floor((y+.5)*P.mh/R))][Math.min(P.mw-1,Math.floor((x+.5)*P.mw/C))];
    if(ch==="."||!FCOL[ch])continue;const k=P.multi?ch:"a";if(idx[k]==null){idx[k]=regCol.length;regCol.push(P.multi?FCOL[ch]:null)}reg[y][x]=idx[k]}
  return {reg,regCol}}
function genOne(P,reg,seed){
  const r=rng(seed),{C,R}=P;
  const occ=Array.from({length:R},()=>new Int16Array(C).fill(-1));
  const ok=(x,y,rg)=>x>=0&&y>=0&&x<C&&y<R&&occ[y][x]<0&&reg[y][x]>=0&&reg[y][x]===rg;
  let snakes=[];
  const cells=[];for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(reg[y][x]>=0)cells.push([x,y]);
  for(let i=cells.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  // crece una víbora: 0 = libre, 1 = espiral (dobla siempre para el mismo lado), 2 = zigzag
  const grow=(sx,sy,want,straight,mode)=>{const rg=reg[sy][sx];const path=[[sx,sy]];occ[sy][sx]=snakes.length;let d=Math.floor(r()*4),side=r()<.5?1:3,lastTurn=0;
    while(path.length<want){const [x,y]=path[path.length-1];let opts;
      if(mode===1)opts=r()<straight+.15?[d,(d+side)%4,(d+4-side)%4]:[(d+side)%4,d,(d+4-side)%4];
      else if(mode===2){const t=lastTurn===1?3:1;opts=r()<straight?[d,(d+t)%4,(d+4-t)%4]:[(d+t)%4,d,(d+4-t)%4]}
      else{opts=[];if(r()<straight)opts.push(d);for(const k of [0,1,2,3].sort(()=>r()-.5))if(k!==((d+2)%4)&&!opts.includes(k))opts.push(k)}
      let moved=false;for(const k of opts){const nx=x+DIRS[k][0],ny=y+DIRS[k][1];if(ok(nx,ny,rg)){if(k!==d)lastTurn=(k-d+4)%4;path.push([nx,ny]);occ[ny][nx]=snakes.length;d=k;moved=true;break}}
      if(!moved)break}
    return path};
  // primero las largas (si no, las cortas ocupan todo), después el resto
  if(P.longP>0)for(const [sx,sy] of cells){if(!ok(sx,sy,reg[sy][sx])||r()>P.longP*.5)continue;
    const path=grow(sx,sy,Math.round(P.maxLen*(.5+.5*r())),P.straight,r()<.45?1:r()<.5?2:0);if(path.length<2){occ[sy][sx]=-1;continue}snakes.push({path})}
  for(const [sx,sy] of cells){
    if(!ok(sx,sy,reg[sy][sx])||r()>P.dens)continue;
    const long=r()<P.longP*.4;const want=long?Math.round(P.maxLen*(.5+.5*r())):2+Math.floor(r()*Math.max(1,Math.min(7,P.maxLen-1)));
    const mode=long?(r()<.45?1:r()<.5?2:0):(r()<.25?2:0);
    const path=grow(sx,sy,want,P.straight,mode);
    if(path.length<2){occ[sy][sx]=-1;continue}
    snakes.push({path})}
  const rayClear=(s,end,i)=>{const p=s.path;const h=end?p[p.length-1]:p[0],q=end?p[p.length-2]:p[1];const dx=h[0]-q[0],dy=h[1]-q[1];
    let x=h[0]+dx,y=h[1]+dy;while(x>=0&&y>=0&&x<C&&y<R){if(occ[y][x]>=0)return false;x+=dx;y+=dy}return true};
  const reocc=()=>{for(const row of occ)row.fill(-1);snakes.forEach((s,i)=>s.path.forEach(([x,y])=>occ[y][x]=i))};
  let full=null,order=[];
  // cuántas víboras distintas hay en la recta de salida (en el tablero lleno) = cuántas hay que sacar antes
  const hits=(s,end,i)=>{const p=s.path;const h=end?p[p.length-1]:p[0],q=end?p[p.length-2]:p[1];const dx=h[0]-q[0],dy=h[1]-q[1];const seen=new Set();
    let x=h[0]+dx,y=h[1]+dy;while(x>=0&&y>=0&&x<C&&y<R){const v=full[y][x];if(v>=0&&v!==i)seen.add(v);x+=dx;y+=dy}return seen.size};
  const peel=()=>{reocc();full=occ.map(row=>row.slice());order=[];const left=new Set(snakes.map((s,i)=>i));
    while(left.size){const cand=[];
      for(const i of left){const s=snakes[i];const e=[];if(rayClear(s,true,i))e.push(true);if(rayClear(s,false,i))e.push(false);if(e.length)cand.push([i,e])}
      if(!cand.length){const i=[...left][Math.floor(r()*left.size)];snakes[i].drop=true;left.delete(i);for(const [x,y] of snakes[i].path)occ[y][x]=-1;continue}
      for(const [i,e] of cand){const s=snakes[i];let end=e[0];
        if(e.length>1){const a=hits(s,true,i),b=hits(s,false,i);end=a===b?(r()<.5):(r()<.85?a>b:a<b)}
        if(!end)s.path.reverse();left.delete(i);order.push(i);for(const [x,y] of s.path)occ[y][x]=-1}}
    const keep=snakes.map(s=>!s.drop);const map=[];let k=0;snakes.forEach((s,i)=>{if(keep[i])map[i]=k++});
    order=order.filter(i=>keep[i]).map(i=>map[i]);snakes=snakes.filter(s=>!s.drop)};
  peel();
  // rellenar huecos con víboras cortas y volver a pelar (sigue siendo siempre resoluble)
  for(let pass=0;pass<4;pass++){reocc();let added=0;
    for(const [sx,sy] of cells){if(!ok(sx,sy,reg[sy][sx]))continue;const want=2+Math.floor(r()*Math.min(5,P.maxLen-1));
      const path=grow(sx,sy,want,.5,0);if(path.length<2){occ[sy][sx]=-1;continue}snakes.push({path});added++}
    if(!added)break;peel()}
  // dificultad: cadenas de dependencias largas y pocas víboras libres al empezar
  reocc();const dep=new Array(snakes.length).fill(0);let free=0,sumDeps=0,maxD=0;
  snakes.forEach((s,i)=>{const p=s.path,h=p[p.length-1],q=p[p.length-2];s.dx=h[0]-q[0];s.dy=h[1]-q[1]});
  const pos=new Array(snakes.length);order.forEach((i,k)=>pos[i]=k);
  for(const i of order){const s=snakes[i],h=s.path[s.path.length-1];const seen=new Set();let x=h[0]+s.dx,y=h[1]+s.dy;
    while(x>=0&&y>=0&&x<C&&y<R){const v=occ[y][x];if(v>=0&&v!==i)seen.add(v);x+=s.dx;y+=s.dy}
    let d=0;for(const v of seen)d=Math.max(d,dep[v]);dep[i]=d+1;maxD=Math.max(maxD,dep[i]);sumDeps+=seen.size;if(!seen.size)free++}
  const N=snakes.length||1;
  return {snakes,score:maxD+4*sumDeps/N-20*free/N+N*.01}}
function genLevel(n){
  const P=params(n),{reg,regCol}=buildRegions(P);
  let best=null;for(let c=0;c<P.cands;c++){const g=genOne(P,reg,n*104729+7+c*7717);if(!best||g.score>best.score)best=g}
  const r=rng(n*31+5);const pal=COLORS.slice().sort(()=>r()-.5).slice(0,P.colors);
  best.snakes.forEach(s=>{const [x,y]=s.path[0];const rc=regCol[reg[y][x]];s.color=rc||pal[Math.floor(r()*pal.length)];
    let x0=1e9,y0=1e9,x1=-1,y1=-1;for(const [a,b] of s.path){x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,a);y1=Math.max(y1,b)}s.bb=[x0,y0,x1,y1]});
  return {P,snakes:best.snakes,reg};
}

/* ---------- estado ---------- */
let G=null;
function startLevel(n){
  const L=genLevel(n);
  G={n,C:L.P.C,R:L.P.R,reg:L.reg,fig:L.P.fig,boss:L.P.boss,mmDirty:true,za:null,hard:L.P.hard||L.P.boss,world:WORLDS[Math.floor((n-1)/5)%WORLDS.length],snakes:L.snakes.map((s,i)=>Object.assign(s,{id:i,state:"board",s:0,shake:0})),
    hearts:3,lost:0,usedHint:false,fx:[],holes:[],tm:0,lastIn:-9,combo:0,maxCombo:0,comboPts:0,inN:0,bg:BGS[Math.floor((n-1)/10)%BGS.length],over:false,hint:null,tut:n===1,idle:0,total:L.snakes.length,go:false,pt:0};
  G.occ=Array.from({length:G.R},()=>new Int16Array(G.C).fill(-1));
  G.snakes.forEach(s=>s.path.forEach(([x,y])=>G.occ[y][x]=s.id));
  gridLayout();
  $("#lvl").textContent=G.boss?`${T.level} ${n} · ${BOSS[0]}`:G.hard?`${T.level} ${n} · ${T.hard}`:`${T.level} ${n}`;$("#lvl").classList.toggle("hard",G.hard);if(G.hard)setTimeout(()=>toast(G.boss?BOSS[1]:T.hardD),400);
  musIdx=0;if(musWant)music(true);
  drawHearts();updHint();updCnt();hideZoomTut(false);setTimeout(maybeZoomTut,900);
}
function updCnt(){if(G)$("#cnt").innerHTML=`<img src="img/i_snake.webp" alt="">${G.inN}/${G.total}`}
function drawHearts(){$("#hearts").innerHTML=[0,1,2].map(i=>`<img src="img/i_heart.webp" class="${i<G.hearts?"":"lost"}" alt="">`).join("")}
function updHint(){const b=$("#bs-hint b");b.textContent=S.hints>0?S.hints:"+";b.className=S.hints>0?"":"ad"}
function blockOf(s){const h=s.path[s.path.length-1];let x=h[0]+s.dx,y=h[1]+s.dy,k=0;
  while(x>=0&&y>=0&&x<G.C&&y<G.R){const v=G.occ[y][x];if(v>=0&&v!==s.id)return {gap:k,s:G.snakes[v]};x+=s.dx;y+=s.dy;k++}return null}
function exitSteps(s){const h=s.path[s.path.length-1];let k=0,x=h[0],y=h[1];while(x>=0&&y>=0&&x<G.C&&y<G.R){x+=s.dx;y+=s.dy;k++}return k}
function exitDist(s){const h=s.path[s.path.length-1];let k=0;let x=h[0],y=h[1];while(x>=0&&y>=0&&x<G.C&&y<G.R){x+=s.dx;y+=s.dy;k++}return k+s.path.length+1}

function tapSnake(s){
  if(G.over||s.state!=="board")return;G.go=true;G.idle=0;G.tut=false;G.hint=null;
  const b=blockOf(s);
  if(b){s.state="bump";s.target=b.gap+.15;s.back=false;s.onHit=()=>{b.s.shake=.35;sfx("bump",.9);vib(40);loseHeart()};return}
  s.state="exit";const n=s.path.length;s.vel=0;s.inHole=false;
  // hasta el borde de la pantalla (en coords del mundo)
  const h=pt(s,n-1),[wl,wt]=toW(0,LY.sat),[wr,wb]=toW(W,H-50);
  const dist=s.dx>0?(wr-h[0]):s.dx<0?(h[0]-wl):s.dy>0?(wb-h[1]):(h[1]-wt);
  s.edgeD=n-1+Math.max(exitSteps(s),dist/G.u-.5);s.target=s.edgeD+n+1;
  s.path.forEach(([x,y])=>{if(G.occ[y][x]===s.id)G.occ[y][x]=-1});G.mmDirty=true;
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

function blip(f){if(!sndOn)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;
  const o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.25,t+.05);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.18,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.07);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.08)}catch(e){}}
/* ---------- ciclo ---------- */
let lastT=performance.now();
function frame(t){const dt=Math.min(.05,(t-lastT)/1000);lastT=t;if(G&&!document.hidden)update(dt);draw(t/1000);requestAnimationFrame(frame)}
function update(dt){
  for(const s of G.snakes){
    if(s.shake>0)s.shake-=dt;
    if(s.state==="exit"){s.vel=Math.min(30,s.vel+dt*90);s.s+=s.vel*dt;if(!s.inHole&&s.path.length-1+s.s>=s.edgeD){s.inHole=true;onInHole(s)}if(s.s>=s.target){s.state="gone";S.freed++;onFreed(s)}}
    if(s.state==="bump"){if(!s.back){s.s+=dt*14;if(s.s>=s.target){s.s=s.target;s.back=true;s.onHit&&s.onHit()}}else{s.s-=dt*10;if(s.s<=0){s.s=0;s.state="board"}}}
  }
  if(G.za){const a=G.za;a.t=Math.min(1,a.t+dt/.3);const e=1-Math.pow(1-a.t,3);zoomAt(a.mx,a.my,a.z0+(a.z1-a.z0)*e);if(a.t>=1)G.za=null}
  const fz=G.z>1.05;if(fz!==G.fitOn){G.fitOn=fz;$("#bs-fit").style.display=fz?"":"none"}
  G.tm+=dt;if(G.go&&!G.over)G.pt+=dt;
  for(const h of G.holes){h.t+=dt;if(h.glow>0)h.glow-=dt;if(h.s.state==="gone")h.fade+=dt}
  G.holes=G.holes.filter(h=>h.fade<.6);
  for(const f of G.fx){if(f.txt){f.t+=dt;f.y+=f.vy*dt;continue}f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.sq)f.vy+=300*dt;else f.rot+=dt*4}
  G.fx=G.fx.filter(f=>f.t<f.life);
  if(!G.over&&!modalOpen){G.idle+=dt;if(G.snakes.every(s=>s.state==="gone")){G.over=true;setTimeout(onWin,350)}}
}
function onInHole(s){
  const e=pt(s,s.edgeD),[wl,wt]=toW(0,LY.top),[wr,wb]=toW(W,LY.bot),m=G.u*.9;
  const x=Math.min(wr-m,Math.max(wl+m,e[0])),y=Math.min(wb-m,Math.max(wt+m,e[1]));
  G.inN++;updCnt();
  if(G.tm-G.lastIn<1.0)G.combo++;else G.combo=1;G.lastIn=G.tm;G.maxCombo=Math.max(G.maxCombo,G.combo);
  const bonus=G.combo>1?Math.min(25,(G.combo-1)*5):0;G.comboPts+=bonus;
  sfx("hole",.7,30);vib(15);
  puff(x,y,HEX[s.color][0],10);sparks(x,y,6+Math.min(G.combo,6));
  G.fx.push({txt:"+"+(10+bonus),x,y:y-G.u*.4,vy:-70,t:0,life:.9,size:G.u*.55,col:"#fff"});
  if(G.combo>=2){G.fx.push({txt:`${T.combo} x${G.combo}!`,x,y:Math.max(LY.top,y-G.u*1.2),vy:-45,t:0,life:1.1,size:Math.min(34,G.u*(.5+Math.min(G.combo,6)*.04)),col:["#ffd84a","#ff9d3b","#ff5a52","#ff86c8","#ad6bf0"][Math.min(G.combo-2,4)]});sfx("combo",.45,350)}
  flyCoin(x,y);
}
function sparks(x,y,n){for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,sp=120+Math.random()*180;G.fx.push({img:"spark",x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:.7+Math.random()*.3,r:G.u*(.22+Math.random()*.18),rot:Math.random()*6})}}
function flyCoin(x,y){const tgt=$("#coins").getBoundingClientRect(),ar=$("#app").getBoundingClientRect();
  const e=document.createElement("img");e.src="img/i_coin.webp";e.className="flycoin";const [sx,sy]=toS(x,y);e.style.left=sx+"px";e.style.top=sy+"px";$("#app").appendChild(e);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.left=(tgt.left-ar.left+20)+"px";e.style.top=(tgt.top-ar.top+tgt.height/2)+"px";e.style.transform="translate(-50%,-50%) scale(.7)"}));
  setTimeout(()=>{e.remove();S.coins++;save();updCoins();sfx("coin",.35,60);const c=$("#coins");c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump")},620)}
function onFreed(s){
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
function bodyPts(s){const n=s.path.length;const L=n-1;const out=[];const st=.2;const lim=s.holeD!=null?s.holeD:1e9;
  for(let d=0;d<L;d+=st){if(d+s.s>lim)break;out.push(pt(s,d+s.s))}out.push(pt(s,Math.min(L+s.s,lim)));return out}

/* ---------- dibujo ---------- */
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function draw(time){
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);if(!G)return;
  const bg=IM[G.bg]||IM.bg_jungle;if(bg){const s=Math.max(W/bg.width,H/bg.height);const iw=bg.width*s,ih=bg.height*s;cx.drawImage(bg,(W-iw)/2,(H-ih)/2,iw,ih)}
  cx.setTransform(DPR*G.z,0,0,DPR*G.z,DPR*G.px,DPR*G.py);
  const {gx0,gy0,u,C,R}=G,w=G.world;
  cx.save();cx.lineJoin="round";cx.translate(0,u*.18);cx.strokeStyle="rgba(0,0,0,.13)";cx.lineWidth=u*.95;cx.stroke(G.bgPath);cx.restore();
  cx.lineJoin="round";cx.strokeStyle=w.e;cx.lineWidth=u*.9;cx.stroke(G.bgPath);cx.fillStyle=w.c;cx.fill(G.bgPath);
  if(u*G.z>=9){cx.fillStyle=w.g;cx.fill(G.dotPath)}
  // solo se dibuja lo que se ve en pantalla
  const [vx0,vy0]=toW(0,0),[vx1,vy1]=toW(W,H);G.view=[(vx0-gx0)/u-2,(vy0-gy0)/u-2,(vx1-gx0)/u+2,(vy1-gy0)/u+2];
  // víboras (las que salen arriba de todo)
  const order=G.snakes.filter(s=>s.state!=="gone").sort((a,b)=>(a.state==="board"?0:1)-(b.state==="board"?0:1));
  const V=G.view;for(const s of order){if(s.state==="board"&&s.bb){const b=s.bb;if(b[2]<V[0]||b[0]>V[2]||b[3]<V[1]||b[1]>V[3])continue}drawSnake(s,time)}
  // pista
  const hs=G.hint||((G.tut||(G.idle>9&&G.n<=4))?hintSnake():null);
  if(hs&&hs.state==="board"&&!G.over){const h=pt(hs,hs.path.length-1);const k=(time*1.6)%1;cx.strokeStyle=`rgba(255,255,255,${1-k})`;cx.lineWidth=4;cx.beginPath();cx.arc(h[0],h[1],u*(.7+k*1.1),0,Math.PI*2);cx.stroke();
    if(G.tut){cx.font=`${u*1.3}px sans-serif`;cx.textAlign="center";cx.textBaseline="top";cx.fillText("👆",h[0]+u*.3,h[1]+u*.3+Math.sin(time*6)*4)}}
  for(const f of G.fx){cx.globalAlpha=Math.max(0,1-f.t/f.life);
    if(f.txt){const k=Math.min(1,f.t/.15);cx.font=`900 ${f.size|0}px system-ui,sans-serif`;const hw=cx.measureText(f.txt).width/2+8;const [wl]=toW(0,0),[wr]=toW(W,0);const fx=Math.min(wr-hw,Math.max(wl+hw,f.x));cx.save();cx.translate(fx,f.y);cx.scale(.6+.4*k,.6+.4*k);cx.textAlign="center";cx.textBaseline="middle";cx.lineJoin="round";cx.lineWidth=f.size*.18;cx.strokeStyle="rgba(60,30,80,.85)";cx.strokeText(f.txt,0,0);cx.fillStyle=f.col;cx.fillText(f.txt,0,0);cx.restore();continue}
    if(f.img){const im=IM[f.img];if(im){cx.save();cx.translate(f.x,f.y);cx.rotate(f.rot);cx.drawImage(im,-f.r,-f.r,f.r*2,f.r*2);cx.restore()}continue}
    cx.fillStyle=f.col;if(f.sq){cx.save();cx.translate(f.x,f.y);cx.rotate(f.rot);cx.fillRect(-f.r,-f.r*.6,f.r*2,f.r*1.2);cx.restore()}else{cx.beginPath();cx.arc(f.x,f.y,f.r,0,Math.PI*2);cx.fill()}}
  cx.globalAlpha=1;
  drawMini();
}
function drawSnake(s,time){
  const u=G.u,[c1,c2]=HEX[s.color];let P=(s.state==="board"&&s.s===0)?s.path.map(([x,y])=>[G.gx0+(x+.5)*u,G.gy0+(y+.5)*u]):bodyPts(s);
  let ox=0,oy=0;if(s.shake>0){const a=Math.sin(s.shake*70)*u*.08;ox=a*s.dy;oy=a*s.dx}
  if(ox||oy)P=P.map(p=>[p[0]+ox,p[1]+oy]);
  const W1=u*.62;
  if(P.length<2&&s.holeD!=null&&s.s>=s.holeD)return;
  const line=(w,col,cap="round")=>{cx.lineWidth=w;cx.strokeStyle=col;cx.lineCap=cap;cx.lineJoin="round";cx.beginPath();cx.moveTo(P[0][0],P[0][1]);for(const p of P)cx.lineTo(p[0],p[1]);cx.stroke()};
  cx.save();cx.translate(0,u*.07);line(W1,"rgba(0,0,0,.18)");cx.restore();
  line(W1,c2);line(W1*.78,c1);
  // brillo
  cx.save();cx.translate(-W1*.12,-W1*.14);cx.globalAlpha=.35;line(W1*.18,"#fff");cx.restore();
  // cabeza (imagen: mira hacia abajo, lengua abajo)
  const hp=s.path.length-1+s.s;if(s.holeD!=null&&hp>=s.holeD)return;
  const hsc=s.holeD!=null?Math.min(1,.45+(s.holeD-hp)/.9*.55):1;
  let h=pt(s,hp);if(ox||oy)h=[h[0]+ox,h[1]+oy];const im=IM["h_"+s.color];
  if(im){const hw=u*.92*hsc,hh=hw*im.height/im.width;const ang=Math.atan2(-s.dx,s.dy);
    cx.save();cx.translate(h[0],h[1]);cx.rotate(ang);cx.drawImage(im,-hw/2,-hh*.36,hw,hh);cx.restore()}
}
// minimapa: aparece con zoom en tableros grandes; tocarlo te lleva a ese lugar
let MMC=null;
function drawMini(){G.mm=null;if(G.z<1.25||G.C<16)return;
  if(!MMC)MMC=document.createElement("canvas");
  if(G.mmDirty||MMC.width!==G.C||MMC.height!==G.R){MMC.width=G.C;MMC.height=G.R;const m=MMC.getContext("2d"),id=m.createImageData(G.C,G.R),d=id.data;
    for(let y=0;y<G.R;y++)for(let x=0;x<G.C;x++){const k=(y*G.C+x)*4;if(G.reg[y][x]>=0){d[k]=255;d[k+1]=255;d[k+2]=255;d[k+3]=110}}
    for(const s of G.snakes){if(s.state!=="board")continue;const h=HEX[s.color][1],r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);
      for(const [x,y] of s.path){const k=(y*G.C+x)*4;d[k]=r;d[k+1]=g;d[k+2]=b;d[k+3]=255}}
    m.putImageData(id,0,0);G.mmDirty=false}
  let mw=78,mh=mw*G.R/G.C;if(mh>104){mh=104;mw=mh*G.C/G.R}
  const x=W-mw-12,y=LY.top+2;cx.setTransform(DPR,0,0,DPR,0,0);
  cx.fillStyle="rgba(30,40,60,.55)";rr(x-5,y-5,mw+10,mh+10,9);cx.fill();
  cx.imageSmoothingEnabled=false;cx.drawImage(MMC,x,y,mw,mh);cx.imageSmoothingEnabled=true;
  const [a0,b0]=toW(0,LY.top),[a1,b1]=toW(W,LY.bot),f=mw/(G.C*G.u),ux=v=>x+(v-G.gx0)*f,uy=v=>y+(v-G.gy0)*f;
  const rx0=Math.max(x,ux(a0)),ry0=Math.max(y,uy(b0)),rx1=Math.min(x+mw,ux(a1)),ry1=Math.min(y+mh,uy(b1));
  cx.strokeStyle="#fff";cx.lineWidth=2;cx.strokeRect(rx0,ry0,Math.max(4,rx1-rx0),Math.max(4,ry1-ry0));
  G.mm={x,y,w:mw,h:mh,f}}
function hintSnake(){for(const s of G.snakes)if(s.state==="board"&&!blockOf(s))return s;return null}

/* ---------- toques ---------- */
const PTR=new Map();let gest=null;
function tapAt(sx,sy){
  if(G.mm&&sx>=G.mm.x-6&&sx<=G.mm.x+G.mm.w+6&&sy>=G.mm.y-6&&sy<=G.mm.y+G.mm.h+6){const m=G.mm;const wx=G.gx0+(sx-m.x)/m.f,wy=G.gy0+(sy-m.y)/m.f;G.px=W/2-wx*G.z;G.py=(LY.top+LY.bot)/2-wy*G.z;clampCam();sfx("tap");return}
  // si las víboras se ven muy chiquitas, el toque acerca la cámara a ese lugar
  if(G.u*G.z<20){zoomTo(sx,sy,Math.min(G.zmax,Math.max(G.z*1.6,36/G.u)));hideZoomTut(true);return}
  const [x,y]=toW(sx,sy);
  const i=Math.floor((x-G.gx0)/G.u),j=Math.floor((y-G.gy0)/G.u);
  let id=-1;if(i>=0&&j>=0&&i<G.C&&j<G.R)id=G.occ[j][i];
  if(id<0){let best=9;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=G.C||b>=G.R)continue;const v=G.occ[b][a];if(v<0)continue;const d=di*di+dj*dj;if(d<best){best=d;id=v}}}
  if(id>=0)tapSnake(G.snakes[id])}
function zoomTo(mx,my,z){G.za={mx,my,z0:G.z,z1:z,t:0}}
function zoomAt(mx,my,z){const [wx,wy]=toW(mx,my);G.z=Math.max(1,Math.min(G.zmax,z));G.px=mx-wx*G.z;G.py=my-wy*G.z;clampCam()}
const evp=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener("pointerdown",e=>{
  if(!G||modalOpen||$("#home").classList.contains("on"))return;
  cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);PTR.set(e.pointerId,evp(e));
  if(PTR.size===1){const [x,y]=evp(e);gest={x0:x,y0:y,lx:x,ly:y,moved:false,pinch:false}}
  else if(PTR.size===2&&gest){const [a,b]=[...PTR.values()];gest.pinch=true;gest.d0=Math.hypot(a[0]-b[0],a[1]-b[1]);gest.z0=G.z;hideZoomTut(true)}
});
cv.addEventListener("pointermove",e=>{if(!PTR.has(e.pointerId)||!gest)return;PTR.set(e.pointerId,evp(e));
  if(PTR.size>=2){const [a,b]=[...PTR.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,gest.z0*d/Math.max(10,gest.d0));
    const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(gest.mx!=null){G.px+=mx-gest.mx;G.py+=my-gest.my;clampCam()}gest.mx=mx;gest.my=my;return}
  const [x,y]=evp(e);if(Math.hypot(x-gest.x0,y-gest.y0)>10)gest.moved=true;
  if(gest.moved&&G.z>1){G.px+=x-gest.lx;G.py+=y-gest.ly;clampCam()}gest.lx=x;gest.ly=y});
const up=e=>{if(!PTR.has(e.pointerId))return;PTR.delete(e.pointerId);
  if(PTR.size===0&&gest){if(!gest.moved&&!gest.pinch&&e.type==="pointerup"){const [x,y]=evp(e);tapAt(x,y)}gest=null}
  else if(PTR.size===1&&gest){gest.mx=null;const [p]=[...PTR.values()];gest.lx=p[0];gest.ly=p[1]}};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{if(!G||modalOpen)return;e.preventDefault();const [x,y]=evp(e);zoomAt(x,y,G.z*Math.exp(-e.deltaY*.0015));hideZoomTut(true)},{passive:false});
// enseñar a hacer zoom (la primera vez que el tablero queda chico)
function maybeZoomTut(){if(S.zoomTut||!G||G.zmax<1.5)return;const e=$("#zoomtut");e.querySelector("p").textContent=T.zoom;e.classList.add("on");G.ztut=true}
function hideZoomTut(done){const e=$("#zoomtut");if(!e.classList.contains("on"))return;e.classList.remove("on");if(done){S.zoomTut=1;save()}}
$("#zoomtut").addEventListener("pointerdown",()=>hideZoomTut(false));

/* ---------- pista ---------- */
function useHint(){if(!G||G.over)return;const s=hintSnake();if(!s)return;
  if(S.hints>0){S.hints--;save();updHint();G.hint=s;G.usedHint=true;sfx("ding",.6);if(G.u*G.z<20)G.z=Math.min(G.zmax,36/G.u);if(G.z>1){const h=pt(s,s.path.length-1);G.px=W/2-h[0]*G.z;G.py=(LY.top+LY.bot)/2-h[1]*G.z;clampCam()}return}
  modal(T.hint,`<img class="ico" src="img/i_bulb.webp" alt=""><p>${T.hintD}</p><div class="col" id="m-c"></div>`);
  $("#m-c").appendChild(bigBtn(`<img src="img/i_video.webp" alt="">${T.watch} (+3)`,async()=>{closeModal();if(await rewardVideo()){S.hints+=3;save();updHint();useHint()}},"b"));
  $("#m-c").appendChild(bigBtn(`${coinImg(34)} 60 (+3)`,()=>{if(S.coins<60){toast(T.nocoins);return}S.coins-=60;S.hints+=3;save();updCoins();updHint();closeModal();sfx("coin");useHint()},"o"));
}
$("#bs-hint").onclick=()=>{sfx("tap");useHint()};
$("#bs-fit").onclick=()=>{sfx("tap");if(G)zoomTo(W/2,(LY.top+LY.bot)/2,1)};
$("#bs-restart").onclick=()=>{sfx("tap");if(G&&!G.over)startLevel(G.n)};

/* ---------- ganar / perder ---------- */
function reward(n){return (20+Math.floor(n/5)*5)*(isBoss(n)?5:isHard(n)?3:1)}
function onWin(){
  sfx("win");vib(40);confetti();
  const got=reward(G.n);S.coins+=got;S.lv=G.n+1;S.wins=(S.wins||0)+1;save();updCoins();
  const n=G.n;if(n>=10)pgUnlock("lv10");if(n>=50)pgUnlock("lv50");if(n>=100)pgUnlock("lv100");if(n>=500)pgUnlock("lv500");
  if(G.lost===0&&G.total>=8)pgUnlock("perfect");if(G.hard)pgUnlock("hard");if(!G.usedHint&&n>=20)pgUnlock("nohint");
  const d=today();if(S.lastDay!==d){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.streak=S.lastDay===y?(S.streak||1)+1:1;S.lastDay=d;save();if(S.streak>=7)pgUnlock("streak7")}
  pgScore("level",n);pgScore("freed",S.freed);
  const sec=Math.round(G.pt*10)/10;S.bt=S.bt||{};const prev=S.bt[n];let rec=false;
  if(G.lost===0){if(prev&&sec<prev)rec=true;if(!prev||sec<prev){S.bt[n]=sec;save()}
    if(G.total>=FAST_MIN){const fb=S.fastBest;if(!fb||sec<fb){S.fastBest=sec;save()}pgScore("fast",Math.round(sec*1000))}}
  const best=S.bt[n];
  const stars=Math.max(1,3-G.lost),sp=G.inN*10,lp=G.hearts*50,tot=sp+G.comboPts+lp;S.score=(S.score||0)+tot;S.st=S.st||{};S.st[n]=Math.max(S.st[n]||0,stars);save();
  setTimeout(()=>{
    modal(stars===3?T.perfect:T.win,`<img class="mascot" src="img/mascot_happy.webp" alt="">
      <div class="stars">${[0,1,2].map(i=>`<span class="st s${i}"><img src="img/star_empty.webp" alt=""><img class="f" src="img/star_full.webp" alt=""></span>`).join("")}</div>
      <div class="tally"><div class="tr"><span><img src="img/i_snake.webp" alt="">${T.snakes} ${G.inN}×10</span><b>${sp}</b></div>
      <div class="tr"><span>🔥 ${T.combo}${G.maxCombo>1?" x"+G.maxCombo:""}</span><b>+${G.comboPts}</b></div>
      <div class="tr"><span><img src="img/i_heart.webp" alt="">${T.lives} ${G.hearts}×50</span><b>+${lp}</b></div>
      <div class="tr"><span>⏱️ ${T.time}${best&&!rec&&G.lost===0&&prev?` <small class="bt">(${T.best} ${fmtT(best)})</small>`:""}</span><b>${fmtT(sec)}</b></div>
      <div class="tr tot"><span>${T.total}</span><b id="tot">0</b></div></div>
      ${rec?`<div class="newrec" id="newrec">🏆 ${T.rec}<small id="wrank"></small></div>`:""}
      <div id="wincoins">${coinImg(44)}+${got}</div><div class="col" id="m-c"></div>`,false);
    for(let i=0;i<stars;i++)setTimeout(()=>{const e=$(".st.s"+i);if(e){e.classList.add("on");sfx("star",.55+i*.15)}vib(20)},350+i*380);
    const rows=[...document.querySelectorAll(".tr")];rows.forEach((r,i)=>setTimeout(()=>r.classList.add("on"),300+stars*380+i*220));
    setTimeout(()=>{const e=$("#tot");if(!e)return;const t0=performance.now();let lt=0;const step=t=>{const k=Math.min(1,(t-t0)/800);e.textContent=Math.round(tot*k);if(t-lt>55&&k<1){lt=t;blip(600+k*900)}if(k<1)requestAnimationFrame(step);else{sfx("coin");e.parentNode.classList.add("pop");if(rec)setTimeout(showRec,350)}};requestAnimationFrame(step)},300+stars*380+rows.length*220);
    let dbl=false;
    const bx2=bigBtn(`<img src="img/i_video.webp" alt="">${T.x2}`,async()=>{if(dbl)return;if(await rewardVideo()){dbl=true;S.coins+=got;save();updCoins();sfx("coin");$("#wincoins").innerHTML=`${coinImg(44)}+${got*2}`;bx2.style.display="none"}},"b");
    $("#m-c").appendChild(bx2);$("#m-c").appendChild(bigBtn(T.next,()=>{closeModal();nextLevel()}));
  },900);
}
function showRec(){const e=$("#newrec");if(!e)return;e.classList.add("on");sfx("star",1.3);vib(30);
  const P=PGP();if(P&&pgOk&&PG_LB.fast&&P.rank&&G.total>=FAST_MIN)setTimeout(()=>P.rank({id:PG_LB.fast}).then(r=>{const w=$("#wrank");if(w&&r&&r.rank>0)w.textContent=T.world.replace("{r}",r.rank)}).catch(()=>{}),1500)}
async function nextLevel(){await showInterstitial();startLevel(S.lv);maybeRate()}
function onLose(){
  sfx("lose",.7);vib(60);
  modal(T.lost,`<img class="mascot" src="img/mascot_sad.webp" alt=""><p>${T.lostD}</p><div class="col" id="m-c"></div>`,false);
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
function applyBW(){document.documentElement.classList.toggle("bw",!!S.bw)}
applyBW();
function openSettings(){
  modal(T.settings,`<div class="row" style="margin:6px 0 12px">
    <button class="tog ${sndOn?"":"off"}" id="s-snd" style="background-image:url(img/i_sound.webp)"></button>
    <button class="tog ${musOn?"":"off"}" id="s-mus" style="background-image:url(img/i_music.webp)"></button>
    <button class="tog ${vibOn?"":"off"}" id="s-vib" style="background-image:url(img/i_heart.webp)"></button></div>
    <button class="bwsw ${S.bw?"on":""}" id="s-bw"><span class="bwi"></span>${T.bw}<span class="knob"></span></button>
    <div class="col" id="m-c"></div><a class="lnk" href="https://motorolla0875.github.io/snake-out/privacy/" target="_blank">${T.privacy}</a>`);
  $("#s-snd").onclick=()=>{sndOn=!sndOn;S.snd=sndOn;save();sfx("tap");openSettings()};
  $("#s-mus").onclick=()=>{musOn=!musOn;S.music=musOn;save();music(true);openSettings()};
  $("#s-bw").onclick=()=>{S.bw=!S.bw;save();applyBW();sfx("tap");openSettings()};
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
  modal(T.gift,`<img class="chest" id="chest" src="img/chest.webp" alt=""><p id="chp">${T.open}</p><div id="wincoins" style="display:none">${coinImg(44)}+${got}</div><div class="col" id="m-c" style="display:none"></div>`);
  $("#chest").onclick=()=>{const c=$("#chest");if(c.classList.contains("open"))return;c.classList.add("open");c.src="img/chest_open.webp";sfx("chest",.8);vib(40);$("#chp").textContent=T.giftD;$("#wincoins").style.display=$("#m-c").style.display="flex";$("#wincoins").classList.add("pop")};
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
