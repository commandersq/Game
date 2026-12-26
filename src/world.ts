import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type BuildingBounds={minX:number;maxX:number;minZ:number;maxZ:number};
export type PlayerRig={g:T.Group;mixer:T.AnimationMixer;actions:Record<string,T.AnimationAction>;current:string};
const loader=new GLTFLoader();
const HOUSE_MODELS=["family-house","modern-house","log-cabin","stone-cottage","bungalow","townhouses","a-frame-cabin","beach-house","mediterranean-villa","tiny-house","container-home","victorian-house"].map(n=>`https://models.vinish.dev/houses/${n}.glb`);
const rand=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function makeTexture(base:string,detail:string):T.CanvasTexture{
 const c=document.createElement("canvas");c.width=512;c.height=512;const x=c.getContext("2d")!;x.fillStyle=base;x.fillRect(0,0,512,512);
 for(let i=0;i<12000;i++){x.fillStyle=detail;x.globalAlpha=.12;x.fillRect(rand(i)*512,rand(i+900)*512,1+rand(i+3)*3,1+rand(i+4)*2)}
 x.globalAlpha=1;const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,16);t.colorSpace=T.SRGBColorSpace;return t;
}
function addTree(s:T.Scene,x:number,z:number){
 const trunk=new T.Mesh(new T.CylinderGeometry(.18,.28,2.4,7),new T.MeshStandardMaterial({color:0x594332}));trunk.position.set(x,1.2,z);trunk.castShadow=true;s.add(trunk);
 const colors=[0x385c43,0x456b4a,0x58754c],crown=new T.Mesh(new T.IcosahedronGeometry(1.7,1),new T.MeshStandardMaterial({color:colors[Math.floor(rand(x+z)*3)],roughness:1}));crown.position.set(x,3.2,z);crown.scale.set(1,1.25,1);crown.castShadow=true;s.add(crown);
}
function addLamp(s:T.Scene,x:number,z:number){
 const metal=new T.MeshStandardMaterial({color:0x303a39,metalness:.65,roughness:.35}),pole=new T.Mesh(new T.CylinderGeometry(.07,.1,5.4,8),metal);pole.position.set(x,2.7,z);s.add(pole);
 const arm=new T.Mesh(new T.BoxGeometry(1.1,.08,.08),metal);arm.position.set(x+.45,5.25,z);s.add(arm);
 const bulb=new T.Mesh(new T.BoxGeometry(.48,.16,.28),new T.MeshStandardMaterial({color:0xf4d9a1,emissive:0xffc56c,emissiveIntensity:1.5}));bulb.position.set(x+.85,5.18,z);s.add(bulb);
}
function fallbackHouse(x:number,z:number,i:number,bounds:BuildingBounds[],wallMap:T.CanvasTexture):T.Group{
 const palettes=[0xb7aa96,0x8e9b91,0xb7b8ad,0x9a8b7b,0x747f7c,0xc0b5a2],w=11+rand(i)*5,d=10+rand(i+3)*5,h=7+rand(i+7)*10;
 const root=new T.Group();root.position.set(x,0,z);
 const wall=new T.MeshStandardMaterial({color:palettes[Math.abs(i)%palettes.length],map:wallMap,roughness:.92}),roof=new T.MeshStandardMaterial({color:0x343b39,roughness:.85}),glass=new T.MeshStandardMaterial({color:0x263e43,metalness:.35,roughness:.22,emissive:0x152729});
 const body=new T.Mesh(new T.BoxGeometry(w,h,d),wall);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;root.add(body);
 const cap=new T.Mesh(new T.BoxGeometry(w+.5,.45,d+.5),roof);cap.position.y=h+.22;root.add(cap);
 for(let yy=2;yy<h-1;yy+=2.6)for(let xx=-w/2+1.4;xx<w/2-1;xx+=2.5){const win=new T.Mesh(new T.BoxGeometry(1.1,1.3,.09),glass);win.position.set(xx,yy,d/2+.06);root.add(win)}
 bounds.push({minX:x-w/2-.5,maxX:x+w/2+.5,minZ:z-d/2-.5,maxZ:z+d/2+.5});return root;
}
function withTimeout<T>(promise:Promise<T>,ms:number):Promise<T>{return Promise.race([promise,new Promise<T>((_,reject)=>setTimeout(()=>reject(new Error("Asset loading timed out")),ms))])}
export async function makeCity(s:T.Scene,onProgress:(v:number)=>void):Promise<BuildingBounds[]>{
 const bounds:BuildingBounds[]=[];s.background=new T.Color(0x9ca9a7);s.fog=new T.Fog(0x9ca9a7,125,360);
 s.add(new T.HemisphereLight(0xe5eee9,0x354039,1.8));
 const sun=new T.DirectionalLight(0xffdfbd,3.1);sun.position.set(-55,95,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;s.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(460,460),new T.MeshStandardMaterial({map:makeTexture("#59625d","#424b46"),roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;s.add(ground);
 const asphalt=new T.MeshStandardMaterial({map:makeTexture("#242a2a","#101515"),roughness:.96}),mark=new T.MeshStandardMaterial({color:0xd9d0b6});
 for(let i=-3;i<=3;i++){const h=new T.Mesh(new T.PlaneGeometry(460,15),asphalt);h.rotation.x=-Math.PI/2;h.position.set(0,.035,i*48);h.receiveShadow=true;s.add(h);const v=new T.Mesh(new T.PlaneGeometry(15,460),asphalt);v.rotation.x=-Math.PI/2;v.position.set(i*48,.036,0);v.receiveShadow=true;s.add(v);
  for(let d=-215;d<220;d+=12){const a=new T.Mesh(new T.PlaneGeometry(4,.16),mark);a.rotation.x=-Math.PI/2;a.position.set(d,.065,i*48);s.add(a);const b=new T.Mesh(new T.PlaneGeometry(.16,4),mark);b.rotation.x=-Math.PI/2;b.position.set(i*48,.066,d);s.add(b)}}
 const wallMap=makeTexture("#a49b8b","#625f56");
 const slots:{placeholder:T.Group;x:number;z:number;index:number;rotation:number;boundsIndex:number}[]=[];
 let placed=0;
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)<1&&Math.abs(z)<1)continue;
  for(let k=0;k<2;k++){
   const bx=x*48+(k?14:-14),bz=z*48+(k?-14:14),index=Math.floor(rand((x+4)*19+(z+4)*7+k)*HOUSE_MODELS.length),rotation=Math.floor(rand(x*13+z*5+k)*4)*Math.PI/2,boundsIndex=bounds.length;
   const placeholder=fallbackHouse(bx,bz,x*10+z*3+k,bounds,wallMap);placeholder.rotation.y=rotation;placeholder.traverse(o=>{if((o as T.Mesh).isMesh){const m=o as T.Mesh;m.castShadow=true;m.receiveShadow=true}});s.add(placeholder);
   slots.push({placeholder,x:bx,z:bz,index,rotation,boundsIndex});placed++;onProgress(Math.round(placed/96*100));
  }
 }
 // Download optional house GLBs in the background. The playable city never waits for external hosts.
 void (async()=>{
  const models=await Promise.all(HOUSE_MODELS.map(url=>withTimeout(loader.loadAsync(url),9000).catch(()=>null)));
  for(const slot of slots){const source=models[slot.index];if(!source)continue;
   try{
    const house=source.scene.clone(true),size=new T.Box3().setFromObject(house).getSize(new T.Vector3()),scale=(14.5+rand(slot.index+slot.x*3+slot.z*9)*2.8)/Math.max(size.x,size.z,1);
    house.scale.setScalar(scale);house.rotation.y=slot.rotation;house.position.set(slot.x,0,slot.z);house.traverse(o=>{if((o as T.Mesh).isMesh){const m=o as T.Mesh;m.castShadow=true;m.receiveShadow=true}});
    const box=new T.Box3().setFromObject(house);bounds[slot.boundsIndex]={minX:box.min.x,maxX:box.max.x,minZ:box.min.z,maxZ:box.max.z};
    s.add(house);s.remove(slot.placeholder);
   }catch(error){console.warn("House model skipped",error)}
  }
 })().catch(error=>console.warn("Optional house models unavailable",error));
 // Trees stay on plot corners, away from road lanes and the central spawn.
 for(let ix=-3;ix<=3;ix++)for(let iz=-3;iz<=3;iz++){
  const tx=ix*48+22,tz=iz*48+22;
  if(Math.hypot(tx,tz)<42)continue;
  addTree(s,tx,tz);
  addLamp(s,tx-7,tz);
 }
 const plaza=new T.Mesh(new T.CircleGeometry(17,48),new T.MeshStandardMaterial({color:0x858d83,roughness:.9}));plaza.rotation.x=-Math.PI/2;plaza.position.y=.045;s.add(plaza);
 const fountain=new T.Mesh(new T.CylinderGeometry(3.2,3.8,.7,32),new T.MeshStandardMaterial({color:0x777e7a,metalness:.25,roughness:.35}));fountain.position.y=.4;s.add(fountain);
 const water=new T.Mesh(new T.CylinderGeometry(2.8,2.8,.12,32),new T.MeshStandardMaterial({color:0x6a9c9b,metalness:.45,roughness:.18}));water.position.y=.82;s.add(water);return bounds;
}
function makeAnimatedFallback(s:T.Scene):PlayerRig{
 const g=new T.Group();
 const skin=new T.MeshStandardMaterial({color:0xb98261,roughness:.78});
 const shirt=new T.MeshStandardMaterial({color:0x263b37,roughness:.82});
 const pants=new T.MeshStandardMaterial({color:0x303640,roughness:.88});
 const shoes=new T.MeshStandardMaterial({color:0x171b1d,roughness:.9});
 const dark=new T.MeshStandardMaterial({color:0x202426,roughness:.8});
 const part=(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number)=>{const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh};
 // Torso, neck and head with a less toy-like silhouette.
 part(g,new T.CapsuleGeometry(.34,.72,8,16),shirt,0,1.43,0);
 part(g,new T.CylinderGeometry(.13,.16,.18,12),skin,0,1.94,0);
 part(g,new T.SphereGeometry(.245,20,16),skin,0,2.19,0);
 part(g,new T.SphereGeometry(.25,16,10,0,Math.PI*2,0,Math.PI*.48),dark,0,2.28,-.015);
 part(g,new T.BoxGeometry(.13,.1,.08),dark,0,2.1,.22);
 // Shoulder width and arms on pivots.
 const armL=new T.Group();armL.name="ArmL";armL.position.set(-.39,1.76,0);g.add(armL);
 part(armL,new T.CapsuleGeometry(.105,.47,6,10),shirt,0,-.29,0);
 part(armL,new T.SphereGeometry(.105,12,10),skin,0,-.59,.01);
 const armR=new T.Group();armR.name="ArmR";armR.position.set(.39,1.76,0);g.add(armR);
 part(armR,new T.CapsuleGeometry(.105,.47,6,10),shirt,0,-.29,0);
 part(armR,new T.SphereGeometry(.105,12,10),skin,0,-.59,.01);
 // Separate leg pivots make the fallback genuinely animated.
 const legL=new T.Group();legL.name="LegL";legL.position.set(-.19,1.02,0);g.add(legL);
 part(legL,new T.CapsuleGeometry(.135,.62,6,10),pants,0,-.42,0);
 part(legL,new T.BoxGeometry(.25,.14,.42),shoes,0,-.82,.09);
 const legR=new T.Group();legR.name="LegR";legR.position.set(.19,1.02,0);g.add(legR);
 part(legR,new T.CapsuleGeometry(.135,.62,6,10),pants,0,-.42,0);
 part(legR,new T.BoxGeometry(.25,.14,.42),shoes,0,-.82,.09);
 const mixer=new T.AnimationMixer(g);
 const makeClip=(name:string,period:number,amp:number,armAmp:number)=>{
  const times=[0,period*.25,period*.5,period*.75,period];
  const swing=[0,amp,0,-amp,0],arm=[0,-armAmp,0,armAmp,0];
  const tracks:T.KeyframeTrack[]=[
   new T.NumberKeyframeTrack("LegL.rotation[x]",times,swing),
   new T.NumberKeyframeTrack("LegR.rotation[x]",times,swing.map(v=>-v)),
   new T.NumberKeyframeTrack("ArmL.rotation[x]",times,arm),
   new T.NumberKeyframeTrack("ArmR.rotation[x]",times,arm.map(v=>-v))
  ];
  return new T.AnimationClip(name,period,tracks);
 };
 const clips=[makeClip("Idle",2.4,.025,.025),makeClip("Walk",.9,.62,.48),makeClip("Run",.55,.95,.8)];
 const actions:Record<string,T.AnimationAction>={};
 for(const clip of clips)actions[clip.name.toLowerCase()]=mixer.clipAction(clip);
 actions.idle.play();s.add(g);
 return {g,mixer,actions,current:"idle"};
}
export async function makePlayer(s:T.Scene):Promise<PlayerRig>{
 try{
  // Official Three.js sample includes a skinned character and Idle / Walk / Run clips.
  const gltf=await withTimeout(loader.loadAsync("https://threejs.org/examples/models/gltf/Soldier.glb"),10000);
  const g=gltf.scene;g.position.set(0,0,0);g.scale.setScalar(1.65);
  g.traverse(o=>{if((o as T.Mesh).isMesh){const m=o as T.Mesh;m.castShadow=true;m.receiveShadow=true}});
  s.add(g);
  const mixer=new T.AnimationMixer(g),actions:Record<string,T.AnimationAction>={};
  for(const clip of gltf.animations){
   const n=clip.name.toLowerCase();
   if(n.includes("idle"))actions.idle=mixer.clipAction(clip);
   else if(n.includes("walk"))actions.walk=mixer.clipAction(clip);
   else if(n.includes("run"))actions.run=mixer.clipAction(clip);
  }
  if(!actions.idle&&gltf.animations[0])actions.idle=mixer.clipAction(gltf.animations[0]);
  actions.idle?.play();
  return {g,mixer,actions,current:"idle"};
 }catch(error){
  console.warn("Rigged character unavailable; using animated fallback",error);
  return makeAnimatedFallback(s);
 }
}
