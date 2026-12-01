"use strict";

const video = document.querySelector("video");
const hand = document.querySelector("#hand");
const output = document.querySelector("#message");
const notice = document.querySelector("#audio-notice");
const stopButton = document.querySelector("#stop");
const consolePanel = document.querySelector(".demo-console");
const plot = document.querySelector("#curve-chart");
const ctx = plot.getContext("2d");
const SVG_NS = "http://www.w3.org/2000/svg";
const cooldown = 10000;
const period = 500;
const windowMs = 20000;
const threshold = 400;
const started = performance.now();
const history = [];
let pausedAt = null;
let frozenSamples = [];
let audio = null;
let visibleMessageUntil = 0;
let lastFinger = null;
let activeLab = true;

// Angles shown by the prototype are rounded estimates derived from analog readings.
function degrees(raw) {
  return Math.round(Math.max(0, Math.min(1, (490 - raw) / 220)) * 180);
}
function analog(angle) {
  return Math.round(490 - angle * 220 / 180);
}
function svg(tag, attrs, parent) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  parent.append(el);
  return el;
}
const geometry = [
  {x:113,y:208,axis:-.91,lengths:[32,29,23],width:26},
  {x:131,y:148,axis:-.12,lengths:[43,36,28],width:30},
  {x:167,y:140,axis:-.02,lengths:[50,41,30],width:31},
  {x:203,y:144,axis:.06,lengths:[46,35,27],width:29},
  {x:235,y:155,axis:.21,lengths:[33,26,21],width:25}
];
const fingers = [...document.querySelectorAll(".bend-row")].map((row, i) => {
  const slider = row.querySelector("input");
  const name = row.querySelector("label span:nth-child(2)").textContent;
  const color = row.style.getPropertyValue("--sensor");
  const base = geometry[i];
  const group = svg("g", {class:"finger", role:"slider", tabindex:"0", "aria-label":"Dobrar "+name, "aria-valuemin":"0", "aria-valuemax":"180", "aria-valuenow":"0"}, document.querySelector("#digits"));
  const title = svg("title", {}, group);
  title.textContent = name;
  const wireEnd = 160 + i*10;
  svg("path", {d:"M "+base.x+" "+base.y+" Q "+(base.x-4)+" "+(base.y+38)+" "+wireEnd+" 228", fill:"none", stroke:"#5a4c22", "stroke-width":2, "stroke-dasharray":"4 3"}, document.querySelector("#wires"));
  const layers = [
    svg("path",{class:"hit",stroke:"transparent","stroke-width":Math.max(36,base.width+7)},group),
    svg("path",{stroke:"#252629","stroke-width":base.width+4},group),
    svg("path",{stroke:"url(#fabric)","stroke-width":base.width},group),
    svg("path",{stroke:"#574613","stroke-width":3},group)
  ];
  const joints = Array.from({length:2},()=>svg("circle",{r:3.6, fill:"#f5d16a",stroke:"#5e4a12","stroke-width":1.5},group));
  const tip = svg("circle",{r:7.7,fill:color,stroke:"#fffaf1","stroke-width":2.6},group);
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.textContent = name;
  toggle.setAttribute("aria-label","Exibir curva do "+name.toLowerCase());
  toggle.setAttribute("aria-pressed","true");
  toggle.style.setProperty("--sensor",color);
  document.querySelector("#legend").append(toggle);
  const f = {base,group,layers,joints,tip,index:i,name,slider,color,toggle,phrase:row.querySelector("small").textContent,
    meter:row.querySelector("output"),angle:0,raw:490,blockedUntil:0,show:true,drag:null};
  toggle.addEventListener("click",()=>{
    f.show = !f.show;
    toggle.setAttribute("aria-pressed",String(f.show));
    paintChart();
  });
  return f;
});

