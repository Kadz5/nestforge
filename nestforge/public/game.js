import * as THREE from 'three';
const $=i=>document.getElementById(i),R=n=>Math.floor(Math.random()*n),PK=a=>a[R(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const HOUSES={
cottage:{n:'Starter Cottage',p:0,l:1,w:12,d:9,base:0,div:[{a:'z',at:1.8,g:[1.1]}]},
studio:{n:'Corner Studio',p:900,l:1,w:8,d:7,base:2600,div:[]},
terrace:{n:'Terrace House',p:2200,l:2,w:9,d:12,base:6200,up:1,div:[{a:'x',at:-1,g:[1]}]},
bungalow:{n:'Maple Bungalow',p:3800,l:3,w:16,d:11,base:9500,div:[{a:'z',at:-3,g:[0]},{a:'z',at:3,g:[1]}]},
family:{n:'Family Home',p:7500,l:4,w:18,d:12,base:19000,up:1,div:[{a:'z',at:2,g:[0]},{a:'x',at:-2,g:[-4,6]}]},
villa:{n:'Lakeside Villa',p:12000,l:5,w:20,d:14,base:32000,up:1,pool:1,div:[{a:'z',at:-3,g:[2]},{a:'z',at:4,g:[-2]}]},
mansion:{n:'Grand Manor',p:30000,l:7,w:26,d:18,base:80000,up:1,pool:1,div:[{a:'z',at:-5,g:[3]},{a:'z',at:6,g:[-3]}]}};
const YD=9,YW=5;
const PAL=['#c0392b','#2e86c1','#27ae60','#e5b73b','#8e44ad','#ecf0f1','#34495e','#d98e73'];
const WALLS=['#e8dcc8','#cfe3d4','#cdd9ea','#f0d5d5','#f3e6a8','#bfb5a7'];
const FLOORS=[['Oak','#a9784a'],['Walnut','#5b3d2a'],['Ash','#cfb28a'],['Slate tile','#8b949a']];
let AC;const beep=(f,d)=>{try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=.05;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const M=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const bx=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=o.receiveShadow=true;return o};
const CAT={
bed:{n:'Bed',p:400,l:1,w:2,d:2.2,f:c=>[bx(2,.35,2.2,0,.1,0,M('#6b4a2d')),bx(1.9,.3,2,0,.45,.05,M(c,.9)),bx(2,1.1,.12,0,.1,-1.04,M('#6b4a2d')),bx(.8,.15,.45,-.45,.75,-.65,M('#f5f5f5',.9)),bx(.8,.15,.45,.45,.75,-.65,M('#f5f5f5',.9))]},
sofa:{n:'Sofa',p:350,l:1,w:2.2,d:.95,f:c=>[bx(2.2,.45,.95,0,0,0,M(c,.95)),bx(2.2,.55,.25,0,.45,-.35,M(c,.95)),bx(.25,.3,.95,-.98,.45,0,M(c,.95)),bx(.25,.3,.95,.98,.45,0,M(c,.95))]},
table:{n:'Table',p:150,l:1,w:1.4,d:.9,f:c=>[bx(1.4,.08,.9,0,.7,0,M(c,.5)),...[[-.6,-.35],[.6,-.35],[-.6,.35],[.6,.35]].map(([x,z])=>bx(.08,.7,.08,x,0,z,M(c,.5)))]},
chair:{n:'Chair',p:60,l:1,w:.5,d:.5,f:c=>[bx(.5,.07,.5,0,.45,0,M(c,.6)),bx(.5,.5,.06,0,.5,-.22,M(c,.6)),...[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].map(([x,z])=>bx(.05,.45,.05,x,0,z,M('#4a3524')))]},
lamp:{n:'Floor lamp',p:80,l:1,w:.4,d:.4,f:c=>[bx(.3,.04,.3,0,0,0,M('#222',.4,.6)),bx(.04,1.4,.04,0,0,0,M('#222',.4,.6)),bx(.38,.3,.38,0,1.35,0,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5,roughness:.9}))]},
plant:{n:'Plant',p:40,l:1,w:.5,d:.5,f:c=>{const s=new THREE.Mesh(new THREE.IcosahedronGeometry(.35,1),M('#2f7d3a',.9));s.position.y=.95;s.castShadow=true;return[bx(.35,.45,.35,0,0,0,M(c,.8)),s]}},
rug:{n:'Rug',p:90,l:2,w:2.4,d:1.6,flat:1,f:c=>[bx(2.4,.03,1.6,0,0,0,M(c,1))]},
tv:{n:'TV + stand',p:300,l:2,w:1.3,d:.4,f:c=>[bx(1.3,.45,.4,0,0,0,M(c,.5)),bx(1.2,.7,.05,0,.5,0,M('#05070a',.2,.5))]},
shelf:{n:'Bookshelf',p:200,l:2,w:1.2,d:.4,f:c=>[bx(1.2,1.9,.4,0,0,0,M(c,.6)),...[0,1,2,3].map(i=>bx(1,.28,.3,0,.15+i*.45,.04,M(PAL[(i*3)%8],.8)))]},
fridge:{n:'Fridge',p:500,l:3,w:.8,d:.75,f:c=>[bx(.8,1.8,.75,0,0,0,M(c,.3,.4)),bx(.04,.5,.04,.3,.9,.4,M('#888',.3,.8))]},
wardrobe:{n:'Wardrobe',p:260,l:2,w:1.2,d:.6,f:c=>[bx(1.2,2,.6,0,0,0,M(c,.6)),bx(.03,1.7,.02,0,.15,.31,M('#222'))]},
desk:{n:'Desk',p:180,l:2,w:1.4,d:.7,f:c=>[bx(1.4,.06,.7,0,.72,0,M(c,.5)),bx(.06,.72,.6,-.65,0,0,M('#333')),bx(.06,.72,.6,.65,0,0,M('#333')),bx(.5,.35,.04,0,.8,-.2,M('#0a0f14',.2,.6))]},
counter:{n:'Kitchen counter',p:320,l:2,w:1.6,d:.65,f:c=>[bx(1.6,.9,.65,0,0,0,M(c,.6)),bx(1.64,.05,.69,0,.9,0,M('#2b2b2b',.3))]},
bath:{n:'Bathtub',p:450,l:3,w:1.7,d:.8,f:c=>[bx(1.7,.55,.8,0,0,0,M('#f4f4f4',.2)),bx(1.5,.05,.6,0,.55,0,M('#8fd3f4',.1))]},
toilet:{n:'Toilet',p:150,l:3,w:.45,d:.7,f:c=>[bx(.4,.4,.5,0,0,.05,M('#f4f4f4',.2)),bx(.4,.5,.18,0,.4,-.27,M('#f4f4f4',.2))]},
painting:{n:'Painting',p:70,l:2,w:.9,d:.12,f:c=>[bx(.9,.7,.05,0,1.3,0,M('#222')),bx(.8,.6,.06,0,1.35,0,M(c,.6))]},
tree:{n:'Tree',p:120,l:1,out:1,w:1.2,d:1.2,f:c=>{const t=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),M('#2f7d3a',.9));t.position.y=2.6;t.scale.set(1,1.1,1);t.castShadow=true;return[bx(.3,1.8,.3,0,0,0,M('#5b3d2a')),t]}},
bush:{n:'Hedge',p:50,l:1,out:1,w:1.4,d:.6,f:c=>[bx(1.4,.8,.6,0,0,0,M('#2c6e34',.95))]},
flowers:{n:'Flower bed',p:70,l:1,out:1,flat:1,w:1.6,d:.8,f:c=>[bx(1.6,.15,.8,0,0,0,M('#4a3220',1)),...[-.5,0,.5].map(x=>bx(.12,.3,.12,x,.15,0,M(c,.7)))]},
bench:{n:'Garden bench',p:110,l:2,out:1,w:1.5,d:.5,f:c=>[bx(1.5,.08,.5,0,.45,0,M(c,.6)),bx(1.5,.4,.06,0,.5,-.22,M(c,.6)),bx(.08,.45,.4,-.65,0,0,M('#333')),bx(.08,.45,.4,.65,0,0,M('#333'))]},
bbq:{n:'BBQ grill',p:200,l:2,out:1,w:.8,d:.6,f:c=>[bx(.8,.5,.6,0,.5,0,M('#1a1a1a',.4,.5)),bx(.06,.5,.06,-.3,0,0,M('#444')),bx(.06,.5,.06,.3,0,0,M('#444'))]},
pool:{n:'Swimming pool',p:1500,l:4,out:1,flat:1,w:4,d:2.6,f:c=>[bx(4.2,.06,2.8,0,0,0,M('#e8e8e8',.6)),bx(3.8,.08,2.4,0,.02,0,new THREE.MeshStandardMaterial({color:'#2e9bd6',roughness:.05,metalness:.2,emissive:'#1b6a99',emissiveIntensity:.35}))]}};
function fresh(){return{money:500,xp:0,cur:'cottage',owned:{cottage:1},h:{},time:540,cnt:{dirt:0,trash:0},pl:{},jobs:[]}}
let S;try{S=JSON.parse(localStorage.getItem('nestforge2'))||fresh()}catch(e){S=fresh()}
const save=()=>{try{localStorage.setItem('nestforge2',JSON.stringify(S))}catch(e){}};
const lvl=()=>1+Math.floor(Math.sqrt(S.xp/60));
function hs(id){if(!S.h[id]){const H=HOUSES[id],a=[],n=Math.round(H.w*H.d/14),rp=()=>{let p;do p={x:(Math.random()-.5)*(H.w-2),z:(Math.random()-.5)*(H.d-2)};while(H.div.some(v=>v.a==='z'?Math.abs(p.x-v.at)<.7:Math.abs(p.z-v.at)<.7)||(H.up&&p.x<-H.w/2+2.4&&p.z>H.d/2-5));return p},yp=()=>{let p;do p={x:(Math.random()-.5)*(H.w+2*YW-2),z:(Math.random()<.5?1:-1)*(H.d/2+1+Math.random()*(YD-2))};while(H.pool&&Math.abs(p.x)<3.2&&p.z<-H.d/2-2.5&&p.z>-H.d/2-6.5);return p};
for(let i=0;i<n;i++)a.push({k:'dirt',s:.4+Math.random()*.5,...rp()});for(let i=0;i<Math.round(n*.6);i++)a.push({k:'trash',c:PK(PAL),...rp()});for(let i=0;i<Math.round(H.w*YD/12);i++)a.push({k:'weed',s:.35+Math.random()*.3,...yp()});
if(H.up)for(let i=0;i<Math.round(n*.8);i++)a.push({k:i%3?'dirt':'trash',s:.4+Math.random()*.5,c:PK(PAL),f:1,...rp()});S.h[id]={dirt:a,items:[],wall:WALLS[0],floor:0,tot:a.length}}return S.h[id]}
/* ---------- renderer & scene ---------- */
const rd=new THREE.WebGLRenderer({antialias:true});rd.setPixelRatio(Math.min(devicePixelRatio,2));rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;
rd.toneMapping=THREE.ACESFilmicToneMapping;rd.outputColorSpace=THREE.SRGBColorSpace;document.body.prepend(rd.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,200);cam.rotation.order='YXZ';
const hemi=new THREE.HemisphereLight('#bcd4ff','#5a4a3a',.5),sun=new THREE.DirectionalLight('#fff1d6',2);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sh=sun.shadow.camera;sh.left=sh.bottom=-16;sh.right=sh.top=16;sh.far=90;sun.shadow.bias=-.0004;sc.add(hemi,sun,sun.target);
const W=new THREE.Group();sc.add(W);const SKY_D=new THREE.Color('#87c1ea'),SKY_N=new THREE.Color('#0a1024');sc.background=new THREE.Color();sc.fog=new THREE.Fog('#87c1ea',40,140);
const glass=new THREE.MeshBasicMaterial({color:'#9fd0ff'});
function resize(){rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',resize);resize();
function tex(s,fn,rx,ry){const c=document.createElement('canvas');c.width=c.height=s;fn(c.getContext('2d'),s);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const floorTex=(i,w,d)=>tex(512,(g,s)=>{g.fillStyle=FLOORS[i][1];g.fillRect(0,0,s,s);if(i===3){g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=4;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*s/4,0);g.lineTo(k*s/4,s);g.moveTo(0,k*s/4);g.lineTo(s,k*s/4);g.stroke()}}
else for(let r=0;r<8;r++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${.04+Math.random()*.08})`;g.fillRect(0,r*s/8,s,s/8);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,r*s/8,s,2);g.fillRect(Math.random()*s,r*s/8,2,s/8)}},w/3,d/3);
const wallTex=tex(256,(g,s)=>{g.fillStyle='#fff';g.fillRect(0,0,s,s);g.fillStyle='rgba(0,0,0,.06)';for(let x=0;x<s;x+=32)g.fillRect(x,0,16,s)},3,1);
let stairs=null,FL=0,doors=[],walls=[],items=[],clean=[],lights=[],wallMat,P={x:0,z:0,yaw:0,pitch:0};
const wall=(cx,cz,w,d)=>{const o=bx(w,3,d,cx,0,cz,wallMat);W.add(o);walls.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2})};
function mkDoor(cx,cz,ax,sg){const z=ax==='z',pv=new THREE.Group(),base=z?-Math.PI/2:0;pv.position.set(z?cx:cx-.6,0,z?cz-.6:cz);pv.rotation.y=base;const p=bx(1.16,2.1,.08,.58,0,0,M('#6b3f26',.6));pv.add(p,bx(.06,.06,.12,1.05,1,0,M('#c9a227',.3,.8)));
const col=z?{x0:cx-.08,x1:cx+.08,z0:cz-.6,z1:cz+.6}:{x0:cx-.6,x1:cx+.6,z0:cz-.1,z1:cz+.1};walls.push(col);W.add(pv);doors.push({pv,p,col,sg,base,open:false})}
function mkStairs(w,d){const sx=-w/2+1.1,g=new THREE.Group();for(let i=0;i<10;i++)g.add(bx(1.4,.3*(i+1),.4,sx,0,d/2-.8-i*.4,M('#8a6a4a',.7)));walls.push({x0:sx-.7,x1:sx+.7,z0:d/2-4.8,z1:d/2-.6});W.add(g);stairs=g}
const addLight=(l,base)=>{lights.push({l,base})};
function mk(k,c,ghost){const g=new THREE.Group();CAT[k].f(c).forEach(m=>g.add(m));
if(k==='lamp'&&!ghost){const l=new THREE.PointLight('#ffd9a0',1,9,2);l.position.y=1.3;g.add(l);addLight(l,10);g.userData.pl=l}
if(ghost)g.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=.55}});return g}
function place(d){const g=mk(d.k,d.c);g.position.set(d.x,0,d.z);g.rotation.y=-d.r*Math.PI/2;g.userData.d=d;W.add(g);items.push(g)}
function build(st){W.remove(...W.children);walls=[];doors=[];stairs=null;items=[];clean=[];lights=[];const H=HOUSES[S.cur],h=hs(S.cur),w=H.w,d=H.d;
wallMat=new THREE.MeshStandardMaterial({color:h.wall,map:wallTex,roughness:.9});
const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:floorTex(h.floor,w,d),roughness:.55}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;W.add(fl);
const gr=new THREE.Mesh(new THREE.PlaneGeometry(400,400),M('#4d7a45',1));gr.rotation.x=-Math.PI/2;gr.position.y=FL?-3.03:-.03;gr.receiveShadow=true;W.add(gr);
const ce=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({color:'#f4f1ea',emissive:'#f4f1ea',emissiveIntensity:.5,roughness:1}));ce.rotation.x=Math.PI/2;ce.position.y=3;W.add(ce);[-1,1].forEach(q=>{const run=w/2+.4,a=.4,r=bx(run/Math.cos(a),.18,d+.8,0,0,0,M('#7a3b2e',.9));r.position.set(q*run/2,3.05+(H.up?3:0)+Math.tan(a)*run/2,0);r.rotation.z=-q*a;r.castShadow=false;W.add(r)});
const LX=w/2+YW,LZ=d/2+YD,fx=w*.3,bk=-w*.02,seg=(z,a,b)=>wall((a+b)/2,z,b-a,.2);
if(FL){wall(0,-d/2-.1,w+.4,.2);wall(0,d/2+.1,w+.4,.2)}else{seg(d/2+.1,-w/2-.2,fx-.6);seg(d/2+.1,fx+.6,w/2+.2);seg(-d/2-.1,-w/2-.2,bk-.6);seg(-d/2-.1,bk+.6,w/2+.2);W.add(bx(1.2,.9,.2,fx,2.1,d/2+.1,wallMat),bx(1.2,.9,.2,bk,2.1,-d/2-.1,wallMat));mkDoor(fx,d/2+.1,'x',-1);mkDoor(bk,-d/2-.1,'x',1)}
wall(-w/2-.1,0,.2,d);wall(w/2+.1,0,.2,d);
H.div.forEach(v=>{const L=v.a==='z'?d:w;let s=-L/2;[...v.g.sort((a,b)=>a-b),L/2+.6].forEach((g,i,ar)=>{const e=i===ar.length-1?L/2:g-.6;if(e>s)(v.a==='z'?wall(v.at,(s+e)/2,.15,e-s):wall((s+e)/2,v.at,e-s,.15));s=g+.6;if(i<ar.length-1){W.add(v.a==='z'?bx(.15,.9,1.2,v.at,2.1,g,wallMat):bx(1.2,.9,.15,g,2.1,v.at,wallMat));mkDoor(v.a==='z'?v.at:g,v.a==='z'?g:v.at,v.a,1)}})});
if(H.up&&!FL)[[0,-d/2-.1,w+.4,.2],[0,d/2+.1,w+.4,.2],[-w/2-.1,0,.2,d],[w/2+.1,0,.2,d]].forEach(([x,z,a,b])=>W.add(bx(a,3,b,x,3,z,wallMat)));
if(H.up)mkStairs(w,d);
const win=(x,z,ry)=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.5),new THREE.MeshBasicMaterial({color:'#222'})),g=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.3),glass);
[f,g].forEach((o,i)=>{o.position.set(x,1.7,z);o.rotation.y=ry;o.translateZ(.012+i*.006);W.add(o)})};
win(-w*.28,-d/2,0);win(w*.28,-d/2,0);win(-w/2,0,Math.PI/2);win(w/2,d*.2,-Math.PI/2);
for(let x=-w/2+3;x<w/2-1;x+=6)(d>10?[-d/4,d/4]:[0]).forEach(z=>{const l=new THREE.PointLight('#ffe0b0',1,16,2);l.position.set(x,2.7,z);W.add(l);addLight(l,26);const b=new THREE.Mesh(new THREE.SphereGeometry(.12),new THREE.MeshBasicMaterial({color:'#fff3d0'}));b.position.copy(l.position);W.add(b)});
if(!FL){W.add(bx(1.4,.04,YD+4,fx,0,d/2+(YD+4)/2,M('#b9b2a6',.9)),bx(1.2,.04,YD+4,bk,0,-d/2-(YD+4)/2,M('#b9b2a6',.9)),bx(120,.03,7,0,0,LZ+4.5,M('#2c2f33',1)));
[[0,LZ,LX*2,.1],[0,-LZ,LX*2,.1],[-LX,0,.1,LZ*2],[LX,0,.1,LZ*2]].forEach(([x,z,a,b])=>W.add(bx(a,1,b,x,0,z,M('#d9d2c3',.8))));
const car=new THREE.Group();car.add(bx(2,.6,4.2,0,.3,0,M('#c4553d',.35,.5)),bx(1.7,.55,2.1,0,.9,-.2,M('#26323a',.2,.6)));car.position.set(-LX*.5,0,LZ+4.5);W.add(car);
[[-LX+1.2,LZ-1.5],[LX-1.2,LZ-1.5],[-LX+1.2,-LZ+1.5],[LX-1.2,-LZ+1.5],[LX-1.2,0]].forEach(([x,z])=>{const t=mk('tree','#fff');t.position.set(x,0,z);W.add(t);walls.push({x0:x-.4,x1:x+.4,z0:z-.4,z1:z+.4})});
if(H.pool){W.add(bx(5.6,.08,3.6,0,0,-d/2-4.5,M('#e8e8e8',.6)),bx(5.2,.1,3.2,0,.03,-d/2-4.5,new THREE.MeshStandardMaterial({color:'#2e9bd6',roughness:.05,metalness:.2,emissive:'#1b6a99',emissiveIntensity:.35})));walls.push({x0:-2.8,x1:2.8,z0:-d/2-6.3,z1:-d/2-2.7})}}
h.dirt.filter(e=>(e.f||0)===FL).forEach(e=>{const g=new THREE.Group();let m;if(e.k==='trash'){m=bx(.25,.2,.25,0,0,0,M(e.c,.8));m.rotation.y=Math.random()*3}else{m=new THREE.Mesh(new THREE.CylinderGeometry(e.s,e.s,.03,18),M(e.k==='weed'?'#3f7d2c':'#3b2a1e',1));m.position.y=.016}
g.add(m);const hb=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.5),glass);hb.position.y=.25;hb.visible=false;g.add(hb);
const bc=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.4,6),new THREE.MeshBasicMaterial({color:'#ffcc33',transparent:true,opacity:.55}));bc.position.y=.7;g.add(bc);
g.position.set(e.x,0,e.z);g.userData.ref=e;W.add(g);clean.push(g)});
h.items.filter(q=>(q.f||0)===FL).forEach(place);P=st?{x:-w/2+2.9,z:d/2-3,yaw:Math.PI/2,pitch:0}:{x:w*.3,z:d/2-1.3,yaw:0,pitch:0}}
/* ---------- helpers ---------- */
const dims=(k,r)=>r%2?[CAT[k].d,CAT[k].w]:[CAT[k].w,CAT[k].d];
const ibox=(k,x,z,r)=>{const[w,d]=dims(k,r);return{x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2}};
const hit=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.z0<b.z1&&a.z1>b.z0;
function valid(k,x,z,r){const b=ibox(k,x,z,r),H=HOUSES[S.cur],c=CAT[k],ix=H.w/2-.05,iz=H.d/2-.05;
if(c.out){if(Math.abs(x)>H.w/2+YW-.3||Math.abs(z)>H.d/2+YD-.3||hit(b,{x0:-H.w/2-.3,x1:H.w/2+.3,z0:-H.d/2-.3,z1:H.d/2+.3}))return false}else if(b.x0<-ix||b.x1>ix||b.z0<-iz||b.z1>iz)return false;
if(walls.some(w=>hit(b,w)))return false;
return c.flat||!items.some(i=>{const e=i.userData.d;return!CAT[e.k].flat&&hit(b,ibox(e.k,e.x,e.z,e.r))})}
function blocked(x,z){const H=HOUSES[S.cur];if(Math.abs(x)>H.w/2+YW-.4||Math.abs(z)>H.d/2+YD-.4)return true;const b={x0:x-.3,x1:x+.3,z0:z-.3,z1:z+.3};
return walls.some(w=>hit(b,w))||items.some(i=>{const e=i.userData.d;return!CAT[e.k].flat&&hit(b,ibox(e.k,e.x,e.z,e.r))})}
function mv(dx,dz){if(blocked(P.x,P.z)){P.x+=dx;P.z+=dz;return}if(!blocked(P.x+dx,P.z))P.x+=dx;if(!blocked(P.x,P.z+dz))P.z+=dz}
const ray=new THREE.Raycaster();ray.far=6;const flr=new THREE.Plane(new THREE.Vector3(0,1,0),0);
const aim=o=>{ray.setFromCamera({x:0,y:0},cam);return ray.intersectObjects(o,true)[0]};
const itemOf=o=>{while(o&&!(o.userData&&o.userData.d))o=o.parent;return o};
function toggleDoor(d){d.open=!d.open;d.pv.rotation.y=d.open?d.base+d.sg*Math.PI/2:d.base;if(d.open)walls.splice(walls.indexOf(d.col),1);else walls.push(d.col);beep(d.open?260:200,.08)}
const stHit=()=>{if(!stairs)return false;const h=aim([stairs]);return h&&h.distance<4};
function goFloor(){FL=1-FL;build(1);if(held)mkGhost();beep(300,.1);say(FL?'Upstairs':'Downstairs')}
const doorHit=()=>{const h=aim(doors.map(q=>q.p));return h&&h.distance<4?doors.find(q=>q.p===h.object):null};
const furn=()=>S.h[S.cur].items.reduce((a,i)=>a+CAT[i.k].p,0);
const frac=id=>{const h=S.h[id];return h&&h.tot?1-h.dirt.length/h.tot:1};
const sellVal=id=>Math.round(HOUSES[id].base*(.7+.5*frac(id))+ (S.h[id]?S.h[id].items.reduce((a,i)=>a+CAT[i.k].p,0):0)*.6);
/* ---------- state: toast, jobs, ui ---------- */
let tt;function say(m){const t=$('toast');t.textContent=m;t.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,2200)}
function gain(m,x){const l=lvl();S.money+=m;S.xp+=x;if(lvl()>l)say('Level '+lvl()+'! New items and houses unlocked.')}
const cnt=j=>j.t==='place'?(S.pl[j.k]||0):(S.cl||0);
const left=()=>S.h[S.cur]?S.h[S.cur].dirt.length:0;
const jtext=j=>j.t==='place'?`Buy & place: ${CAT[j.k].n} ($${CAT[j.k].p})`:`Clean up ${j.n} mess`;
const shopList=()=>{const a=S.jobs.filter(j=>j.t==='place'&&cnt(j)-j.start<j.n).map(j=>`${CAT[j.k].n} ($${CAT[j.k].p})`);return a.length?'★ Buy these for your jobs: '+a.join(' · '):''};
function newJob(){let j;const L=left();if(L>0&&Math.random()<.5)j={t:'clean',n:Math.min(L,2+R(4))};else{const ok=Object.keys(CAT).filter(k=>CAT[k].l<=lvl()&&CAT[k].p<=Math.max(160,S.money+150)&&!S.jobs.some(q=>q&&q.k===k));j={t:'place',k:PK(ok.length?ok:['chair']),n:1}}
j.v=3;j.start=cnt(j);j.pay=j.t==='clean'?j.n*18+20:Math.round(CAT[j.k].p*.6+40);return j}
function jobs(){S.jobs=S.jobs.filter(j=>j.v===3);S.jobs.forEach((j,i)=>{if(j.t==='clean'&&left()<j.n-(cnt(j)-j.start))S.jobs[i]=newJob()});
while(S.jobs.length<3)S.jobs.push(newJob());
S.jobs.forEach((j,i)=>{if(cnt(j)-j.start>=j.n){gain(j.pay,25);say(`Job done: +$${j.pay}`);beep(660,.15);S.jobs[i]=newJob()}})}
function ui(){const l=lvl(),a=60*(l-1)**2,b=60*l*l;$('money').textContent='$'+Math.round(S.money).toLocaleString();$('lvl').textContent=`Level ${l} · ${HOUSES[S.cur].n} · ${S.h[S.cur].dirt.length} mess left${S.h[S.cur].dirt.some(e=>(e.f||0)!==FL)?` (${S.h[S.cur].dirt.filter(e=>(e.f||0)!==FL).length} on the other floor)`:''}`;
$('bar').firstChild.style.width=clamp((S.xp-a)/(b-a),0,1)*100+'%';const t=S.time|0;$('clock').textContent=String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
$('joblist').innerHTML=S.jobs.map(j=>`<div>• ${jtext(j)} <b>$${j.pay}</b> (${Math.min(j.n,cnt(j)-j.start)}/${j.n})</div>`).join('')}
/* ---------- menu ---------- */
let menuOpen=false,tab='furn',held=null,ghost=null,quality=1;
function render(){const m=$('menu'),T=[['furn','Furniture'],['decor','Decor'],['props','Properties'],['help','Help']];let h=`<div id="tabs">${T.map(([k,n])=>`<button class="${tab===k?'':'alt'}" data-a="tab" data-v="${k}">${n}</button>`).join('')}<button class="alt" data-a="close" style="margin-left:auto">Close (B)</button></div>`;
if(tab==='furn')h+=`<h3>Furniture</h3><p style="color:#e8b04a">${shopList()}</p><div class="grid">${Object.entries(CAT).map(([k,c])=>`<div class="card"><b>${c.n}${S.jobs.some(j=>j.t==='place'&&j.k===k&&cnt(j)-j.start<j.n)?' ★':''}</b>$${c.p}<br><button data-a="buy" data-v="${k}" ${lvl()<c.l||S.money<c.p?'disabled':''}>${lvl()<c.l?'Level '+c.l:'Buy'}</button></div>`).join('')}</div>`;
if(tab==='decor'){h+=`<h3>Wall colour ($40)</h3>${WALLS.map(c=>`<button class="sw" style="background:${c}" data-a="wall" data-v="${c}"></button>`).join('')}<h3>Flooring ($120)</h3>${FLOORS.map((f,i)=>`<button class="${S.h[S.cur].floor===i?'on':''}" data-a="floor" data-v="${i}">${f[0]}</button> `).join('')}`}
if(tab==='props')h+=`<h3>Properties</h3><div class="grid">${Object.entries(HOUSES).map(([id,H])=>{const own=S.owned[id],cur=S.cur===id;return`<div class="card"><b>${H.n}</b><small>${H.w}×${H.d}m${H.up?' · 2 floors':''}${H.pool?' · pool':''}</small><br>${own?cur?'You are here':'Owned':'$'+H.p+' · Level '+H.l}<br>${own?(cur?'':`<button data-a="enter" data-v="${id}">Enter</button> `):`<button data-a="buyh" data-v="${id}" ${lvl()<H.l||S.money<H.p?'disabled':''}>Buy</button>`}${own&&id!=='cottage'?`<button class="alt" data-a="sell" data-v="${id}" ${frac(id)<.8?'disabled':''}>Sell $${sellVal(id)}</button>`:''}${own&&id!=='cottage'&&frac(id)<.8?`<br><small>Clean 80% to sell (${S.h[id].dirt.length} mess left)</small>`:''}</div>`}).join('')}</div>`;
if(tab==='help')h+=`<h3>How to flip</h3><p>Clean dirt and trash for cash. Finish jobs for bonuses. Buy furniture (B) and place it. Buy a bigger house, clean it, decorate it, then sell it for profit — a cleaner, better-furnished house sells for more.</p><p>G switches graphics quality. Progress saves automatically in this browser.</p>`;m.innerHTML=h}
function openMenu(t){menuOpen=true;if(t)tab=t;render();$('menuov').hidden=false;$('start').hidden=true;document.exitPointerLock()}
function closeMenu(lock){menuOpen=false;$('menuov').hidden=true;if(lock)rd.domElement.requestPointerLock();else $('start').hidden=false}
$('menu').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,h=S.h[S.cur];
if(a==='tab')tab=v;else if(a==='close')return closeMenu(true);
else if(a==='buy'){const c=CAT[v];if(S.money<c.p)return;S.money-=c.p;held={k:v,c:PAL[0],r:0};return closeMenu(true)}
else if(a==='wall'&&S.money>=40){S.money-=40;h.wall=v;wallMat.color.set(v)}
else if(a==='floor'&&S.money>=120){S.money-=120;h.floor=+v;const p=P;build();P=p}
else if(a==='enter'){S.cur=v;FL=0;build();closeMenu(true);return}
else if(a==='buyh'){const H=HOUSES[v];if(S.money<H.p)return;S.money-=H.p;S.owned[v]=1;S.cur=v;FL=0;build();closeMenu(true);say('Welcome to your new project!');return}
else if(a==='sell'){const val=sellVal(v);gain(val,Math.round(val/40));S.owned[v]=0;delete S.h[v];S.cur='cottage';FL=0;build();say(`Sold for $${val}!`)}
save();render();ui()};
/* ---------- input ---------- */
const K={};let locked=false;
addEventListener('keydown',e=>{if(e.repeat&&e.code!=='KeyR')return;K[e.code]=1;
if(e.code==='KeyB'){menuOpen?closeMenu(true):openMenu();return}
if(e.code==='Escape'&&menuOpen)return closeMenu(false);
if(!locked)return;
if(e.code==='KeyG'){quality=1-quality;sun.castShadow=!!quality;rd.setPixelRatio(quality?Math.min(devicePixelRatio,2):1);say(quality?'Graphics: High':'Graphics: Low')}
if(held){if(e.code==='KeyR')held.r=(held.r+1)%4;if(e.code==='KeyC')held.c=PAL[(PAL.indexOf(held.c)+1)%8];if(e.code!=='KeyR'&&e.code!=='KeyC')return;mkGhost();return}
const dr=doorHit();if(e.code==='KeyE'&&dr){toggleDoor(dr);return}if(e.code==='KeyE'&&stHit()){goFloor();return}
const hi=aim(items);const it=hi&&itemOf(hi.object);if(!it)return;const d=it.userData.d,h=S.h[S.cur];
if(e.code==='KeyE'){S.money+=CAT[d.k].p;h.items.splice(h.items.indexOf(d),1);if(it.userData.pl)lights=lights.filter(x=>x.l!==it.userData.pl);W.remove(it);items.splice(items.indexOf(it),1);say('Picked up — refunded')}
if(e.code==='KeyC'){d.c=PAL[(PAL.indexOf(d.c)+1)%8];W.remove(it);items.splice(items.indexOf(it),1);if(it.userData.pl)lights=lights.filter(x=>x.l!==it.userData.pl);place(d)}});
addEventListener('keyup',e=>K[e.code]=0);
function mkGhost(){if(ghost)W.remove(ghost);ghost=mk(held.k,held.c,true);ghost.rotation.y=-held.r*Math.PI/2;W.add(ghost)}
document.addEventListener('mousemove',e=>{if(!locked)return;P.yaw-=e.movementX*.0022;P.pitch=clamp(P.pitch-e.movementY*.0022,-1.45,1.45)});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===rd.domElement;
if(locked){$('start').hidden=true;$('menuov').hidden=true;menuOpen=false;if(held&&!ghost)mkGhost()}
else if(!menuOpen){if(held){S.money+=CAT[held.k].p;held=null;W.remove(ghost);ghost=null;say('Purchase cancelled — refunded')}$('start').hidden=false;$('play').textContent='Resume'}});
$('play').onclick=()=>rd.domElement.requestPointerLock();
addEventListener('mousedown',e=>{if(!locked||e.button!==0)return;const h=S.h[S.cur];
if(held){if(!ghost||!ghost.userData.ok)return say('Cannot place there');const d={id:Date.now()+R(1e6),k:held.k,x:ghost.position.x,z:ghost.position.z,r:held.r,c:held.c,f:FL};h.items.push(d);place(d);S.pl[d.k]=(S.pl[d.k]||0)+1;S.plc=(S.plc||0)+1;gain(0,12);beep(330,.12);W.remove(ghost);ghost=null;held=null;save();return}
const dr=doorHit();if(dr){toggleDoor(dr);return}if(stHit()){goFloor();return}
const x=aim(clean);if(!x)return;let m=x.object;while(m&&!m.userData.ref)m=m.parent;const r=m.userData.ref;W.remove(m);clean.splice(clean.indexOf(m),1);h.dirt.splice(h.dirt.indexOf(r),1);S.cnt[r.k]=(S.cnt[r.k]||0)+1;S.cl=(S.cl||0)+1;gain(r.k==='trash'?10:6,4);beep(520+R(200),.07)});
/* ---------- loop ---------- */
let last=performance.now(),acc=0,sv=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;S.time=(S.time+dt)%1440;
if(locked){const sp=(K.ShiftLeft?5:3)*dt,f=((K.KeyW||K.ArrowUp)?1:0)-((K.KeyS||K.ArrowDown)?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0);P.yaw+=((K.ArrowLeft?1:0)-(K.ArrowRight?1:0))*1.9*dt;
if(f||s){const sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);mv((-sn*f+cs*s)*sp,(-cs*f-sn*s)*sp)}}
cam.position.set(P.x,1.65,P.z);cam.rotation.set(P.pitch,P.yaw,0);
if(held&&ghost&&locked){ray.setFromCamera({x:0,y:0},cam);const v=new THREE.Vector3(),ok=ray.ray.intersectPlane(flr,v);
if(ok&&v.distanceTo(cam.position)<7){const x=Math.round(v.x*4)/4,z=Math.round(v.z*4)/4,va=valid(held.k,x,z,held.r);ghost.position.set(x,0,z);ghost.visible=true;ghost.userData.ok=va;
ghost.traverse(o=>{if(o.material&&o.material.emissive){o.material.emissive.set(va?'#1a7f37':'#b00020');o.material.emissiveIntensity=.6}})}else{ghost.visible=false;ghost.userData.ok=false}}
const a=S.time/1440*Math.PI*2-Math.PI/2,day=clamp(Math.sin(a)*1.4+.2,0,1);sun.position.set(Math.cos(a)*40,Math.max(4,Math.sin(a)*40),15);sun.intensity=2.4*day;hemi.intensity=.12+.55*day;
sc.background.copy(SKY_N).lerp(SKY_D,day);sc.fog.color.copy(sc.background);glass.color.set('#0e1a33').lerp(new THREE.Color('#9fd0ff'),day);
lights.forEach(x=>x.l.intensity=x.base*(.12+(1-day)*.95));
acc+=dt;if(acc>.25){acc=0;jobs();ui();let hint='WASD / arrows move · B menu';if(held)hint='Click place · R rotate · C colour · Esc cancel';else{const c=aim(clean),i=aim(items);if(doorHit())hint='E or click: open / close door';else if(stHit())hint='E or click: use the stairs';else if(c)hint='Click to clean';else if(i)hint='E pick up · C recolour'}$('hint').textContent=hint}
sv+=dt;if(sv>8){sv=0;save()}rd.render(sc,cam);requestAnimationFrame(frame)}
hs(S.cur);build();jobs();ui();addEventListener('beforeunload',save);requestAnimationFrame(frame);
