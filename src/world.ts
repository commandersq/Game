import * as T from "three";
export type BuildingBounds={minX:number;maxX:number;minZ:number;maxZ:number};
export function makeCity(s:T.Scene):BuildingBounds[]{
 const bounds:BuildingBounds[]=[];
 s.background=new T.Color(0x9aa9a5);s.fog=new T.Fog(0x9aa9a5,90,260);
 s.add(new T.HemisphereLight(0xe4eee8,0x354039,2));
 const sun=new T.DirectionalLight(0xffdfb5,3);sun.position.set(-45,80,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);s.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(420,420),new T.MeshStandardMaterial({color:0x68746d,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;s.add(ground);
 const asphalt=new T.MeshStandardMaterial({color:0x252c2b}),line=new T.MeshStandardMaterial({color:0xb8a887});
 for(let i=-3;i<=3;i++){let a=new T.Mesh(new T.PlaneGeometry(420,12),asphalt);a.rotation.x=-Math.PI/2;a.position.set(0,.03,i*48);s.add(a);let b=new T.Mesh(new T.PlaneGeometry(12,420),asphalt);b.rotation.x=-Math.PI/2;b.position.set(i*48,.03,0);s.add(b);
 for(let d=-190;d<200;d+=14){let q=new T.Mesh(new T.BoxGeometry(.14,.03,4),line);q.position.set(d,.06,i*48);s.add(q)}}
 const colors=[0x9a9a8b,0x777f7b,0xb0a897,0x687b7b,0x8c9188,0xaaa18f];
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(Math.abs(x)<1&&Math.abs(z)<1)continue;for(let k=0;k<2;k++){
 const w=12+(Math.abs(x*7+z*3+k)%5)*1.5,dep=13+(Math.abs(z*5+x+k)%4)*1.5,h=18+(Math.abs(x*13+z*9+k*7)%7)*5;
 const bx=x*48+(k?13:-13),bz=z*48+(k?-13:13),m=new T.Mesh(new T.BoxGeometry(w,h,dep),new T.MeshStandardMaterial({color:colors[Math.abs(x*3+z*5+k)%6],roughness:.82}));
 m.position.set(bx,h/2,bz);bounds.push({minX:bx-w/2,maxX:bx+w/2,minZ:bz-dep/2,maxZ:bz+dep/2});m.castShadow=true;m.receiveShadow=true;s.add(m);
 const roof=new T.Mesh(new T.BoxGeometry(w*.82,.7,dep*.82),new T.MeshStandardMaterial({color:0x424a46}));roof.position.set(bx,h+.3,bz);s.add(roof);
 const wm=new T.MeshStandardMaterial({color:0x344c50,emissive:0x172b2c});
 for(let y=3;y<h-2;y+=3.4)for(let wx=-w/2+1.5;wx<w/2-1;wx+=3.2){const win=new T.Mesh(new T.BoxGeometry(1.25,1.4,.08),wm);win.position.set(bx+wx,y,bz+dep/2+.05);s.add(win)}
 }}
 return bounds;
}
export function makePlayer(s:T.Scene){const g=new T.Group();const mat=new T.MeshStandardMaterial({color:0x303b3c});const body=new T.Mesh(new T.CapsuleGeometry(.48,.9,4,8),mat);body.position.y=1.05;body.castShadow=true;g.add(body);const head=new T.Mesh(new T.SphereGeometry(.34,16,12),new T.MeshStandardMaterial({color:0xc49b78}));head.position.y=1.95;g.add(head);g.position.set(0,0,0);s.add(g);return {g,body};}