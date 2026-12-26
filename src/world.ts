import * as T from "three";

export type BuildingBounds={minX:number;maxX:number;minZ:number;maxZ:number};
export type PlayerRig={g:T.Group;mixer:T.AnimationMixer;actions:Record<string,T.AnimationAction>;current:string};
const rand=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function noiseTexture(base:string,grain:string,size=256,repeat=1){
 const c=document.createElement("canvas");c.width=c.height=size;const x=c.getContext("2d")!;
 x.fillStyle=base;x.fillRect(0,0,size,size);
 for(let i=0;i<Math.floor(size*size*.12);i++){x.globalAlpha=.08+rand(i+4)*.2;x.fillStyle=grain;const r=rand(i+9)*2.2;x.fillRect(rand(i+1)*size,rand(i+2)*size,r,r)}
 x.globalAlpha=1;
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function facade(kind:number){
 const c=document.createElement("canvas");c.width=256;c.height=512;const x=c.getContext("2d")!;
 const palettes=[["#aaa99f","#35494a"],["#8b9691","#20383d"],["#c0b49f","#283b3c"],["#777f7e","#1d3034"]];
 const [base,glass]=palettes[kind%4];x.fillStyle=base;x.fillRect(0,0,256,512);
 for(let y=18;y<500;y+=kind===2?72:62){x.fillStyle="#555c58";x.fillRect(0,y,256,4);for(let xx=15;xx<250;xx+=kind===3?54:62){x.fillStyle=glass;x.fillRect(xx,y+10,43,38);const g=x.createLinearGradient(xx,y+10,xx+43,y+48);g.addColorStop(0,"#81999a");g.addColorStop(.5,glass);g.addColorStop(1,"#111f23");x.fillStyle=g;x.fillRect(xx+3,y+13,37,32);x.fillStyle="#c6c0b1";x.fillRect(xx+20,y+10,2,38)}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function addHouse(s:T.Scene,x:number,z:number,i:number,bounds:BuildingBounds[],maps:T.CanvasTexture[]){
 const type=Math.abs(i)%4,w=type===1?12:10+rand(i)*3,d=type===1?12:9+rand(i+2)*3,h=type===1?23+rand(i+5)*15:8+rand(i+7)*9;
 const root=new T.Group();root.position.set(x,0,z);root.rotation.y=Math.floor(rand(i+31)*4)*Math.PI/2;
 const wall=new T.MeshStandardMaterial({map:maps[type],roughness:.88}),concrete=new T.MeshStandardMaterial({color:type===2?0x81796c:0x747b76,roughness:1}),dark=new T.MeshStandardMaterial({color:0x343b3a,roughness:.85});
 const body=new T.Mesh(new T.BoxGeometry(w,h,d),wall);body.position.y=h/2;root.add(body);
 const base=new T.Mesh(new T.BoxGeometry(w+.4,.9,d+.4),concrete);base.position.y=.45;root.add(base);
 const roof=new T.Mesh(new T.BoxGeometry(w+.5,.45,d+.5),dark);roof.position.y=h+.22;root.add(roof);
 if(type===0||type===2){const balcony=new T.Mesh(new T.BoxGeometry(w*.55,.16,.65),concrete);balcony.position.set(0,h*.48,d/2+.24);root.add(balcony)}
 if(type===2){const canopy=new T.Mesh(new T.BoxGeometry(w*.72,.2,1.1),dark);canopy.position.set(0,3,d/2+.45);root.add(canopy)}
 s.add(root);bounds.push({minX:x-w/2-.65,maxX:x+w/2+.65,minZ:z-d/2-.65,maxZ:z+d/2+.65});
}
function addTree(s:T.Scene,x:number,z:number){
 const trunk=new T.Mesh(new T.CylinderGeometry(.13,.2,2,6),new T.MeshStandardMaterial({color:0x594332}));trunk.position.set(x,1,z);s.add(trunk);
 const crown=new T.Mesh(new T.IcosahedronGeometry(1.35,1),new T.MeshStandardMaterial({color:0x42634a,roughness:1}));crown.position.set(x,2.7,z);crown.scale.y=1.25;s.add(crown);
}
function addPole(s:T.Scene,x:number,z:number){
 const m=new T.MeshStandardMaterial({color:0x454c49,roughness:.75});
 const pole=new T.Mesh(new T.CylinderGeometry(.055,.085,6.2,6),m);pole.position.set(x,3.1,z);s.add(pole);
 const cross=new T.Mesh(new T.BoxGeometry(1.2,.09,.09),m);cross.position.set(x,5.75,z);s.add(cross);
}
let sun:T.DirectionalLight,hemi:T.HemisphereLight,sky:T.Color,fog:T.Fog;
export async function makeCity(s:T.Scene,onProgress:(v:number)=>void):Promise<BuildingBounds[]>{
 const bounds:BuildingBounds[]=[];sky=new T.Color(0x9ca9a7);s.background=sky;fog=new T.Fog(sky,105,260);s.fog=fog;
 hemi=new T.HemisphereLight(0xe4eceb,0x41443c,1.35);s.add(hemi);
 sun=new T.DirectionalLight(0xffe0b8,2.1);sun.position.set(-50,90,35);s.add(sun);
 const groundMat=new T.MeshStandardMaterial({map:noiseTexture("#626b62","#a2a094",256,18),roughness:1});
 const ground=new T.Mesh(new T.PlaneGeometry(460,460),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.035;s.add(ground);
 const asphaltMat=new T.MeshStandardMaterial({map:noiseTexture("#252b2b","#69706b",256,9),roughness:1});
 const roadGeo=new T.PlaneGeometry(460,15);
 for(let i=-3;i<=3;i++){const a=new T.Mesh(roadGeo,asphaltMat);a.rotation.x=-Math.PI/2;a.position.set(0,.015,i*48);s.add(a);const b=new T.Mesh(roadGeo,asphaltMat);b.rotation.set(-Math.PI/2,0,Math.PI/2);b.position.set(i*48,.016,0);s.add(b)}
 const dashGeo=new T.PlaneGeometry(3.2,.13),dashMat=new T.MeshBasicMaterial({color:0xc9c3aa});
 for(let axis=0;axis<2;axis++){const count=7*37,inst=new T.InstancedMesh(dashGeo,dashMat,count),dummy=new T.Object3D();let n=0;for(let road=-3;road<=3;road++)for(let d=-216;d<=216;d+=12){dummy.position.set(axis===0?d:road*48,.04,axis===0?road*48:d);dummy.rotation.set(-Math.PI/2,0,axis===0?0:Math.PI/2);dummy.updateMatrix();inst.setMatrixAt(n++,dummy.matrix)}inst.count=n;s.add(inst)}
 const sidewalkMat=new T.MeshStandardMaterial({color:0x777a72,roughness:1});
 for(let i=-3;i<=3;i++)for(const side of [-1,1]){const a=new T.Mesh(new T.PlaneGeometry(460,2),sidewalkMat);a.rotation.x=-Math.PI/2;a.position.set(0,.025,i*48+side*8.7);s.add(a);const b=new T.Mesh(new T.PlaneGeometry(2,460),sidewalkMat);b.rotation.x=-Math.PI/2;b.position.set(i*48+side*8.7,.026,0);s.add(b)}
 const maps=[0,1,2,3].map(facade);let placed=0;
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)<1&&Math.abs(z)<1)continue;for(let k=0;k<2;k++){addHouse(s,x*48+(k?14:-14),z*48+(k?-14:14),x*19+z*7+k,bounds,maps);onProgress(++placed/84*100)}}
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*48+22,z=j*48+22;if(Math.hypot(x,z)>45&&Math.abs(i+j)%2===0)addTree(s,x,z)}
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){if((i+j)%2===0)addPole(s,i*48+9,j*48+10)}
 const plaza=new T.Mesh(new T.CircleGeometry(17,32),new T.MeshStandardMaterial({color:0x858d83,roughness:1}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.035;s.add(plaza);
 const fountain=new T.Mesh(new T.CylinderGeometry(3.2,3.6,.65,20),new T.MeshStandardMaterial({color:0x777e7a,roughness:.8}));fountain.position.y=.36;s.add(fountain);
 return bounds;
}
export function updateWorldTime(elapsedSeconds:number):string{
 const minutes=(8*60+(elapsedSeconds/1800)*1440)%1440,h=minutes/60;
 const phase=(h-6)/12*Math.PI;
 const elevation=Math.sin(phase);
 const daylight=T.MathUtils.smoothstep(elevation,-.12,.28);
 const twilight=1-Math.min(1,Math.abs(elevation)/.32);
 const daySky=new T.Color(0x91aaaF),nightSky=new T.Color(0x101a27),duskSky=new T.Color(0xc17c59);
 const c=nightSky.clone().lerp(daySky,daylight).lerp(duskSky,twilight*.48);
 if(sun){sun.position.set(Math.cos(phase)*90,Math.max(4,elevation*105),35);sun.intensity=.12+daylight*2.15+twilight*.18;sun.color.set(daylight>.25?0xffe4c2:0xff9b68)}
 if(hemi)hemi.intensity=.28+daylight*1.25;
 if(sky)sky.copy(c);if(fog)fog.color.copy(c);
 const hh=Math.floor(minutes/60),mm=Math.floor(minutes%60);
 return `${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")} ${hh>=6&&hh<18?"روز":"شب"}`;
}
function makePlayerModel(s:T.Scene):PlayerRig{
 const g=new T.Group();g.name="DK_Player";
 const mat=(color:number,roughness=.85)=>new T.MeshStandardMaterial({color,roughness});
 const skin=mat(0xc58e70),shirt=mat(0x263c38),pants=mat(0x303943),shoe=mat(0x171d20),hair=mat(0x211e1a),eye=mat(0x171b1b);
 const mesh=(p:T.Object3D,geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=false;p.add(o);return o};
 const torso=mesh(g,new T.CapsuleGeometry(.34,.62,4,8),shirt,0,1.42,0);torso.scale.set(1.08,1.05,.72);
 mesh(g,new T.CylinderGeometry(.12,.14,.18,8),skin,0,1.9,0);
 const head=new T.Group();head.position.set(0,2.15,0);g.add(head);
 mesh(head,new T.SphereGeometry(.235,12,10),skin,0,0,0);
 mesh(head,new T.SphereGeometry(.24,12,8,0,Math.PI*2,0,Math.PI*.48),hair,0,.065,-.025);
 mesh(head,new T.BoxGeometry(.11,.065,.035),hair,-.09,.025,.213);mesh(head,new T.BoxGeometry(.11,.065,.035),hair,.09,.025,.213);
 mesh(head,new T.BoxGeometry(.045,.045,.025),eye,-.085,-.035,.222);mesh(head,new T.BoxGeometry(.045,.045,.025),eye,.085,-.035,.222);
 mesh(head,new T.ConeGeometry(.045,.09,6),skin,0,-.08,.24);
 const arms:T.Group[]=[],legs:T.Group[]=[];
 for(const side of [-1,1]){const arm=new T.Group();arm.position.set(side*.39,1.73,0);g.add(arm);mesh(arm,new T.CapsuleGeometry(.105,.47,4,7),shirt,0,-.29,0);mesh(arm,new T.SphereGeometry(.09,8,6),skin,0,-.57,.015);arms.push(arm);
 const leg=new T.Group();leg.position.set(side*.18,1.04,0);g.add(leg);mesh(leg,new T.CapsuleGeometry(.135,.62,4,7),pants,0,-.39,0);mesh(leg,new T.BoxGeometry(.25,.14,.4),shoe,0,-.76,.08);legs.push(leg)}
 const mixer=new T.AnimationMixer(g);
 const clip=(name:string,period:number,amp:number)=>{const t=[0,period*.25,period*.5,period*.75,period],v=[0,amp,0,-amp,0];return new T.AnimationClip(name,period,[new T.NumberKeyframeTrack("children[4].rotation[x]",t,v)])};
 // Animate pivots directly with a compact procedural mixer update.
 const actions:Record<string,T.AnimationAction>={};const dummy=(name:string,duration:number)=>new T.AnimationClip(name,duration,[]);
 for(const name of ["idle","walk","run"])actions[name]=mixer.clipAction(dummy(name,name==="run"?.52:name==="walk"?.9:2.4));
 actions.idle.play();s.add(g);
 (g as any).userData.animate=(time:number,state:string)=>{const a=state==="run"?1:state==="walk"?.62:.025,phase=time*(state==="run"?11:state==="walk"?7:1.4);legs[0].rotation.x=Math.sin(phase)*a;legs[1].rotation.x=-Math.sin(phase)*a;arms[0].rotation.x=-Math.sin(phase)*a*.72;arms[1].rotation.x=Math.sin(phase)*a*.72;g.position.y=state==="idle"?Math.sin(time*1.4)*.015:Math.abs(Math.sin(phase*2))*(state==="run"?.045:.018)};
 return {g,mixer,actions,current:"idle"};
}
export async function makePlayer(s:T.Scene):Promise<PlayerRig>{return makePlayerModel(s)}
export function animatePlayer(player:PlayerRig,time:number,state:string){(player.g as any).userData.animate?.(time,state)}
