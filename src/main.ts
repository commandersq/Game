import "@fontsource/estedad/800.css";\nimport "@fontsource/estedad/900.css";\nimport "./style.css";
import * as T from "three";
import { makeCity, makePlayer } from "./world";

const app=document.querySelector<HTMLElement>("#app")!;\nconst orientationToast=document.querySelector<HTMLElement>("#orientation-toast")!;
const menu=document.querySelector<HTMLElement>("#start-screen")!;
const soloButton=document.querySelector<HTMLButtonElement>("#solo-button")!;
const multiButton=document.querySelector<HTMLButtonElement>("#multi-button")!;
const canvas=document.querySelector<HTMLCanvasElement>("#game-canvas")!;
const joy=document.querySelector<HTMLElement>("#joystick")!;
const stick=document.querySelector<HTMLElement>("#stick")!;
const hud=document.querySelector<HTMLElement>(".game-hud")!;
const loader=document.querySelector<HTMLElement>("#loading-screen")!;
const loadingFill=document.querySelector<HTMLElement>("#loading-fill")!;
const loadingPercent=document.querySelector<HTMLElement>("#loading-percent")!;
const loadingStatus=document.querySelector<HTMLElement>("#loading-status")!;
const accountPanel=document.querySelector<HTMLElement>("#account-panel")!;
const noticePanel=document.querySelector<HTMLElement>("#notice-panel")!;
const accountTitle=document.querySelector<HTMLElement>("#account-title")!;
const accountMessage=document.querySelector<HTMLElement>("#account-message")!;
const confirmWrap=document.querySelector<HTMLElement>("#confirm-wrap")!;
const loginTab=document.querySelector<HTMLButtonElement>("#login-tab")!;
const registerTab=document.querySelector<HTMLButtonElement>("#register-tab")!;
const accountForm=document.querySelector<HTMLFormElement>("#account-form")!;
let registerMode=false;

const orient=()=>app.dataset.orientation=matchMedia("(orientation:landscape)").matches?"landscape":"portrait";
orient();addEventListener("resize",orient);
function openPanel(panel:HTMLElement){panel.classList.add("is-open");panel.setAttribute("aria-hidden","false")}
function closePanel(panel:HTMLElement){panel.classList.remove("is-open");panel.setAttribute("aria-hidden","true")}
document.querySelector("#account-open")!.addEventListener("click",()=>{accountMessage.textContent="سامانه حساب کاربری هنوز به سرور متصل نشده است.";openPanel(accountPanel)});
document.querySelector("#account-close")!.addEventListener("click",()=>closePanel(accountPanel));
document.querySelector("#notice-close")!.addEventListener("click",()=>closePanel(noticePanel));
document.querySelector("#notice-ok")!.addEventListener("click",()=>closePanel(noticePanel));
function setAccountMode(isRegister:boolean){registerMode=isRegister;registerTab.classList.toggle("active",isRegister);loginTab.classList.toggle("active",!isRegister);confirmWrap.classList.toggle("visible",isRegister);accountTitle.textContent=isRegister?"ساخت حساب کاربری":"ورود به اکانت";accountMessage.textContent="سامانه حساب کاربری هنوز به سرور متصل نشده است."}
loginTab.addEventListener("click",()=>setAccountMode(false));
registerTab.addEventListener("click",()=>setAccountMode(true));
accountForm.addEventListener("submit",e=>{e.preventDefault();accountMessage.textContent=registerMode?"ثبت‌نام هنوز فعال نیست؛ ابتدا باید اتصال امن حساب کاربری راه‌اندازی شود.":"ورود هنوز فعال نیست؛ ابتدا باید اتصال امن حساب کاربری راه‌اندازی شود."});
multiButton.addEventListener("click",()=>openPanel(noticePanel));