function pose(f) {
  const {x,y,lengths,axis} = f.base;
  const bend = f.angle / 180 * Math.PI;
  const points = [[x,y]];
  let px=x, py=y;
  for (let j=0;j<3;j++) {
    const turn = bend * [.38,.77,1.13][j];
    const along = lengths[j]*Math.cos(turn);
    const across = lengths[j]*Math.sin(turn)*(f.index===0 ? .92 : .17);
    px += along*Math.sin(axis) + across*Math.cos(axis);
    py += -along*Math.cos(axis) + across*Math.sin(axis);
    points.push([px,py]);
  }
  const path=points.map(([a,b],i)=>(i ? "L" : "M")+a.toFixed(2)+" "+b.toFixed(2)).join(" ");
  for (const layer of f.layers) layer.setAttribute("d",path);
  [...f.joints,f.tip].forEach((node,i)=>{
    node.setAttribute("cx",points[i+1][0]);
    node.setAttribute("cy",points[i+1][1]);
  });
}
function stopVoice() {
  const previous = audio;
  audio = null;
  if (previous) previous.pause();
  stopButton.disabled = true;
  consolePanel.classList.remove("is-playing");
}
function playPhrase(f) {
  stopVoice();
  video.pause();
  const voice = document.querySelector('input[name="voice"]:checked').value;
  const path = "assets/audio/"+voice+"/"+(f.index+1)+".mp3";
  const sound = new Audio(typeof localMedia === "function" ? localMedia(path) : path);
  audio=sound;
  notice.textContent="";
  stopButton.disabled=false;
  sound.addEventListener("playing",()=>{if(audio===sound) consolePanel.classList.add("is-playing");});
  sound.addEventListener("ended",()=>{if(audio===sound) stopVoice();});
  sound.play().catch(()=>{
    if(audio!==sound) return;
    stopVoice();
    notice.textContent="O navegador não reproduziu a voz. Toque em “Ouvir novamente” para ouvir a frase.";
  });
}
const replay = document.createElement("button");
replay.type="button";
replay.id="replay";
replay.textContent="Ouvir novamente";
replay.hidden=true;
stopButton.after(replay);
replay.addEventListener("click",()=>{if(lastFinger) playPhrase(lastFinger);});
stopButton.addEventListener("click",stopVoice);
video.addEventListener("play",stopVoice);
document.querySelectorAll('input[name="voice"]').forEach(r=>r.addEventListener("change",()=>{
  if(lastFinger && performance.now()<visibleMessageUntil) playPhrase(lastFinger);
}));
function trigger(f,now) {
  if(f.raw>=threshold || now<f.blockedUntil) return;
  f.blockedUntil=now+cooldown;
  visibleMessageUntil=f.blockedUntil;
  lastFinger=f;
  output.textContent=f.phrase;
  replay.hidden=false;
  playPhrase(f);
}
function setBend(f,value) {
  const next=Math.max(0,Math.min(180,Math.round(value)));
  const previousRaw=f.raw;
  f.angle=next;f.raw=analog(next);
  const reading=degrees(f.raw);
  f.slider.value=String(next);
  f.meter.value=reading+"°";
  f.slider.setAttribute("aria-valuetext",reading+" graus");
  f.group.setAttribute("aria-valuenow",String(next));
  f.group.setAttribute("aria-valuetext",reading+" graus");
  f.group.classList.toggle("bent",f.raw<threshold);
  pose(f);
  if (previousRaw>=threshold && f.raw<threshold) trigger(f,performance.now());
}
function localPoint(e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(hand.getScreenCTM().inverse());
}
for(const f of fingers) {
  setBend(f,0);
  f.slider.addEventListener("input",()=>setBend(f,Number(f.slider.value)));
  const g=f.group;
  g.addEventListener("pointerdown",e=>{
    if(e.button!==0 || f.drag) return;
    const start=localPoint(e);
    f.drag={id:e.pointerId,start,angle:f.angle,moved:false};
    g.setPointerCapture(e.pointerId);
    g.focus({preventScroll:true});
    e.preventDefault();
  });
  g.addEventListener("pointermove",e=>{
    if(!f.drag||e.pointerId!==f.drag.id)return;
    const point=localPoint(e);
    const dx=point.x-f.drag.start.x,dy=point.y-f.drag.start.y;
    if(Math.hypot(dx,dy)>4)f.drag.moved=true;
    if(f.drag.moved) setBend(f,f.drag.angle+(dy*Math.cos(f.base.axis)-dx*Math.sin(f.base.axis))*1.75);
  });
  g.addEventListener("pointerup",e=>{
    if(!f.drag||e.pointerId!==f.drag.id)return;
    const tap=!f.drag.moved;
    f.drag=null;
    if(tap)setBend(f,f.angle>=90?0:140);
  });
  g.addEventListener("lostpointercapture",()=>{f.drag=null;});
  g.addEventListener("keydown",e=>{
    const values={ArrowUp:f.angle+5,ArrowRight:f.angle+5,ArrowDown:f.angle-5,ArrowLeft:f.angle-5,Home:0,End:180," ":f.angle>=90?0:140,Enter:f.angle>=90?0:140};
    if(Object.hasOwn(values,e.key)){e.preventDefault();setBend(f,values[e.key]);}
  });
}
document.querySelector("#open-hand").addEventListener("click",()=>{
  for(const f of fingers) setBend(f,0);
  stopVoice();
  output.textContent="Mão aberta";
  notice.textContent="";
  visibleMessageUntil=0;
});
function paintChart() {
  const box=plot.getBoundingClientRect();
  if(box.width<1 || box.height<1)return;
  const w=box.width,h=box.height,scale=Math.min(devicePixelRatio||1,3);
  if(plot.width!==Math.round(w*scale)||plot.height!==Math.round(h*scale)){
    plot.width=Math.round(w*scale);plot.height=Math.round(h*scale);
  }
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,w,h);
  const left=44,right=w-12,top=13,bottom=h-29;
  const now=pausedAt??performance.now();
  const data=pausedAt===null?history:frozenSamples;
  const start=now-windowMs;
  const x=(t)=>left+(right-left)*(t-start)/windowMs;
  const y=(a)=>bottom-(bottom-top)*a/180;
  function line(x1,y1,x2,y2,color,dash=[]) {
    ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=1;
    ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  ctx.font="12px system-ui";ctx.fillStyle="#565557";ctx.textAlign="right";
  for(const tick of [0,45,90,135,180]){
    line(left,y(tick),right,y(tick),"#dedbd3");
    ctx.fillText(tick+"°",left-7,y(tick)+4);
  }
  for(const ago of [20,15,10,5,0]){
    const xx=x(now-ago*1000);
    ctx.textAlign=ago===0?"right":ago===20?"left":"center";
    ctx.fillText(ago===0?"agora":"−"+ago+" s",xx,bottom+21);
  }
  line(left,y(degrees(threshold)),right,y(degrees(threshold)),"#765c22",[5,4]);
  ctx.save();ctx.beginPath();ctx.rect(left,top-2,right-left,bottom-top+4);ctx.clip();
  const patterns=[[],[8,3],[3,2],[10,3,2,3],[2,4]];
  for(const f of fingers){
    if(!f.show)continue;
    ctx.beginPath();ctx.setLineDash(patterns[f.index]);ctx.strokeStyle=f.color;ctx.lineWidth=2.4;
    for(let i=0;i<data.length;i++){
      const p=data[i];const xx=x(p.t),yy=y(p.angles[f.index]);
      if(i===0||(p.t-data[i-1].t)>period*3)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
    }
    ctx.stroke();
    if(data.length){const p=data[data.length-1];ctx.beginPath();ctx.arc(x(p.t),y(p.angles[f.index]),3,0,2*Math.PI);ctx.fillStyle=f.color;ctx.fill();}
  }
  ctx.restore();ctx.setLineDash([]);
}
function sample() {
  if(document.hidden)return;
  const now=performance.now();
  if(activeLab && video.paused) for(const f of fingers) trigger(f,now);
  if(visibleMessageUntil && now>=visibleMessageUntil){visibleMessageUntil=0;output.textContent="Dobre um dedo";}
  history.push({t:now,angles:fingers.map(f=>degrees(f.raw))});
  while(history.length>1 && history[1].t<now-windowMs)history.shift();
  if(pausedAt===null && activeLab)paintChart();
}
const pause=document.querySelector("#pause-chart");
pause.addEventListener("click",()=>{
  if(pausedAt===null){pausedAt=performance.now();frozenSamples=history.slice();}
  else {pausedAt=null;frozenSamples=[];}
  const frozen=pausedAt!==null;
  pause.textContent=frozen?"Retomar gráfico":"Pausar gráfico";
  pause.setAttribute("aria-pressed",String(frozen));
  document.querySelector("#chart-state").textContent=frozen?"Gráfico pausado · Os controles da luva continuam ativos.":"Últimos 20 segundos · Uma amostra a cada 0,5 s";
  paintChart();
});
if("IntersectionObserver" in window) new IntersectionObserver(entries=>{
  activeLab=entries[0].isIntersecting;
  if(activeLab) paintChart();
}).observe(document.querySelector("#experiencia"));
new ResizeObserver(paintChart).observe(plot);
sample();
setInterval(sample,period);
window.addEventListener("pagehide",stopVoice);


