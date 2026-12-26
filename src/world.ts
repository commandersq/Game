import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type BuildingBounds={minX:number;maxX:number;minZ:number;maxZ:number;maxY?:number};
export type PlayerRig={g:T.Group;mixer:T.AnimationMixer;actions:Record<string,T.AnimationAction>;current:string;faceOffset:number;procedural?:boolean};
const rand=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function noiseTexture(base:string,grain:string,size=256,repeat=1){
 const c=document.createElement("canvas");c.width=c.height=size;const x=c.getContext("2d")!;x.fillStyle=base;x.fillRect(0,0,size,size);
 for(let i=0;i<Math.floor(size*size*.1);i++){x.globalAlpha=.07+rand(i+4)*.16;x.fillStyle=grain;const r=rand(i+9)*2;x.fillRect(rand(i+1)*size,rand(i+2)*size,r,r)}
 x.globalAlpha=1;const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
function facade(kind:number){
 const c=document.createElement("canvas");c.width=256;c.height=512;const x=c.getContext("2d")!,palettes=[["#aaa99f","#35494a"],["#8b9691","#20383d"],["#c0b49f","#283b3c"],["#777f7e","#1d3034"]],[base,glass]=palettes[kind%4];x.fillStyle=base;x.fillRect(0,0,256,512);
 for(let y=18;y<500;y+=kind===2?72:62){x.fillStyle="#555c58";x.fillRect(0,y,256,4);for(let xx=15;xx<250;xx+=kind===3?54:62){x.fillStyle=glass;x.fillRect(xx,y+10,43,38);const g=x.createLinearGradient(xx,y+10,xx+43,y+48);g.addColorStop(0,"#81999a");g.addColorStop(.5,glass);g.addColorStop(1,"#111f23");x.fillStyle=g;x.fillRect(xx+3,y+13,37,32);x.fillStyle="#c6c0b1";x.fillRect(xx+20,y+10,2,38)}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}
function addHouse(s:T.Scene,x:number,z:number,i:number,bounds:BuildingBounds[],maps:T.CanvasTexture[]){
 const type=Math.abs(i)%4,w=type===1?11:9+rand(i)*2.5,d=type===1?11:8+rand(i+2)*2.5,h=type===1?21+rand(i+5)*13:8+rand(i+7)*8;
 const root=new T.Group();root.position.set(x,0,z);root.rotation.y=Math.floor(rand(i+31)*4)*Math.PI/2;
 const wall=new T.MeshStandardMaterial({map:maps[type],roughness:.9}),concrete=new T.MeshStandardMaterial({color:type===2?0x81796c:0x747b76,roughness:1}),dark=new T.MeshStandardMaterial({color:0x343b3a,roughness:.9});
 const body=new T.Mesh(new T.BoxGeometry(w,h,d),wall);body.position.y=h/2;root.add(body);
 const base=new T.Mesh(new T.BoxGeometry(w+.35,.8,d+.35),concrete);base.position.y=.4;root.add(base);
 const roof=new T.Mesh(new T.BoxGeometry(w+.4,.35,d+.4),dark);roof.position.y=h+.18;root.add(roof);
 if(type===0||type===2){const balcony=new T.Mesh(new T.BoxGeometry(w*.55,.14,.55),concrete);balcony.position.set(0,h*.48,d/2+.22);root.add(balcony)}
 if(type===2){const canopy=new T.Mesh(new T.BoxGeometry(w*.72,.18,.9),dark);canopy.position.set(0,3,d/2+.4);root.add(canopy)}
 s.add(root);bounds.push({minX:x-w/2-.55,maxX:x+w/2+.55,minZ:z-d/2-.55,maxZ:z+d/2+.55,maxY:h+1});
}
let treeTexture:T.CanvasTexture|undefined;
function getTreeTexture(){
 if(treeTexture)return treeTexture;
 const c=document.createElement("canvas");c.width=512;c.height=640;const x=c.getContext("2d")!;
 x.fillStyle="#594431";x.beginPath();x.moveTo(244,620);x.lineTo(267,620);x.lineTo(267,290);x.lineTo(244,290);x.fill();
 for(const [a,b,r] of [[255,135,105],[165,205,90],[340,210,92],[250,265,118],[115,285,58],[390,300,65],[195,80,65],[330,85,62]] as number[][]){
  const g=x.createRadialGradient(a-r*.3,b-r*.35,r*.12,a,b,r);g.addColorStop(0,"#8da66c");g.addColorStop(.48,"#557b4b");g.addColorStop(1,"#294a32");x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill();
 }
 for(let i=0;i<95;i++){const a=75+rand(i+9)*350,b=55+rand(i+21)*330;x.fillStyle=rand(i+31)>.5?"#a0b77a":"#345b39";x.globalAlpha=.35;x.beginPath();x.arc(a,b,2+rand(i+44)*5,0,Math.PI*2);x.fill()}x.globalAlpha=1;
 treeTexture=new T.CanvasTexture(c);treeTexture.colorSpace=T.SRGBColorSpace;return treeTexture;
}
function addTree(s:T.Scene,x:number,z:number){
 const sprite=new T.Sprite(new T.SpriteMaterial({map:getTreeTexture(),transparent:true,alphaTest:.08,depthWrite:false}));sprite.position.set(x,4.4,z);sprite.scale.set(6.5,9,1);s.add(sprite);
}
function addPole(s:T.Scene,x:number,z:number){
 const m=new T.MeshStandardMaterial({color:0x454c49,roughness:.8}),pole=new T.Mesh(new T.CylinderGeometry(.055,.085,6.2,6),m);pole.position.set(x,3.1,z);s.add(pole);
 const cross=new T.Mesh(new T.BoxGeometry(1.2,.09,.09),m);cross.position.set(x,5.75,z);s.add(cross);
}
let sun:T.DirectionalLight,hemi:T.HemisphereLight,ambient:T.AmbientLight,sky:T.Color,fog:T.Fog;
const DAY_SKY=new T.Color(0x91aaaf),NIGHT_SKY=new T.Color(0x263746),DUSK_SKY=new T.Color(0xc17c59),TIME_COLOR=new T.Color();
export async function makeCity(s:T.Scene,onProgress:(v:number)=>void):Promise<BuildingBounds[]>{
 const bounds:BuildingBounds[]=[];sky=new T.Color(0x91aaaf);s.background=sky;fog=new T.Fog(sky,170,350);s.fog=fog;
 hemi=new T.HemisphereLight(0xe4eceb,0x41443c,1.35);s.add(hemi);ambient=new T.AmbientLight(0xb9c9d8,.45);s.add(ambient);
 sun=new T.DirectionalLight(0xffe0b8,2.1);sun.position.set(-50,90,35);s.add(sun);
 const groundMat=new T.MeshStandardMaterial({map:noiseTexture("#626b62","#a2a094",256,18),roughness:1}),ground=new T.Mesh(new T.PlaneGeometry(460,460),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.035;s.add(ground);
 const asphaltMat=new T.MeshStandardMaterial({map:noiseTexture("#252b2b","#69706b",256,9),roughness:1}),roadGeo=new T.PlaneGeometry(460,15);
 for(let i=-3;i<=3;i++){const a=new T.Mesh(roadGeo,asphaltMat);a.rotation.x=-Math.PI/2;a.position.set(0,.015,i*48);s.add(a);const b=new T.Mesh(roadGeo,asphaltMat);b.rotation.set(-Math.PI/2,0,Math.PI/2);b.position.set(i*48,.016,0);s.add(b)}
 const dashGeo=new T.PlaneGeometry(3.2,.13),dashMat=new T.MeshBasicMaterial({color:0xc9c3aa});
 for(let axis=0;axis<2;axis++){const inst=new T.InstancedMesh(dashGeo,dashMat,259),dummy=new T.Object3D();let n=0;for(let road=-3;road<=3;road++)for(let d=-216;d<=216;d+=12){dummy.position.set(axis===0?d:road*48,.04,axis===0?road*48:d);dummy.rotation.set(-Math.PI/2,0,axis===0?0:Math.PI/2);dummy.updateMatrix();inst.setMatrixAt(n++,dummy.matrix)}inst.count=n;s.add(inst)}
 const sidewalkMat=new T.MeshStandardMaterial({color:0x777a72,roughness:1});
 for(let i=-3;i<=3;i++)for(const side of [-1,1]){const a=new T.Mesh(new T.PlaneGeometry(460,2),sidewalkMat);a.rotation.x=-Math.PI/2;a.position.set(0,.025,i*48+side*8.7);s.add(a);const b=new T.Mesh(new T.PlaneGeometry(2,460),sidewalkMat);b.rotation.x=-Math.PI/2;b.position.set(i*48+side*8.7,.026,0);s.add(b)}
 const maps=[0,1,2,3].map(facade);let placed=0;
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)<1&&Math.abs(z)<1)continue;for(let k=0;k<2;k++){addHouse(s,x*48+(k?14:-14),z*48+(k?-14:14),x*19+z*7+k,bounds,maps);onProgress(++placed/84*100)}}
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=i*48+22,z=j*48+22;if(Math.hypot(x,z)>45&&Math.abs(i+j)%2===0)addTree(s,x,z)}
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if((i+j)%2===0)addPole(s,i*48+9,j*48+10);
 const plaza=new T.Mesh(new T.CircleGeometry(17,32),new T.MeshStandardMaterial({color:0x858d83,roughness:1}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.035;s.add(plaza);
 const fountain=new T.Mesh(new T.CylinderGeometry(3.2,3.6,.65,20),new T.MeshStandardMaterial({color:0x777e7a,roughness:.8}));fountain.position.y=.36;s.add(fountain);
 // Opaque perimeter: the player and camera cannot leave the playable city.
 const wallMat=new T.MeshStandardMaterial({color:0x343d3d,roughness:1}),wallGeo=new T.BoxGeometry(448,22,3);
 for(const side of [-1,1]){const a=new T.Mesh(wallGeo,wallMat);a.position.set(0,11,side*222);s.add(a);bounds.push({minX:-224,maxX:224,minZ:side*222-1.6,maxZ:side*222+1.6,maxY:22});const b=new T.Mesh(new T.BoxGeometry(3,22,448),wallMat);b.position.set(side*222,11,0);s.add(b);bounds.push({minX:side*222-1.6,maxX:side*222+1.6,minZ:-224,maxZ:224,maxY:22})}
 return bounds;
}
export function updateWorldTime(elapsedSeconds:number):string{
 const minutes=(8*60+(elapsedSeconds/1800)*1440)%1440,h=minutes/60;
 const phase=(h-6)/12*Math.PI,elevation=Math.sin(phase);
 const daylight=T.MathUtils.smoothstep(elevation,-.12,.28),twilight=Math.max(0,1-Math.abs(elevation)/.32);
 const c=TIME_COLOR.copy(NIGHT_SKY).lerp(DAY_SKY,daylight).lerp(DUSK_SKY,twilight*.48);
 // Keep a strong ambient fill at night: night changes the sky and mood, not visibility.
 if(sun){sun.position.set(Math.cos(phase)*90,Math.max(4,elevation*105),35);sun.intensity=.72+daylight*1.65+twilight*.12;sun.color.set(daylight>.25?0xffe4c2:0xffc18c)}
 if(hemi)hemi.intensity=.95+daylight*.5;
 if(ambient)ambient.intensity=.72+daylight*.22;
 if(sky)sky.copy(c);if(fog){fog.color.copy(c);fog.near=170;fog.far=350}
 const hh=Math.floor(minutes/60),mm=Math.floor(minutes%60);
 const period=hh>=5&&hh<7?"بامداد":hh>=7&&hh<11?"صبح":hh>=11&&hh<15?"ظهر":hh>=15&&hh<17?"عصر":hh>=17&&hh<19?"غروب":"شب";
 return `${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")} ${period}`;
}
function makeFallback(s:T.Scene):PlayerRig{
 const g=new T.Group();g.name="DK_Player_Fallback";
 const mat=(color:number)=>new T.MeshStandardMaterial({color,roughness:.72}),skin=mat(0xc58e70),shirt=mat(0x263c38),pants=mat(0x303943),shoe=mat(0x171d20),hair=mat(0x211e1a);
 const mesh=(p:T.Object3D,geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.add; p.add(o);return o};
 const torso=mesh(g,new T.CapsuleGeometry(.34,.62,5,12),shirt,0,1.42,0);torso.scale.set(1.08,1.05,.72);
 const head=new T.Group();head.position.set(0,2.15,0);g.add(head);mesh(head,new T.SphereGeometry(.235,20,16),skin,0,0,0);
 mesh(head,new T.SphereGeometry(.24,16,12,0,Math.PI*2,0,Math.PI*.48),hair,0,.065,-.025);
 const eyes=new T.MeshStandardMaterial({color:0x171b1b});mesh(head,new T.SphereGeometry(.025,8,8),eyes,-.085,-.035,.222);mesh(head,new T.SphereGeometry(.025,8,8),eyes,.085,-.035,.222);
 const arms:T.Group[]=[],legs:T.Group[]=[];
 for(const side of [-1,1]){const arm=new T.Group();arm.position.set(side*.39,1.73,0);g.add(arm);mesh(arm,new T.CapsuleGeometry(.105,.47,5,10),shirt,0,-.29,0);mesh(arm,new T.SphereGeometry(.09,12,8),skin,0,-.57,.015);arms.push(arm);
 const leg=new T.Group();leg.position.set(side*.18,1.04,0);g.add(leg);mesh(leg,new T.CapsuleGeometry(.135,.62,5,10),pants,0,-.39,0);mesh(leg,new T.BoxGeometry(.25,.14,.4),shoe,0,-.76,.08);legs.push(leg)}
 const mixer=new T.AnimationMixer(g),empty=(n:string)=>new T.AnimationClip(n,1,[]);
 const actions:Record<string,T.AnimationAction>={idle:mixer.clipAction(empty("idle")),walk:mixer.clipAction(empty("walk")),run:mixer.clipAction(empty("run"))};actions.idle.play();s.add(g);
 (g as any).userData.animate=(time:number,state:string)=>{const a=state==="run"?1:state==="walk"?.62:.025,phase=time*(state==="run"?11:state==="walk"?7:1.4);legs[0].rotation.x=Math.sin(phase)*a;legs[1].rotation.x=-Math.sin(phase)*a;arms[0].rotation.x=-Math.sin(phase)*a*.72;arms[1].rotation.x=Math.sin(phase)*a*.72;g.position.y=state==="idle"?Math.sin(time*1.4)*.015:Math.abs(Math.sin(phase*2))*(state==="run"?.045:.018)};
 return {g,mixer,actions,current:"idle",faceOffset:0,procedural:true};
}
export async function makePlayer(s:T.Scene):Promise<PlayerRig>{
 const loader=new GLTFLoader();
 try{
  const gltf=await Promise.race([loader.loadAsync("https://threejs.org/examples/models/gltf/Soldier.glb"),new Promise<never>((_,reject)=>setTimeout(()=>reject(new Error("model timeout")),9000))]);
  const g=new T.Group();g.name="DK_Player_Character";const model=gltf.scene;model.scale.setScalar(1.75);model.position.y=0;
  model.traverse(o=>{if((o as T.Mesh).isMesh){const mesh=o as T.Mesh;mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=true;const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];for(const m of mats){if(m instanceof T.MeshStandardMaterial){m.roughness=Math.max(.55,m.roughness);m.metalness=0}}}});
  g.add(model);const mixer=new T.AnimationMixer(model),actions:Record<string,T.AnimationAction>={};
  const clips=gltf.animations;const idle=clips.find(c=>/idle/i.test(c.name))||clips[0],walk=clips.find(c=>/walk/i.test(c.name))||clips[1]||idle,run=clips.find(c=>/run/i.test(c.name))||clips[2]||walk;
  if(idle)actions.idle=mixer.clipAction(idle);if(walk)actions.walk=mixer.clipAction(walk);if(run)actions.run=mixer.clipAction(run);
  actions.idle?.play();s.add(g);return {g,mixer,actions,current:"idle",faceOffset:Math.PI};
 }catch(e){console.warn("Character model fallback:",e);return makeFallback(s)}
}
export function animatePlayer(player:PlayerRig,time:number,state:string){if(player.procedural)(player.g as any).userData.animate?.(time,state)}