let renderer:T.WebGLRenderer|undefined,scene:T.Scene|undefined,camera:T.PerspectiveCamera|undefined,player:ReturnType<typeof makePlayer>|undefined,buildings:ReturnType<typeof makeCity>=[],started=false,px=0,pz=0,pid:number|null=null,last=0;
const keys=new Set<string>();
const nextFrame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
function progress(value:number,status:string){loadingFill.style.width=`${value}%`;loadingPercent.textContent=`${new Intl.NumberFormat("fa-IR").format(value)}٪`;loadingStatus.textContent=status}
soloButton.addEventListener("click",()=>{if(started)return;started=true;menu.classList.add("is-hidden");loader.classList.add("is-active");void boot()});

async function boot(){
  progress(0,"شروع موتور بازی");await nextFrame();
  scene=new T.Scene();scene.background=new T.Color(0x9aa49a);progress(12,"ساخت محیط سه‌بعدی");await nextFrame();
  buildings=makeCity(scene);progress(54,"ساخت خیابان‌ها و ساختمان‌ها");await nextFrame();
  player=makePlayer(scene);progress(70,"آماده‌سازی شخصیت بازیکن");await nextFrame();
  camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);camera.position.set(0,5,-9);progress(82,"تنظیم دوربین سوم‌شخص");await nextFrame();
  renderer=new T.WebGLRenderer({canvas,antialias:innerWidth>900,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  addEventListener("resize",()=>{if(!camera||!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
  progress(96,"راه‌اندازی گرافیک و کنترل‌ها");await nextFrame();
  last=performance.now();renderer.setAnimationLoop(frame);progress(100,"شهر آماده است");await new Promise(resolve=>setTimeout(resolve,280));
  loader.classList.remove("is-active");canvas.classList.add("is-active");hud.classList.add("is-active");
}
function frame(now:number){
  if(!renderer||!scene||!camera||!player)return;
  const dt=Math.min((now-last)/1000,.04);last=now;
  let x=px,z=pz;
  if(keys.has("a")||keys.has("arrowleft"))x--;if(keys.has("d")||keys.has("arrowright"))x++;
  if(keys.has("w")||keys.has("arrowup"))z++;if(keys.has("s")||keys.has("arrowdown"))z--;
  const len=Math.hypot(x,z);
  if(len>.08){
    const stepX=x/len*7*dt,stepZ=z/len*7*dt;
    const blocked=(tx:number,tz:number)=>buildings.some(b=>tx+.45>b.minX&&tx-.45<b.maxX&&tz+.45>b.minZ&&tz-.45<b.maxZ);
    const nx=T.MathUtils.clamp(player.g.position.x+stepX,-195,195),nz=T.MathUtils.clamp(player.g.position.z+stepZ,-195,195);
    if(!blocked(nx,player.g.position.z))player.g.position.x=nx;
    if(!blocked(player.g.position.x,nz))player.g.position.z=nz;
    player.g.rotation.y=Math.atan2(x,z);
  }
  const p=player.g.position;
  camera.position.lerp(new T.Vector3(p.x,p.y+4.5,p.z-8),1-Math.pow(.001,dt));
  camera.lookAt(p.x,p.y+1.2,p.z+1.5);renderer.render(scene,camera);
}
addEventListener("keydown",e=>keys.add(e.key.toLowerCase()));
addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
function joyMove(e:PointerEvent){
  const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=r.width*.32,l=Math.min(Math.hypot(dx,dy),max),a=Math.atan2(dy,dx),x=Math.cos(a)*l,y=Math.sin(a)*l;
  stick.style.transform=`translate(${x}px,${y}px)`;px=x/max;pz=-y/max;
}
joy.addEventListener("pointerdown",e=>{pid=e.pointerId;joy.setPointerCapture(pid);joyMove(e)});
joy.addEventListener("pointermove",e=>{if(pid===e.pointerId)joyMove(e)});
const release=(e:PointerEvent)=>{if(pid!==e.pointerId)return;pid=null;px=pz=0;stick.style.transform="translate(0,0)"};
joy.addEventListener("pointerup",release);joy.addEventListener("pointercancel",release);