const photos = [
  {file:"visita-institucional", short:"Visita institucional", kind:"Visita institucional", title:"Encontro com representantes do Paraná", alt:"Grupo reunido no espaço de demonstração durante uma visita institucional.", caption:"A equipe recebeu Roni Miranda Vieira, secretário de Estado da Educação, Aldo Nelson Bona, secretário de Ciência, Tecnologia e Ensino Superior, e Ademir Fanfa Ribas, vice-reitor da UNICENTRO."},
  {file:"demonstracao-visita", short:"A luva em uso", kind:"Tecnologia em demonstração", title:"O protótipo nas mãos de quem apresenta", alt:"Participante veste a luva amarela e estende os dedos diante de visitantes.", caption:"Durante a visita institucional, o grupo apresentou a luva amarela. Na foto, é possível ver os sensores ao longo dos dedos e o módulo preso ao antebraço."},
  {file:"reuniao-academicos", short:"Ciência da Computação", kind:"Reunião de trabalho", title:"Desenvolvimento com acadêmicos da UNICENTRO", alt:"Acadêmicos ao redor de uma mesa de trabalho com computadores.", caption:"Acadêmicos da UNICENTRO se reúnem para discutir o funcionamento do protótipo e as próximas etapas de desenvolvimento."},
  {file:"clinica-cedeteg", short:"Clínica Escola", kind:"Pesquisa em saúde", title:"Diálogo com a Fisioterapia no CEDETEG", alt:"Grupo reunido em uma sala da Clínica Escola de Fisioterapia.", caption:"Encontro com professores na Clínica Escola de Fisioterapia da UNICENTRO, em Guarapuava. A colaboração aproxima o desenvolvimento do dispositivo das questões de conforto, movimento e usabilidade."},
  {file:"encontro-clinica", short:"Conversa na clínica", kind:"Reunião na UNICENTRO", title:"Apresentação na Clínica Escola", alt:"Participantes acompanham uma conversa em sala, ao redor de uma mesa com o protótipo.", caption:"Registro da reunião de trabalho na Clínica Escola de Fisioterapia do campus CEDETEG. Na mesa, o protótipo acompanha a conversa entre a equipe do projeto e profissionais da universidade."},
  {file:"demo1", short:"Apresentação da equipe", kind:"Demonstração", title:"Apresentação do dispositivo", alt:"Participantes conversam junto à bancada onde estão a luva e o computador.", caption:"A equipe apresenta os componentes da luva junto à bancada usada para demonstrar o sistema."},
  {file:"demo2", short:"Sensores e movimento", kind:"Demonstração", title:"Dois componentes no mesmo gesto", alt:"Pessoa mostra a luva amarela e o módulo eletrônico junto ao antebraço.", caption:"A luva reúne os sensores nos dedos e a eletrônica no antebraço. A demonstração permite ver como essas peças acompanham o movimento da mão."},
  {file:"demo3", short:"Bancada de testes", kind:"Apresentação técnica", title:"A interface acompanha a demonstração", alt:"Grupo acompanha uma explicação diante do notebook e da luva.", caption:"Com a luva e o notebook lado a lado, os participantes acompanham a apresentação do protótipo e da sua interface."},
];
const photoImage = document.querySelector("#gallery-photo");
const photoTitle = document.querySelector("#gallery-title");
const photoKind = document.querySelector("#gallery-kind");
const photoCaption = document.querySelector("#gallery-caption");
const photoCount = document.querySelector("#gallery-count");
const thumbs = document.querySelector("#thumbs");
const photoButtons = photos.map((photo, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "thumb";
  button.setAttribute("aria-controls","gallery-photo gallery-title gallery-caption");
  const preview = document.createElement("img");
  preview.src = "assets/" + photo.file + ".webp";
  preview.alt = "";
  preview.loading = "lazy";
  const name = document.createElement("span");
  name.textContent = photo.short;
  button.append(preview,name);
  button.addEventListener("click", () => showPhoto(index));
  thumbs.append(button);
  return button;
});
function showPhoto(index) {
  const photo = photos[index];
  photoImage.src = "assets/" + photo.file + ".webp";
  photoImage.alt = photo.alt;
  photoTitle.textContent = photo.title;
  photoKind.textContent = photo.kind;
  photoCaption.textContent = photo.caption;
  photoCount.textContent = (index + 1) + " de " + photos.length;
  photoButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
}
showPhoto(0);
document.querySelector("#gallery-rail").hidden = false;

const bar = document.querySelector(".top");
const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu");
const mobile = window.matchMedia("(max-width: 54rem)");
const sections = [...menu.querySelectorAll('a[href^="#"]')].map(link=>({
  link, section: document.getElementById(link.hash.slice(1))
})).filter(item=>item.section);
let lastActive;
function updateNavigation() {
  const line = bar.getBoundingClientRect().height + 24;
  bar.classList.toggle("is-scrolled", scrollY > 3);
  let active;
  for (const item of sections) {
    const bounds = item.section.getBoundingClientRect();
    if (bounds.top <= line && bounds.bottom > line) active = item.link;
  }
  if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 3) {
    active = sections[sections.length-1]?.link;
  }
  if (active !== lastActive) {
    lastActive?.removeAttribute("aria-current");
    active?.setAttribute("aria-current","location");
    lastActive = active;
  }
}
function setMenu(open) {
  menu.hidden = mobile.matches && !open;
  menuToggle.setAttribute("aria-expanded", String(mobile.matches && open));
}
function adaptMenu() {
  menuToggle.hidden = !mobile.matches;
  setMenu(false);
}
bar.classList.add("nav-ready");
menuToggle.addEventListener("click",()=>setMenu(menu.hidden));
menu.addEventListener("click",event=>{
  const link=event.target.closest("a");
  if(link && mobile.matches) {
    setMenu(false);
    const target=document.getElementById(link.hash.slice(1));
    if(target){target.setAttribute("tabindex","-1");target.focus({preventScroll:true});}
  }
});
bar.querySelector(".brand").addEventListener("click",()=>setMenu(false));
document.addEventListener("pointerdown",e=>{
  if(mobile.matches && !menu.hidden && !bar.contains(e.target)) setMenu(false);
});
bar.addEventListener("focusout",event=>{
  if(mobile.matches && event.relatedTarget && !bar.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape" && mobile.matches && !menu.hidden) {setMenu(false);menuToggle.focus();}
});
mobile.addEventListener("change",adaptMenu);
adaptMenu();
new ResizeObserver(()=>{
  document.documentElement.style.setProperty("--header-height",bar.getBoundingClientRect().height+"px");
  updateNavigation();
}).observe(bar);
window.addEventListener("scroll",updateNavigation,{passive:true});
window.addEventListener("resize",updateNavigation);
window.addEventListener("load",updateNavigation);
window.addEventListener("hashchange",updateNavigation);
updateNavigation();


const photoDialog = document.querySelector("#photo-dialog");
document.querySelector("#zoom-photo").addEventListener("click", () => {
  const full = document.querySelector("#zoom-image");
  full.src = photoImage.src;
  full.alt = photoImage.alt;
  document.querySelector("#photo-dialog-title").textContent = photoTitle.textContent;
  photoDialog.showModal();
});
document.querySelector("#close-photo").addEventListener("click",()=>photoDialog.close());
photoDialog.addEventListener("click",e=>{if(e.target===photoDialog)photoDialog.close();});
