import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const viewport = document.querySelector('#viewport');
const loading = document.querySelector('#loading');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#fbf6e9');
scene.fog = new THREE.Fog('#fbf6e9', 48, 100);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 150);
camera.position.set(13, 9, 15);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
// Disable realtime shadows: they cause unnecessary GPU load and visual shimmer on mobile Safari.
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.8, 0);
controls.enableDamping = false;
controls.enableRotate = true;
controls.enablePan = true;
controls.screenSpacePanning = true;
controls.rotateSpeed = 0.9;
controls.panSpeed = 1.0;
controls.zoomSpeed = 1.1;
controls.addEventListener('change', () => renderer.render(scene, camera));
// Während einer aktiven Maus-/Touch-Geste die gesamte Bedienoberfläche ausblenden.
let hudRestoreTimer = 0;
controls.addEventListener('start', () => {
  clearTimeout(hudRestoreTimer);
  document.body.classList.add('model-interacting');
});
controls.addEventListener('end', () => {
  clearTimeout(hudRestoreTimer);
  hudRestoreTimer = setTimeout(() => document.body.classList.remove('model-interacting'), 700);
});
controls.minDistance = 5;
controls.maxDistance = 32;
controls.maxPolarAngle = Math.PI * 0.48;

scene.add(new THREE.HemisphereLight(0xffffff, 0xb8bfc5, 2.2));
const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(-7, 14, 8);
sun.castShadow = false;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);
const fill = new THREE.DirectionalLight(0xf1e5d0, 1.25);
fill.position.set(8, 6, -9);
scene.add(fill);

const stone = new THREE.MeshStandardMaterial({ color: '#b9b3a7', roughness: 0.94 });
const paleStone = new THREE.MeshStandardMaterial({ color: '#ded8ca', roughness: 0.9 });
const darkStone = new THREE.MeshStandardMaterial({ color: '#77766f', roughness: 0.96 });
const waterMat = new THREE.MeshStandardMaterial({ color: '#dce8ee', roughness: 0.78, metalness: 0.0 });
const metalMat = new THREE.MeshStandardMaterial({ color: '#454c4c', roughness: 0.65 });

let activeBridgeGroup = new THREE.Group();
scene.add(activeBridgeGroup);

function addMesh(geometry, material, position, parent = activeBridgeGroup, name = '') {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}
function box(w,h,d,mat,pos,parent=activeBridgeGroup){return addMesh(new THREE.BoxGeometry(w,h,d),mat,pos,parent);}
function cylinder(rt,rb,h,mat,pos,parent=activeBridgeGroup,segments=16){return addMesh(new THREE.CylinderGeometry(rt,rb,h,segments),mat,pos,parent);}

// White graph-paper studio floor: subtle 1-unit grid with stronger 5-unit lines.
const floor = addMesh(new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({color:'#fffaf0', roughness:1}), [0,-0.68,0], scene);
floor.rotation.x = -Math.PI/2;
const grid = new THREE.GridHelper(200, 200, 0xe0d5bf, 0xf0e8d8);
grid.position.y = -0.665;
scene.add(grid);
const majorGrid = new THREE.GridHelper(200, 40, 0xd1c1a3, 0xd1c1a3);
majorGrid.position.y = -0.66;
majorGrid.material.transparent = true;
majorGrid.material.opacity = 0.45;
scene.add(majorGrid);

function tube(points, radius, material, parent=activeBridgeGroup) {
  const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  return addMesh(new THREE.TubeGeometry(curve, Math.max(32,points.length*8), radius, 8, false), material, [0,0,0], parent);
}
function deck(length=18,width=2.8,y=2.2,material=stone) {
  box(length,.55,width,material,[0,y,0]);
  box(length+.12,.14,width+.12,paleStone,[0,y+.34,0]);
}
function railings(length=18,width=1.45,y=3.0,material=metalMat) {
  for(const z of [-width,width]){
    box(length,.14,.12,material,[0,y,z]);
    for(let i=0;i<=Math.floor(length/.55);i++) box(.07,.72,.07,material,[-length/2+i*.55,y+.4,z]);
  }
}
function suspensionBridge(color='#b7aa91', towerColor=paleStone, span=18, towerHeight=6.5, towerX=5.7, withStoneTowers=false, cableColor='#3c4548', artDecoTaper=false) {
  const deckMat=new THREE.MeshStandardMaterial({color,roughness:.72});
  const cableMat=new THREE.MeshStandardMaterial({color:cableColor,metalness:.25,roughness:.62});
  deck(span,2.7,2.15,deckMat);
  for(const x of [-towerX,towerX]){
    for(const z of [-.95,.95]) {
      if(artDecoTaper){
        const upperZ=z*.88;
        tube([[x-.18,2.35,z],[x-.13,towerHeight+2.35,upperZ]],.105,towerColor);
        tube([[x+.18,2.35,z],[x+.13,towerHeight+2.35,upperZ]],.105,towerColor);
        tube([[x-.18,2.35,z],[x+.18,2.35,z]],.105,towerColor);
        tube([[x-.13,towerHeight+2.35,upperZ],[x+.13,towerHeight+2.35,upperZ]],.105,towerColor);
      } else box(.42,towerHeight,.34,towerColor,[x,towerHeight/2+2.35,z]);
    }
    box(1.1,.32,artDecoTaper?1.95:2.3,towerColor,[x,towerHeight+2.35,0]);
    box(.55,.28,artDecoTaper?1.95:2.3,towerColor,[x,2.5,0]);
    if(artDecoTaper){
      [[3.65,1.78],[5.15,1.48],[6.65,1.18],[7.95,.92]].forEach(([y,w])=>box(.18,.16,w,towerColor,[x,y,0]));
      for(const s of [-1,1]){
        tube([[x-s*.18,3.55,-.95],[x-s*.10,5.12,-.72],[x,6.62,-.58]],.045,towerColor);
        tube([[x-s*.18,3.55,.95],[x-s*.10,5.12,.72],[x,6.62,.58]],.045,towerColor);
      }
    }
  }
  for(const z of [-.95,.95]){
    const towerTop=towerHeight+2.55;
    const pts=[[-span/2,3.1,z],[-towerX,towerTop,z],[0,4.0,z],[towerX,towerTop,z],[span/2,3.1,z]];
    tube(pts,.075,cableMat);
    for(let i=0;i<=28;i++){
      const x=-span/2+i*span/28, ax=Math.abs(x);
      let topY;
      if(ax<=towerX) topY=4.0+(towerTop-4.0)*Math.pow(ax/towerX,2);
      else topY=towerTop+(3.1-towerTop)*((ax-towerX)/(span/2-towerX));
      tube([[x,2.55,z],[x,topY,z]],.018,cableMat);
    }
  }
  railings(span,1.35,2.95,cableMat);
}
function archBridge(material=stone, archHeight=2.5, segments=32, span=18, width=3) {
  deck(span,width,2.35,material);
  for(let side of [-1,1]){
    const pts=[];
    for(let i=0;i<=segments;i++){
      const x=-span/2+i*span/segments;
      const y=.1+archHeight*Math.sin(Math.PI*i/segments);
      pts.push([x,y,side*1.05]);
    }
    tube(pts,.28,darkStone);
  }
  for(let i=0;i<=segments;i+=2){
    const x=-span/2+i*span/segments;
    const y=.1+archHeight*Math.sin(Math.PI*i/segments);
    for(let z of [-1.05,1.05]) cylinder(.045,.045,Math.max(.05,2.35-y),darkStone,[x,(2.35+Math.min(y,2.30))/2,z],activeBridgeGroup,8);
  }
  railings(span,1.4,3.05,darkStone);
}

let sceneryGroup = new THREE.Group();
scene.add(sceneryGroup);
function sceneryMesh(geometry, material, position, rotation=null, scale=null) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (rotation) mesh.rotation.set(...rotation);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = false; mesh.receiveShadow = false;
  sceneryGroup.add(mesh); return mesh;
}
function sceneryBox(w,h,d,color,pos) {
  return sceneryMesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.98}),pos);
}
function sceneryHill(x,y,z,sx,sy,sz,color) {
  return sceneryMesh(new THREE.SphereGeometry(1,18,12),new THREE.MeshStandardMaterial({color,roughness:1}),[x,y,z],null,[sx,sy,sz]);
}
function sceneryTube(points,r,color) {
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  return sceneryMesh(new THREE.TubeGeometry(curve,48,r,7,false),new THREE.MeshStandardMaterial({color,roughness:.9}),[0,0,0]);
}
function buildScenery(id) {
  scene.remove(sceneryGroup); sceneryGroup=new THREE.Group(); scene.add(sceneryGroup);
  const water=new THREE.MeshStandardMaterial({color:'#9dbbc4',roughness:.84});
  const green1='#9eae8b', green2='#7f9879', green3='#b5bd91';
  const warmStone='#c5b69a', pale='#d9cfbb', roof='#8a7770';
  // A low horizon keeps the bridge dominant while giving each place a recognisable setting.
  if(id==='golden-hand'){
    // Hochlandkulisse der Bà-Nà-Hills: bewaldete Hänge und Wolken.
    sceneryHill(-13,2.4,-10,9,6,6,'#789477');
    sceneryHill(13,2.8,-11,9,6.8,6,'#6f8d72');
    sceneryHill(-18,5,-17,8,7,5,'#9aa98b');
    sceneryHill(18,5,-17,8,7,5,'#a5b194');
    sceneryHill(0,7,-20,11,4,4,'#d7d9d2');
    sceneryHill(-9,8,-22,5,2.2,2.5,'#e5e3d9');
    sceneryHill(10,8.5,-23,6,2.5,2.8,'#e5e3d9');
  } else if(id==='golden-gate'){
    sceneryMesh(new THREE.PlaneGeometry(44,20),water,[0,-.52,-7.5],[-Math.PI/2,0,0]);
    sceneryHill(-13,1.3,-9,7,3.8,5,green2); sceneryHill(-10,1.0,-13,6,3.0,4,green1);
    sceneryHill(13,1.4,-9,7,4.2,5,green2); sceneryHill(10,1.0,-13,6,3.0,4,green1);
    sceneryHill(-17,2,-15,4,4,5,'#718b75'); sceneryHill(17,2,-15,4,4,5,'#718b75');
  } else if(id==='tower-bridge' || id==='brooklyn'){
    sceneryMesh(new THREE.PlaneGeometry(42,18),water,[0,-.53,-7],[-Math.PI/2,0,0]);
    for(let i=0;i<13;i++){
      const x=-15+i*2.5,h=2.2+(i%4)*.75;
      sceneryBox(1.7,h,1.4,id==='tower-bridge'?warmStone:'#9ca7a9',[x,h/2-.55,-12]);
      sceneryBox(1.85,.22,1.5,roof,[x,h-.48,-12]);
      if(i%3===0) sceneryBox(.35,h+.9,.4,id==='tower-bridge'?pale:'#7f8e98',[x,h/2+.1,-12]);
    }
    if(id==='tower-bridge'){
      sceneryBox(1.0,7.2,.9,warmStone,[-11,3,-11]);
      sceneryBox(.8,8.5,.8,warmStone,[11,3.6,-11]);
      sceneryBox(.75,1.1,.75,roof,[11,8.1,-11]);
    }
  } else if(id==='sydney'){
    sceneryMesh(new THREE.PlaneGeometry(42,22),water,[0,-.54,-8],[-Math.PI/2,0,0]);
    sceneryHill(-14,.6,-12,8,2.4,4,green1); sceneryHill(14,.6,-12,8,2.4,4,green1);
    // Simplified Opera House sails on the distant shore.
    for(let i=0;i<3;i++){
      const sail=sceneryMesh(new THREE.ConeGeometry(1.35,3.3,4),new THREE.MeshStandardMaterial({color:'#eee9dc',roughness:.8}),[-8+i*1.35,1.0,-10]);
      sail.rotation.z=.25; sail.rotation.x=.12;
    }
  } else if(id==='rialto' || id==='ponte-vecchio' || id==='charles' || id==='puppenbruecke'){
    sceneryMesh(new THREE.PlaneGeometry(40,18),water,[0,-.54,-7],[-Math.PI/2,0,0]);
    const count=id==='rialto'?10:12;
    for(let i=0;i<count;i++){
      const x=-14+i*2.55,h=3.0+(i%4)*.6;
      sceneryBox(2.0,h,1.5,id==='charles'?warmStone:pale,[x,h/2-.55,-11]);
      sceneryBox(2.08,.22,1.58,roof,[x,h-.48,-11]);
      sceneryBox(.34,.8,.06,roof,[x,h/2-.35,-10.2]);
      if(i%3===0) sceneryBox(.25,h+.6,.3,warmStone,[x,h/2+.15,-11]);
    }
    if(id==='charles'){ for(let i=0;i<4;i++) sceneryMesh(new THREE.ConeGeometry(.35,2.4,5),new THREE.MeshStandardMaterial({color:'#777c7d'}),[-9+i*6,2,-11]); }
    if(id==='golden-hand'){
    // Cầu Vàng: goldener, leicht gebogener Fußweg, gehalten von zwei riesigen Händen.
    const goldWalk=new THREE.MeshStandardMaterial({color:'#d5a928',metalness:.28,roughness:.48});
    const goldRail=new THREE.MeshStandardMaterial({color:'#c69b28',metalness:.32,roughness:.5});
    const handStone=new THREE.MeshStandardMaterial({color:'#a69c82',roughness:.98});
    const handShadow=new THREE.MeshStandardMaterial({color:'#817b6b',roughness:1});
    const span=13.2, segments=32;
    for(let i=0;i<segments;i++){
      const x=-span/2+(i+.5)*span/segments;
      const z=.42*Math.sin((x/span)*Math.PI*2);
      const yaw=-Math.atan((.42*2*Math.PI/span)*Math.cos((x/span)*Math.PI*2));
      const plank=box(span/segments+.025,.22,2.65,goldWalk,[x,2.95,z]);
      plank.rotation.y=yaw;
    }
    for(const side of [-1,1]){
      const points=[];
      for(let i=0;i<=32;i++){
        const x=-span/2+i*span/32;
        const z=.42*Math.sin((x/span)*Math.PI*2)+side*1.22;
        points.push([x,3.55,z]);
      }
      tube(points,.055,goldRail);
      for(let i=0;i<=32;i+=2){
        const x=-span/2+i*span/32;
        const z=.42*Math.sin((x/span)*Math.PI*2)+side*1.22;
        tube([[x,3.02,z],[x,3.55,z]],.025,goldRail);
      }
    }
    // Zwei monumentale, verwitterte Hände: Handflächen, Handgelenke und fünf Finger.
    for(const side of [-1,1]){
      const x=side*3.65, z=side*.12;
      const wrist=cylinder(.58,.82,2.05,handStone,[x,.9,z],activeBridgeGroup,20);
      wrist.rotation.z=side*.08;
      const palm=addMesh(new THREE.SphereGeometry(1,24,18),handStone,[x,2.0,z]);
      palm.scale.set(.92,.62,.48);
      const palmCrease=addMesh(new THREE.SphereGeometry(1,16,12),handShadow,[x,2.04,z+.405]);
      palmCrease.scale.set(.58,.045,.025);
      // Finger greifen unter den Brückenrand; die leicht gespreizte Anordnung bleibt klar lesbar.
      for(let f=0;f<4;f++){
        const spread=(f-1.5)*.34;
        const fingerX=x+spread;
        const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.88,5,10),handStone);
        finger.position.set(fingerX,2.38,z+side*.22);
        finger.rotation.z=side*.16+(f-1.5)*.035;
        activeBridgeGroup.add(finger);
        const tip=addMesh(new THREE.SphereGeometry(.17,12,10),handStone,[fingerX+side*.10,2.82,z+side*.22]);
        tip.scale.set(1,.82,1);
      }
      const thumb=new THREE.Mesh(new THREE.CapsuleGeometry(.18,.78,5,10),handStone);
      thumb.position.set(x-side*.78,2.23,z+.18);
      thumb.rotation.z=side*.95;
      activeBridgeGroup.add(thumb);
      addMesh(new THREE.SphereGeometry(.18,12,10),handStone,[x-side*1.02,2.56,z+.18]);
      // Dunklere Fugen geben der steinernen Oberfläche Struktur.
      for(let n=0;n<3;n++) tube([[x-.48,1.9+n*.12,z+.42],[x+.42,1.88+n*.12,z+.42]],.018,handShadow);
    }
    // Dezente goldene Anschlussplattformen an beiden Enden.
    for(const x of [-7.05,7.05]){
      box(1.0,.3,3.1,goldWalk,[x,2.9,0]);
      for(const side of [-1,1]) cylinder(.10,.10,.55,goldRail,[x,3.3,side*1.3],activeBridgeGroup,10);
    }
  } else if(id==='puppenbruecke'){sceneryHill(-14,.4,-11,6,2.2,4,green1);sceneryHill(14,.4,-11,6,2.2,4,green1);}
  } else if(id==='millau'){
    sceneryHill(-13,2,-10,8,5,5,'#899d79'); sceneryHill(13,2,-10,8,5,5,'#7c9272');
    sceneryHill(-17,4,-15,7,6,5,'#a4ae89'); sceneryHill(17,4,-15,7,6,5,'#a4ae89');
    sceneryTube([[-18,-.2,-8],[-9,.1,-11],[0,.0,-12],[9,.1,-11],[18,-.2,-8]],.16,'#9bbac0');
  } else if(id==='akashi' || id==='forth'){
    sceneryMesh(new THREE.PlaneGeometry(44,22),water,[0,-.54,-8],[-Math.PI/2,0,0]);
    sceneryHill(-15,.8,-12,8,3,-1+5, id==='forth'?'#9cae91':'#8fae9d');
    sceneryHill(15,.8,-12,8,3,5,id==='forth'?'#9cae91':'#8fae9d');
    if(id==='forth'){sceneryHill(-18,1.6,-16,5,3.5,4,green2);sceneryHill(18,1.6,-16,5,3.5,4,green2);}
  } else if(id==='wallbruecke'){
    sceneryMesh(new THREE.PlaneGeometry(30,18),water,[0,-.55,-8],[-Math.PI/2,0,0]);
    sceneryHill(-13,1.3,-9,7,3.8,5,'#8e9c79');
    sceneryHill(13,1.3,-9,7,3.8,5,'#9aa783');
    for(let i=0;i<6;i++){
      const x=-12+i*4.8;
      sceneryBox(2.4,2.4+(i%2)*.6,1.8,'#c7c0b2',[x,1,-14]);
      sceneryBox(2.5,.18,1.9,'#817a70',[x,2.25+(i%2)*.6,-14]);
    }
  } else if(id==='marienbruecke'){
    sceneryMesh(new THREE.PlaneGeometry(24,12),water,[7,-.54,-5],[-Math.PI/2,0,0]);
    for(const x of [-7,-4,-1,2,5,8]){
      sceneryTube([[x,-.48,-9],[x,-.48,9]],.035,'#51585a');
      sceneryTube([[x+.22,-.48,-9],[x+.22,-.48,9]],.035,'#51585a');
      for(let z=-8.5;z<=8.5;z+=.75) sceneryBox(.62,.07,.16,'#746b5c',[x+.11,-.49,z]);
    }
    for(let i=0;i<8;i++){
      const x=-13+i*3.7;
      sceneryBox(2.2,3.2+(i%3)*.5,1.8,'#c7c0b2',[x,1.1,-13]);
      sceneryBox(2.3,.22,1.9,'#817a70',[x,2.85+(i%3)*.5,-13]);
    }
  } else if(id==='stari-most'){
    sceneryMesh(new THREE.PlaneGeometry(32,18),water,[0,-.54,-7],[-Math.PI/2,0,0]);
    sceneryHill(-13,1.8,-10,7,4.5,5,'#9caa85');sceneryHill(13,1.8,-10,7,4.5,5,'#a6ad8c');
    for(let i=0;i<5;i++){const x=-10+i*5;sceneryBox(1.7,2.0+(i%2),1.5,warmStone,[x,1,-11]);sceneryBox(1.8,.22,1.6,roof,[x,2.1+(i%2),-11]);}
  }
}

// Kleine, bewusst modellhafte Maßstabsfigur: ca. 1,20 m vom Schuh bis zu den Locken.
const scaleFigureWaveArms = [];

function addScaleChild(bridgeId) {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({color:'#986343',roughness:.88});
  const hair = new THREE.MeshStandardMaterial({color:'#30231f',roughness:.96});
  const shirt = new THREE.MeshStandardMaterial({color:'#b5232f',roughness:.86});
  const vikingGold = new THREE.MeshStandardMaterial({color:'#d7ad55',metalness:.18,roughness:.7});
  const vikingHorn = new THREE.MeshStandardMaterial({color:'#f0dfb8',roughness:.85});
  const vikingBeard = new THREE.MeshStandardMaterial({color:'#70452c',roughness:.92});
  const vikingStripe = new THREE.MeshStandardMaterial({color:'#e9d8b8',roughness:.9});
  const trousers = new THREE.MeshStandardMaterial({color:'#344b61',roughness:.9});
  const shoes = new THREE.MeshStandardMaterial({color:'#343638',roughness:.9});
  const orange = new THREE.MeshStandardMaterial({color:'#f28b24',roughness:.8});
  const dark = new THREE.MeshStandardMaterial({color:'#34251e',roughness:.9});
  const white = new THREE.MeshStandardMaterial({color:'#fff4dc',roughness:.8});
  function part(geometry,material,pos,scale=null,rot=null) {
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(...pos);
    if(scale) mesh.scale.set(...scale);
    if(rot) mesh.rotation.set(...rot);
    mesh.castShadow=false; mesh.receiveShadow=false;
    group.add(mesh);
    return mesh;
  }
  // Schuhe, Beine und T-Shirt.
  part(new THREE.BoxGeometry(.19,.10,.29),shoes,[-.105,.055,.015]);
  part(new THREE.BoxGeometry(.19,.10,.29),shoes,[.105,.055,.015]);
  part(new THREE.CapsuleGeometry(.073,.25,4,8),trousers,[-.105,.275,0]);
  part(new THREE.CapsuleGeometry(.073,.25,4,8),trousers,[.105,.275,0]);
  part(new THREE.BoxGeometry(.43,.40,.25),shirt,[0,.655,0]);
  part(new THREE.CylinderGeometry(.065,.065,.09,12),skin,[0,.89,0]);
  // Linker Arm locker unten; rechter Arm sitzt auf einem beweglichen Schultergelenk und winkt.
  part(new THREE.CapsuleGeometry(.065,.25,4,8),skin,[-.265,.66,0],null,[0,0,-.22]);
  part(new THREE.SphereGeometry(.075,12,10),skin,[-.31,.48,.015]);
  const wavingArm = new THREE.Group();
  wavingArm.position.set(.245,.82,0);
  group.add(wavingArm);
  const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(.063,.22,4,8),shirt);
  upperArm.position.set(.055,.105,0);
  upperArm.rotation.z=-.42;
  wavingArm.add(upperArm);
  const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(.052,.19,4,8),skin);
  forearm.position.set(.125,.255,0);
  forearm.rotation.z=-.5;
  wavingArm.add(forearm);
  const wavingHand = new THREE.Mesh(new THREE.SphereGeometry(.075,12,10),skin);
  wavingHand.position.set(.19,.39,.015);
  wavingArm.add(wavingHand);
  for(let f=0;f<4;f++){
    const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.014,.075,3,6),skin);
    finger.position.set(.145+f*.03,.47+(f%2)*.012,.015);
    finger.rotation.z=-.12+f*.12;
    wavingArm.add(finger);
  }
  scaleFigureWaveArms.push(wavingArm);
  // Kopf mit vielen kleinen Locken.
  part(new THREE.SphereGeometry(.155,18,14),skin,[0,1.005,0]);
  part(new THREE.SphereGeometry(.17,16,12),hair,[0,1.105,-.015],[1,.72,.95]);
  for(let i=0;i<11;i++){
    const a=(i/11)*Math.PI*2;
    part(new THREE.SphereGeometry(.065,10,8),hair,[Math.cos(a)*.135,1.105+(i%2)*.025,Math.sin(a)*.105]);
  }
  for(const x of [-.085,-.028,.035,.095]) part(new THREE.SphereGeometry(.052,10,8),hair,[x,1.18,.015]);
  // Gesicht zur Vorderseite (+Z).
  for(const x of [-.052,.052]){
    part(new THREE.SphereGeometry(.018,8,8),dark,[x,1.02,.143]);
    part(new THREE.SphereGeometry(.007,6,6),white,[x-.004,1.026,.157]);
  }
  part(new THREE.SphereGeometry(.025,10,8),skin,[0,.965,.15],[1.15,.72,.7]);
  // Eigenes kleines Wikinger-Motiv auf rotem Pullover: Helm, Hörner und Bart.
  part(new THREE.SphereGeometry(.067,12,10),skin,[0,.69,.137],[1,.82,.22]);
  part(new THREE.SphereGeometry(.076,12,10),vikingGold,[0,.755,.145],[1.18,.48,.28]);
  part(new THREE.ConeGeometry(.035,.12,8),vikingHorn,[-.083,.785,.145],null,[0,0,-.7]);
  part(new THREE.ConeGeometry(.035,.12,8),vikingHorn,[.083,.785,.145],null,[0,0,.7]);
  part(new THREE.ConeGeometry(.055,.10,8),vikingBeard,[0,.625,.15],null,[Math.PI,0,0]);
  part(new THREE.BoxGeometry(.11,.025,.012),vikingStripe,[0,.71,.17]);
  part(new THREE.SphereGeometry(.008,8,8),dark,[-.024,.69,.165]);
  part(new THREE.SphereGeometry(.008,8,8),dark,[.024,.69,.165]);
  // Modellfahrbahn-Höhe je Brücke; die Figur ist ungefähr 1,20 m hoch.
  // Figurenmaßstab aus der tatsächlichen Brückenbreite und der Modell-Fahrbahnbreite:
  // So ist eine 1,20-m-Figur auf breiten Großbrücken deutlich kleiner als auf schmalen Steinbrücken.
  const modelDeckWidth={
    'golden-hand':3.0,puppenbruecke:3.25,wallbruecke:3.15,marienbruecke:3.2,'golden-gate':2.7,brooklyn:2.7,'tower-bridge':3.34,
    sydney:3.2,rialto:3.65,'ponte-vecchio':3.2,millau:3.2,akashi:2.7,
    forth:3.2,charles:3.2,'stari-most':3.2
  }[bridgeId] ?? 3.2;
  const scale=bridgeId==='golden-hand' ? 0.30 : bridgeId==='marienbruecke' ? 0.19 : bridgeId==='wallbruecke' ? 0.22 : modelDeckWidth/(bridgeDimensions[bridgeId]?.width || 20);
  const deckTop={
    'golden-hand':2.98,puppenbruecke:2.66,wallbruecke:2.75,marienbruecke:3.34,'golden-gate':2.56,brooklyn:2.56,
    'tower-bridge':2.54,sydney:2.56,rialto:3.93,
    'ponte-vecchio':2.76,millau:3.61,akashi:2.56,
    forth:2.61,charles:2.76,'stari-most':3.16
  }[bridgeId] ?? 2.6;
  // Auf Millau und der Forth Bridge stehen die Figuren zwischen den Pylonen/Pfeilern,
  // nicht auf deren Fundamenten. Alle anderen stehen mittig auf dem freien Geh-/Fahrweg.
  const figureX=bridgeId==='millau'?1.5:bridgeId==='forth'?3.1:0;
  const figureZ=.48*scale;
  group.scale.setScalar(scale);
  group.position.set(figureX,deckTop,figureZ);
  activeBridgeGroup.add(group);
  group.userData.isScaleFigure=true;
  group.userData.figureScale=scale;

  // Erste Erwachsene: 1,68 m, hinter dem Kind; beide Hände liegen sichtbar auf seinen Schultern.
  const woman = new THREE.Group();
  const paleSkin = new THREE.MeshStandardMaterial({color:'#f0d1bd',roughness:.88});
  const blackHair = new THREE.MeshStandardMaterial({color:'#171516',roughness:.96});
  const fur = new THREE.MeshStandardMaterial({color:'#70452f',roughness:1});
  const furLight = new THREE.MeshStandardMaterial({color:'#986b4a',roughness:1});
  const coatDark = new THREE.MeshStandardMaterial({color:'#342a27',roughness:.95});
  const leggings = new THREE.MeshStandardMaterial({color:'#292a30',roughness:.92});
  const boots = new THREE.MeshStandardMaterial({color:'#241e1c',roughness:.9});
  const glassesMat = new THREE.MeshStandardMaterial({color:'#24272a',metalness:.35,roughness:.42});
  function womanPart(parent,geometry,material,pos,scale=null,rot=null){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(...pos);
    if(scale) mesh.scale.set(...scale);
    if(rot) mesh.rotation.set(...rot);
    mesh.castShadow=false; mesh.receiveShadow=false;
    parent.add(mesh);
    return mesh;
  }
  function addGlasses(parent,y,z){
    for(const x of [-.055,.055]){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.047,.008,6,20),glassesMat);
      ring.position.set(x,y,z); parent.add(ring);
    }
    womanPart(parent,new THREE.BoxGeometry(.025,.012,.012),glassesMat,[0,y,z]);
    womanPart(parent,new THREE.BoxGeometry(.018,.012,.012),glassesMat,[-.112,y,z]);
    womanPart(parent,new THREE.BoxGeometry(.018,.012,.012),glassesMat,[.112,y,z]);
  }
  womanPart(woman,new THREE.BoxGeometry(.20,.12,.32),boots,[-.12,.065,.02]);
  womanPart(woman,new THREE.BoxGeometry(.20,.12,.32),boots,[.12,.065,.02]);
  womanPart(woman,new THREE.CapsuleGeometry(.075,.48,4,8),leggings,[-.12,.36,0]);
  womanPart(woman,new THREE.CapsuleGeometry(.075,.48,4,8),leggings,[.12,.36,0]);
  womanPart(woman,new THREE.CapsuleGeometry(.25,.58,6,12),fur,[0,.91,0],[1,.93,.72]);
  womanPart(woman,new THREE.BoxGeometry(.13,.72,.035),coatDark,[0,.91,.184]);
  for(const side of [-1,1]){
    womanPart(woman,new THREE.CapsuleGeometry(.09,.38,4,8),fur,[side*.29,1.02,0],null,[0,0,-side*.12]);
    for(let i=0;i<7;i++) womanPart(woman,new THREE.SphereGeometry(.055,8,7),furLight,[side*(.235+(i%2)*.025),.58+i*.105,.055],[1,.8,.85]);
  }
  for(let i=0;i<9;i++) womanPart(woman,new THREE.SphereGeometry(.045,8,7),furLight,[-.22+i*.055,.59,.025],[1,.75,.9]);
  womanPart(woman,new THREE.CylinderGeometry(.065,.065,.12,10),paleSkin,[0,1.27,0]);
  womanPart(woman,new THREE.SphereGeometry(.145,16,12),paleSkin,[0,1.46,0]);
  womanPart(woman,new THREE.SphereGeometry(.16,14,12),blackHair,[0,1.55,-.035],[1.02,.72,1]);
  womanPart(woman,new THREE.CapsuleGeometry(.075,.62,5,8),blackHair,[-.145,1.12,-.045],null,[0,0,-.08]);
  womanPart(woman,new THREE.CapsuleGeometry(.075,.62,5,8),blackHair,[.145,1.12,-.045],null,[0,0,.08]);
  womanPart(woman,new THREE.CapsuleGeometry(.12,.52,5,8),blackHair,[0,1.02,-.16]);
  for(const x of [-.052,.052]) womanPart(woman,new THREE.SphereGeometry(.014,8,7),coatDark,[x,1.47,.137]);
  womanPart(woman,new THREE.SphereGeometry(.018,8,7),paleSkin,[0,1.425,.14],[1,.7,.7]);
  addGlasses(woman,1.475,.15);

  // Arme reichen von den Schultern nach vorn; die Hände enden links und rechts auf den Kinderschultern.
  function limbBetween(parent,a,b,radius,material){
    const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), delta=B.clone().sub(A);
    const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(radius,Math.max(.02,delta.length()-radius*2),4,8),material);
    mesh.position.copy(A.add(B).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    parent.add(mesh);
  }
  for(const side of [-1,1]){
    limbBetween(woman,[side*.24,1.18,.02],[side*.31,.91,.24],.075,fur);
    limbBetween(woman,[side*.31,.91,.24],[side*.22,.83,.52],.052,paleSkin);
    womanPart(woman,new THREE.SphereGeometry(.075,10,8),paleSkin,[side*.22,.83,.53]);
  }
  // Direkt hinter dem Kind: Mantel fast am Rücken; Arme reichen nur noch bis zu den Schultern.
  woman.scale.setScalar(scale);
  woman.position.set(figureX,deckTop,figureZ-.53*scale);
  activeBridgeGroup.add(woman);

  // Zweite Frau: ca. 1,75 m, rechts daneben, mit schulterlangem grauem Haar und langem hellblauem Regenmantel.
  const greyWoman=new THREE.Group();
  const greyHair=new THREE.MeshStandardMaterial({color:'#493126',roughness:.94});
  const raincoat=new THREE.MeshStandardMaterial({color:'#9fd5e8',roughness:.82});
  const raincoatDark=new THREE.MeshStandardMaterial({color:'#6baec8',roughness:.86});
  const raincoatTrim=new THREE.MeshStandardMaterial({color:'#d9f1f7',roughness:.78});
  const greyLegs=new THREE.MeshStandardMaterial({color:'#34383c',roughness:.9});
  const greyBoots=new THREE.MeshStandardMaterial({color:'#34383c',roughness:.9});
  womanPart(greyWoman,new THREE.BoxGeometry(.21,.12,.33),greyBoots,[-.12,.065,.02]);
  womanPart(greyWoman,new THREE.BoxGeometry(.21,.12,.33),greyBoots,[.12,.065,.02]);
  womanPart(greyWoman,new THREE.CapsuleGeometry(.078,.48,4,8),greyLegs,[-.12,.35,0]);
  womanPart(greyWoman,new THREE.CapsuleGeometry(.078,.48,4,8),greyLegs,[.12,.35,0]);
  // Mantel reicht fast bis zu den Schuhen.
  womanPart(greyWoman,new THREE.CapsuleGeometry(.27,.88,6,12),raincoat,[0,.77,0],[1,.98,.76]);
  womanPart(greyWoman,new THREE.BoxGeometry(.045,1.25,.035),raincoatDark,[0,.78,.205]);
  womanPart(greyWoman,new THREE.BoxGeometry(.34,.13,.06),raincoatTrim,[0,1.37,.13]);
  for(const side of [-1,1]){
    womanPart(greyWoman,new THREE.CapsuleGeometry(.09,.40,4,8),raincoat,[side*.29,.91,0],null,[0,0,-side*.08]);
    womanPart(greyWoman,new THREE.SphereGeometry(.06,8,7),raincoatDark,[side*.29,.69,.02],[1,1.2,.9]);
  }
  womanPart(greyWoman,new THREE.CylinderGeometry(.065,.065,.12,10),paleSkin,[0,1.38,0]);
  womanPart(greyWoman,new THREE.SphereGeometry(.148,16,12),paleSkin,[0,1.57,0]);
  womanPart(greyWoman,new THREE.SphereGeometry(.17,16,12),greyHair,[0,1.66,-.025],[1.08,.72,1]);
  // Schulterlanger, offen fallender Bob statt Zöpfen oder gebundenen Strähnen.
  womanPart(greyWoman,new THREE.SphereGeometry(.115,14,12),greyHair,[0,1.43,-.105],[1.35,1.35,.72]);
  womanPart(greyWoman,new THREE.SphereGeometry(.105,14,12),greyHair,[-.145,1.43,-.015],[.88,1.45,.82]);
  womanPart(greyWoman,new THREE.SphereGeometry(.105,14,12),greyHair,[.145,1.43,-.015],[.88,1.45,.82]);
  // Stirnfransen liegen oberhalb der Augen; keine dunklen Mantel-Farbflächen im unteren Gesicht.
  womanPart(greyWoman,new THREE.SphereGeometry(.10,12,10),greyHair,[0,1.70,.075],[1.25,.42,.34]);
  const faceEye=new THREE.MeshStandardMaterial({color:'#302a28',roughness:.8});
  for(const x of [-.052,.052]) womanPart(greyWoman,new THREE.SphereGeometry(.012,8,7),faceEye,[x,1.585,.143]);
  womanPart(greyWoman,new THREE.SphereGeometry(.014,8,7),paleSkin,[0,1.545,.151],[1,.7,.7]);
  womanPart(greyWoman,new THREE.BoxGeometry(.035,.009,.008),faceEye,[0,1.505,.148]);
  addGlasses(greyWoman,1.59,.16);
  greyWoman.scale.setScalar(scale);
  greyWoman.position.set(figureX+.92*scale,deckTop,figureZ-.78*scale);
  activeBridgeGroup.add(greyWoman);

}

function buildBridgeModel(bridge) {
  hitTargets.length=0;
  scene.remove(activeBridgeGroup);
  activeBridgeGroup=new THREE.Group();
  scene.add(activeBridgeGroup);
  const gold=new THREE.MeshStandardMaterial({color:'#b58a4d',metalness:.32,roughness:.58});
  const red=new THREE.MeshStandardMaterial({color:'#bd4a32',roughness:.78});
  const steel=new THREE.MeshStandardMaterial({color:'#56636b',metalness:.38,roughness:.62});
  const white=new THREE.MeshStandardMaterial({color:'#d9d4c8',roughness:.92});
  const green=new THREE.MeshStandardMaterial({color:'#5d806c',roughness:.9});
  const id=bridge.id;
  if(id==='puppenbruecke'){
    // Ein flacher, durchgehender Natursteinbogen mit massiven seitlichen Stirnwänden.
    deck(17,3.25,2.25,stone);
    const puppetArchMat=new THREE.MeshStandardMaterial({color:'#77736b',roughness:.97});
    for(const z of [-1.22,1.22]){
      const arch=[];
      for(let i=0;i<=48;i++){
        const x=-8.5+i*17/48;
        const y=.18+1.68*Math.sin(Math.PI*i/48);
        arch.push([x,y,z]);
      }
      tube(arch,.30,puppetArchMat);
      // Steinernes Zwickelmauerwerk oberhalb des Bogens.
      for(let i=0;i<28;i++){
        const x=-8.15+i*.60;
        const y=.18+1.68*Math.sin(Math.PI*((x+8.5)/17));
        const height=Math.max(.12,1.98-y);
        box(.62,height,.25,stone,[x,y+height/2,z]);
      }
    }
    for(const x of [-8.35,8.35]) box(.55,2.25,3.45,darkStone,[x,.88,0]);
    for(const x of [-6.4,-3.2,0,3.2,6.4]) cylinder(.11,.11,.5,paleStone,[x,2.72,0],activeBridgeGroup,12);
    for(const z of [-1.47,1.47]){
      box(17,.22,.2,paleStone,[0,3.05,z]);
      for(let i=0;i<=24;i++)box(.13,.82,.18,stone,[-8.1+i*.675,3.55,z]);
    }
    for(const x of [-8.15,8.15]){box(.45,.95,3.5,paleStone,[x,3.35,0]);box(.7,.18,3.7,darkStone,[x,3.88,0]);}
    const figureXs=[-7.2,-5.15,-3.1,-1.05,1.05,3.1,5.15,7.2];
    data.figures.forEach((item,i)=>createFigure(item,figureXs[i],i%2===0?-1.02:1.02,i));
    const vasePositions=[[-6,1.02],[-2,1.02],[2,-1.02],[6,-1.02]];
    data.vases.forEach((item,i)=>createVase(item,...vasePositions[i]));
  } else if(id==='wallbruecke'){
    // Historische Einfeld-Gewölbebrücke von 1850; seitliche Verbreiterung mit Balkenträgern.
    const wallStone=new THREE.MeshStandardMaterial({color:'#827d70',roughness:.98});
    const wallStoneLight=new THREE.MeshStandardMaterial({color:'#aaa394',roughness:.97});
    const wallConcrete=new THREE.MeshStandardMaterial({color:'#b8b8b0',roughness:.96});
    const wallRoad=new THREE.MeshStandardMaterial({color:'#555958',roughness:.98});
    const L=16.5, archRise=1.42, springY=.25, deckY=2.35;
    box(L,.30,4.0,wallRoad,[0,deckY,0]);
    box(L,.24,4.25,wallConcrete,[0,deckY+.25,0]);
    // Ein durchgehendes, flaches Gewölbe über die gesamte Öffnung.
    for(const z of [-1.52,1.52]){
      const arch=[];
      for(let i=0;i<=64;i++){
        const t=i/64, x=-L/2+t*L;
        arch.push([x,springY+archRise*Math.sin(Math.PI*t),z]);
      }
      tube(arch,.34,wallStone);
      // Steinernes Zwickelmauerwerk füllt den Bereich zwischen Bogenrücken und Fahrbahn.
      for(let i=0;i<32;i++){
        const x=-L/2+.28+i*(L-.56)/31;
        const t=(x+L/2)/L;
        const y=springY+archRise*Math.sin(Math.PI*t);
        const height=Math.max(.08,deckY-.18-y);
        box(.48,height,.28,wallStoneLight,[x,y+height/2,z]);
      }
    }
    // Widerlager an beiden Enden und die späteren seitlichen Balken-Verbreiterungen.
    for(const x of [-L/2+.12,L/2-.12]) box(.55,2.1,4.0,wallStone,[x,1.12,0]);
    for(const z of [-2.02,2.02]){
      box(L,.26,.34,wallConcrete,[0,deckY+.52,z]);
      box(L,.14,.18,wallStoneLight,[0,deckY+.72,z]);
      for(let i=0;i<=24;i++) box(.10,.52,.12,wallStoneLight,[-L/2+i*L/24,deckY+.40,z]);
    }
    for(const z of [-1.82,1.82]) box(L,.46,.24,wallConcrete,[0,deckY-.22,z]);
    // Dezente Fugen markieren die aufbetonierte Fahrbahnplatte.
    for(let i=1;i<12;i++) box(.035,.015,3.8,wallStone,[ -L/2+i*L/12,deckY+.38,0]);
  } else if(id==='marienbruecke'){
    // Neunfeldrige Stahlbeton-Plattenbalkenbrücke mit mehreren Gerbergelenken.
    const concrete=new THREE.MeshStandardMaterial({color:'#a9aaa4',roughness:.96});
    const concreteLight=new THREE.MeshStandardMaterial({color:'#c6c5bb',roughness:.94});
    const asphalt=new THREE.MeshStandardMaterial({color:'#555b5b',roughness:.98});
    const spanLength=2.55, bridgeLength=spanLength*9, deckY=3.0;
    box(bridgeLength,.34,3.65,asphalt,[0,deckY,0]);
    box(bridgeLength,.16,3.82,concreteLight,[0,deckY+.24,0]);
    for(const z of [-1.22,0,1.22]) box(bridgeLength,.78,.28,concrete,[0,deckY-.31,z]);
    for(let i=1;i<=8;i++){
      const x=-bridgeLength/2+i*spanLength;
      box(.52,1.95,3.05,concrete,[x,1.72,0]);
      box(.82,.24,3.5,concreteLight,[x,2.72,0]);
      box(.34,.18,3.35,concrete,[x,2.49,0]);
    }
    for(const x of [-bridgeLength/2-.2,bridgeLength/2+.2]) box(.8,2.45,4.0,concrete,[x,1.9,0]);
    for(let i=1;i<=7;i++){
      const x=-bridgeLength/2+i*(bridgeLength/8);
      box(.055,.025,3.72,darkStone,[x,deckY+.34,0]);
      for(const z of [-1.22,0,1.22]) box(.07,.12,.34,darkStone,[x,deckY-.34,z]);
    }
    for(const z of [-1.78,1.78]){
      box(bridgeLength,.20,.16,concreteLight,[0,deckY+.72,z]);
      box(bridgeLength,.12,.12,concrete,[0,deckY+.88,z]);
      for(let i=0;i<=36;i++) box(.075,.52,.075,concreteLight,[-bridgeLength/2+i*(bridgeLength/36),deckY+.48,z]);
    }
    box(bridgeLength,.025,.035,concreteLight,[0,deckY+.34,0]);
    for(const z of [-1.35,1.35]) box(bridgeLength,.06,.42,concreteLight,[0,deckY+.35,z]);
    for(let i=0;i<7;i++){
      const x=-7.6+i*2.5;
      const head=cylinder(.17,.18,.18,concreteLight,[x,1.78,-1.62],activeBridgeGroup,12);
      head.rotation.x=Math.PI/2;
      for(const eyeX of [x-.055,x+.055]) addMesh(new THREE.SphereGeometry(.018,8,8),darkStone,[eyeX,1.82,-1.73]);
      addMesh(new THREE.SphereGeometry(.035,8,8),darkStone,[x,1.69,-1.73]);
    }
  } else if(id==='golden-gate'){
    suspensionBridge('#c64e35',red,30,6.6,9.6,false,'#c64e35',true);
    // Art-Deco cross-bracing and iconic orange towers.
    for(const x of [-9.6,9.6]){
      for(const z of [-.96,.96]) box(.22,6.6,.22,red,[x,5.45,z]);
      for(const y of [3.25,5.2,7.15,8.0]) box(.22,.2,2.2,red,[x,y,0]);
      tube([[x,3.3,-.96],[x,5.2,.96]],.065,red);
      tube([[x,5.2,-.96],[x,7.15,.96]],.065,red);
      tube([[x,3.3,.96],[x,5.2,-.96]],.065,red);
      tube([[x,5.2,.96],[x,7.15,-.96]],.065,red);
    }
    // Exposed stiffening truss under the roadway, visible from a low camera angle.
    for(const z of [-1.34,1.34]){
      tube([[-14.8,1.72,z],[14.8,1.72,z]],.075,red);
      for(let k=0;k<36;k++){
        const x=-14.4+k*.8, nx=x+.8;
        tube([[x,2.08,z],[nx,1.72,z]],.042,red);
        tube([[x,1.72,z],[nx,2.08,z]],.042,red);
      }
    }
    for(let x=-14.4;x<=14.4;x+=1.6) box(.08,.34,2.7,red,[x,1.82,0]);
  } else if(id==='brooklyn'){
    suspensionBridge('#827c70',stone,18,5.5,5.6,true);
    for(const x of [-5.6,5.6]){
      for(const z of [-1.0,1.0]){
        box(.9,5.8,.85,paleStone,[x,5.15,z]);
        box(1.2,.35,1.15,darkStone,[x,8.05,z]);
        const gothic=[];
        for(let p=0;p<=24;p++){
          const t=p/24;
          const xx=t<.5?-.48+.48*(t*2):.48*(t*2-1);
          const yy=t<.5?6.55+.98*(t*2):7.53-.98*((t-.5)*2);
          gothic.push([x+xx,yy,z]);
        }
        tube(gothic,.105,paleStone);
      }
    }
  } else if(id==='tower-bridge'){
    // Twin neo-Gothic towers, blue bascules, and the high-level walkways.
    const towerBlue=new THREE.MeshStandardMaterial({color:'#315f86',metalness:.28,roughness:.68});
    for(const [x,len] of [[-5.55,6.9],[-1.05,2.1],[1.05,2.1],[5.55,6.9]]){
      box(len,.48,3.25,towerBlue,[x,2.18,0]);
      box(len,.12,3.34,white,[x,2.48,0]);
    }
    for(const x of [-4.65,4.65]){
      // Each tower is a solid, broad masonry structure rather than four isolated posts.
      box(1.95,6.5,3.15,white,[x,5.05,0]);
      box(2.12,.32,3.34,towerBlue,[x,8.46,0]);
      box(1.48,.24,2.75,white,[x,8.72,0]);
      for(const z of [-1.0,1.0]){
        const roof=new THREE.Mesh(new THREE.ConeGeometry(.82,1.15,4),darkStone);
        roof.position.set(x,9.35,z); roof.rotation.y=Math.PI/4; activeBridgeGroup.add(roof);
      }
      // Gothic recessed openings on the visible front and rear faces.
      for(const z of [-1.59,1.59]){
        box(.62,2.5,.035,towerBlue,[x,5.55,z]);
        const arch=new THREE.Mesh(new THREE.TorusGeometry(.31,.075,8,20,Math.PI),darkStone);
        arch.position.set(x,6.8,z); activeBridgeGroup.add(arch);
      }
    }
    // High pedestrian walkways between the towers.
    for(const z of [-1.12,1.12]){
      box(8.7,.32,.72,white,[0,7.35,z]);
      for(let i=0;i<=24;i++) box(.045,.72,.045,towerBlue,[-4.25+i*(8.5/24),7.85,z]);
      box(8.7,.12,.12,towerBlue,[0,8.22,z]);
    }
    // Bascule pivot housings and visible split between the two leaves.
    for(const x of [-1.05,1.05]){
      cylinder(.24,.24,3.5,gold,[x,2.18,0],activeBridgeGroup,20);
      box(.12,.18,3.4,darkStone,[x,2.5,0]);
    }
    railings(18,1.58,2.88,towerBlue);
    // Blue riveted lattice girders beneath both moving leaves.
    for(const side of [-1,1]) for(const z of [-1.48,1.48]){
      const x0=side<0?-8.8:2.1, x1=side<0?-1.15:8.8;
      tube([[x0,1.88,z],[x1,1.88,z]],.105,towerBlue);
      for(let k=0;k<8;k++){
        const x=x0+(x1-x0)*k/8, nx=x0+(x1-x0)*(k+1)/8;
        tube([[x,1.9,z],[nx,2.42,z]],.045,towerBlue);
        tube([[x,2.42,z],[nx,1.9,z]],.045,towerBlue);
      }
    }
  } else if(id==='sydney'){
    deck(18,3.2,2.15,steel);
    const archPts=[];
    for(let i=0;i<=40;i++){const x=-8.5+i*17/40;archPts.push([x,2.8+5.2*Math.sin(Math.PI*i/40),0]);}
    // Deck hangers connect to the two parallel arch trusses.
    for(const z of [-.72,.72]){
      for(let i=0;i<=30;i++){
        const x=-8.2+i*16.4/30,y=2.8+5.2*Math.sin(Math.PI*(i/30));
        tube([[x,2.55,z],[x,y,z]],.045,steel);
      }
    }
    // Parallel arch ribs and transverse bracing make the steel arch read as a truss.
    for(const z of [-.72,.72]){
      const rib=[];
      for(let i=0;i<=40;i++){const x=-8.5+i*17/40;rib.push([x,2.8+5.2*Math.sin(Math.PI*i/40),z]);}
      tube(rib,.12,steel);
      for(let i=2;i<39;i+=3){
        const x=-8.5+i*17/40,y=2.8+5.2*Math.sin(Math.PI*i/40);
        tube([[x,y,z],[x,2.65,z]],.035,steel);
      }
    }
    for(const z of [-1.55,1.55])box(18,.22,.16,steel,[0,3.0,z]);
  } else if(id==='rialto'){
    // Rialto: one broad, high stone arch, stepped ramps and two rows of shops.
    const archMat=new THREE.MeshStandardMaterial({color:'#c7b99b',roughness:.9});
    const archPts=[];
    for(let i=0;i<=48;i++){
      const x=-9+i*18/48;
      archPts.push([x,.25+3.0*Math.sin(Math.PI*i/48),0]);
    }
    tube(archPts,.52,new THREE.MeshStandardMaterial({color:'#8d8170',roughness:.98}));
    // Deck follows the rising and falling profile of the bridge.
    for(let i=0;i<24;i++){
      const x=-8.625+i*.75;
      const y=.25+3.0*Math.sin(Math.PI*((x+9)/18));
      const segment=box(.79,.52,3.65,archMat,[x,y+.42,0]);
      segment.rotation.z=(3.0*Math.PI/18)*Math.cos(Math.PI*((x+9)/18));
    }
    for(const z of [-1.88,1.88]){
      for(let i=0;i<=36;i++){
        const x=-8.8+i*17.6/36;
        const y=.25+3.0*Math.sin(Math.PI*((x+9)/18));
        box(.12,.9,.16,paleStone,[x,y+1.05,z]);
      }
      tube([[-9,1.05,z],[-6,2.8,z],[0,3.65,z],[6,2.8,z],[9,1.05,z]],.12,paleStone);
    }
    // Covered central portico between the two rows of shops.
    for(let x=-4.5;x<=4.5;x+=1.5){
      for(const z of [-.72,.72]) cylinder(.055,.055,1.15,paleStone,[x,3.55,z],activeBridgeGroup,8);
    }
    box(9.8,.14,1.85,paleStone,[0,4.18,0]);
    box(9.8,.12,.12,darkStone,[0,4.28,0]);
    // Distinct shop blocks and pitched roofs along both edges.
    // 24 kleine Ladenmodule: zwölf auf jeder Seite der zentralen Passage.
    for(const x of [-7.2,-6,-4.8,-3.6,-2.4,-1.2,1.2,2.4,3.6,4.8,6,7.2]){
      const y=.25+3.0*Math.sin(Math.PI*((x+9)/18));
      for(const z of [-1.32,1.32]){
        box(1.02,1.28,.72,archMat,[x,y+1.39,z]);
        box(1.08,.12,.78,paleStone,[x,y+2.06,z]);
        box(1.12,.14,.80,darkStone,[x,y+2.05,z]);
        const roof=new THREE.Mesh(new THREE.ConeGeometry(.48,.48,4),darkStone);
        roof.position.set(x,y+2.35,z); roof.rotation.y=Math.PI/4; activeBridgeGroup.add(roof);
        box(.36,.58,.045,steel,[x,y+1.38,z+(z<0?.38:-.38)]);
        for(const wx of [-.32,.32]) box(.055,.54,.055,darkStone,[x+wx,y+1.42,z+(z<0?.40:-.40)]);
      }
    }
  } else if(id==='stari-most' || id==='ponte-vecchio' || id==='charles'){
    const m=id==='stari-most'?white:stone;
    if(id==='charles'){
      deck(18,3.2,2.35,m);
      const archMat=new THREE.MeshStandardMaterial({color:'#827d72',roughness:.98});
      const span=18/16;
      for(let a=0;a<16;a++){
        const x0=-9+a*span,x1=x0+span;
        for(const z of [-1.08,1.08]){
          const pts=[];
          for(let k=0;k<=8;k++){
            const t=k/8,x=x0+t*span;
            pts.push([x,.20+.82*Math.sin(Math.PI*t),z]);
          }
          tube(pts,.16,archMat);
        }
        if(a<15){
          const px=x1;
          box(.34,1.75,2.7,darkStone,[px,1.0,0]);
          box(.48,.22,2.95,paleStone,[px,1.93,0]);
        }
      }
      for(const z of [-1.48,1.48]){
        box(18,.22,.18,paleStone,[0,3.02,z]);
        for(let k=0;k<=36;k++) box(.10,.48,.12,darkStone,[-8.8+k*.49,3.35,z]);
      }
    } else if(id==='ponte-vecchio'){
      deck(18,3.2,2.35,m);
      const archMat=new THREE.MeshStandardMaterial({color:'#756d61',roughness:.98});
      for(let a=0;a<3;a++){
        const x0=-9+a*6,x1=x0+6;
        for(const z of [-1.08,1.08]){
          const pts=[];
          for(let k=0;k<=24;k++){
            const t=k/24;pts.push([x0+t*6,.18+1.48*Math.sin(Math.PI*t),z]);
          }
          tube(pts,.28,archMat);
        }
        if(a<2){box(.72,2.05,3.0,darkStone,[x1,1.0,0]);box(.95,.22,3.2,paleStone,[x1,2.05,0]);}
      }
      railings(18,1.4,3.05,darkStone);
    } else {
      // Stari Most: a single elegant humpbacked arch with a roadway that rises to its crown.
      for(const z of [-1.08,1.08]){
        const arch=[];
        for(let k=0;k<=48;k++){
          const t=k/48,x=-9+18*t;
          arch.push([x,.18+2.42*Math.sin(Math.PI*t),z]);
        }
        tube(arch,.30,new THREE.MeshStandardMaterial({color:'#aaa99e',roughness:.96}));
      }
      for(let k=0;k<24;k++){
        const x=-8.625+k*.75;
        const y=2.35+.55*(1-Math.abs(x)/9);
        const slab=box(.79,.52,3.2,white,[x,y,0]);
        slab.rotation.z=-.0611*Math.sign(x);
      }
      for(const z of [-1.62,1.62]){
        for(let k=0;k<24;k++){
          const x=-8.625+k*.75, y=2.35+.55*(1-Math.abs(x)/9);
          box(.78,.76,.22,white,[x,y+.55,z]);
        }
      }
      tube([[-9,3.15,-1.62],[-4.5,3.48,-1.62],[0,3.70,-1.62],[4.5,3.48,-1.62],[9,3.15,-1.62]],.11,white);
      tube([[-9,3.15,1.62],[-4.5,3.48,1.62],[0,3.70,1.62],[4.5,3.48,1.62],[9,3.15,1.62]],.11,white);
    }
    if(id==='ponte-vecchio'){
      for(const x of [-6,-3,3,6])for(const z of [-.75,.75]){
        box(1.05,1.25,1.1,paleStone,[x,3.8,z]);
        const roof=new THREE.Mesh(new THREE.ConeGeometry(.85,.55,4),darkStone);roof.position.set(x,4.7,z);activeBridgeGroup.add(roof);
      }
    }
    if(id==='charles'){
      // A sequence of small Baroque-inspired sculptural groups on both parapets.
      // The real bridge carries 30 statues/groups; these silhouettes suggest
      // the rhythm, plinths and multi-figure compositions without claiming
      // to be exact replicas of each original sculpture.
      const robeMat=new THREE.MeshStandardMaterial({color:'#d7d0c2',roughness:.94});
      const shadowStone=new THREE.MeshStandardMaterial({color:'#8b857a',roughness:.96});
      function addSaintFigure(x,z,scale=1,variant=0){
        const y=2.94;
        box(.62*scale,.24*scale,.58*scale,darkStone,[x,y+.12*scale,z]);
        box(.48*scale,.48*scale,.44*scale,paleStone,[x,y+.48*scale,z]);
        // Long robe, shoulders and head create a readable human silhouette.
        cylinder(.20*scale,.34*scale,.88*scale,robeMat,[x,y+1.12*scale,z],activeBridgeGroup,12);
        cylinder(.23*scale,.17*scale,.22*scale,robeMat,[x,y+1.62*scale,z],activeBridgeGroup,12);
        addMesh(new THREE.SphereGeometry(.145*scale,12,10),paleStone,[x,y+1.84*scale,z]);
        // Arms are angled differently to suggest blessing, prayer or a held attribute.
        const armY=y+1.43*scale;
        const armOffset=variant%3===0?.34:.27;
        tube([[x-armOffset*scale,armY,z],[x-(variant%2?.5:.38)*scale,armY+(variant%2?.25:.05)*scale,z]],.065*scale,robeMat);
        tube([[x+armOffset*scale,armY,z],[x+(variant%3===1?.5:.38)*scale,armY+(variant%3===1?.28:.03)*scale,z]],.065*scale,robeMat);
        if(variant%4===0){
          // A slim cross/staff as a distinguishing vertical attribute.
          cylinder(.035*scale,.035*scale,.82*scale,gold,[x+.38*scale,y+2.0*scale,z],activeBridgeGroup,8);
          box(.42*scale,.055*scale,.055*scale,gold,[x+.38*scale,y+2.08*scale,z]);
        }
        if(variant%4===1){
          // Halo ring, seen clearly from the oblique orbit.
          const halo=new THREE.Mesh(new THREE.TorusGeometry(.22*scale,.035*scale,6,20),gold);
          halo.position.set(x,y+1.92*scale,z);activeBridgeGroup.add(halo);
        }
      }
      const stations=[-8.05,-6.65,-5.25,-3.85,-2.45,-1.05,.35,1.75,3.15,4.55,5.95,7.35];
      stations.forEach((x,i)=>{
        for(const side of [-1,1]){
          const z=side*1.78;
          const groupSize=(i===2||i===7||i===10)?2:1;
          const baseX=x-(groupSize-1)*.17;
          for(let j=0;j<groupSize;j++) addSaintFigure(baseX+j*.34,z+(j%2)*.08,.72+(j%2)*.04,i+j);
          // A few groups have a small secondary figure at the front of the plinth.
          if(i===4||i===9){
            cylinder(.11,.17,.34,shadowStone,[x,3.14,z+side*.24],activeBridgeGroup,10);
            addMesh(new THREE.SphereGeometry(.09,10,8),paleStone,[x,3.38,z+side*.24]);
          }
        }
      });
      // Emphasise the famous St John of Nepomuk group with a bronze-toned base,
      // a larger saint and a small star halo, while keeping it stylised.
      const nepomukX=.35;
      box(.78,.28,.7,gold,[nepomukX,3.08,-1.82]);
      addSaintFigure(nepomukX,-1.82,1.02,4);
      for(let k=0;k<5;k++){
        const a=k*Math.PI*2/5;
        const star=addMesh(new THREE.SphereGeometry(.055,8,6),gold,[nepomukX+Math.cos(a)*.38,4.98,-1.82+Math.sin(a)*.12]);
      }
    }

  } else if(id==='millau'){
    deck(20,3.2,3.2,steel);
    for(const x of [-9,-6,-3,0,3,6,9]){
      const h=x===0?8.5:x===-3||x===3?7.2:x===-6||x===6?6.4:5.8;
      box(.42,h,.42,white,[x,h/2+3.45,0]);
      for(const z of [-1.1,1.1])tube([[x,3.5,z],[x,3.5+h,z]],.055,white);
      for(const side of [-1,1])for(let k=0;k<4;k++){
        const endX=x+(side*(.6+k*.32));
        tube([[x,3.5+h-k*.25,0],[endX,3.5,0]],.025,steel);
      }
    }
    railings(20,1.55,3.9,steel);
  } else if(id==='akashi'){
    suspensionBridge('#d9e0e4',white,20,7.6,6.2);
    for(const x of [-6.2,6.2])for(const z of [-.95,.95]){
      box(.38,7.8,.35,steel,[x,6.25,z]);
      box(1.0,.22,2.2,steel,[x,10.2,0]);
    }
  } else if(id==='forth'){
    // Three double-cantilever towers standing on massive granite foundations.
    deck(20,3.2,2.2,red);
    const towerXs=[-6.2,0,6.2];
    for(const x of towerXs){
      for(const dx of [-.48,.48]) for(const z of [-1.05,1.05]){
        box(.82,2.35,.82,darkStone,[x+dx,1.18,z]);
        box(.9,.18,.9,paleStone,[x+dx,2.42,z]);
        tube([[x+dx,2.55,z],[x+dx*.78,10.0,z*.82]],.19,red);
      }
      for(const z of [-1.05,1.05]){
        tube([[x-.38,3.0,z],[x+.38,9.8,z]],.105,red);
        tube([[x+.38,3.0,z],[x-.38,9.8,z]],.105,red);
        box(1.15,.28,.22,red,[x,10.0,z]);
        for(const side of [-1,1]){
          const tip=x+side*2.45;
          tube([[x,9.65,z],[tip,4.15,z]],.17,red);
          tube([[x,3.05,z],[tip,2.85,z]],.13,red);
          for(let k=0;k<6;k++){
            const t0=k/6,t1=(k+1)/6, xa=x+side*2.45*t0, xb=x+side*2.45*t1;
            const topA=9.65-(9.65-4.15)*t0, topB=9.65-(9.65-4.15)*t1;
            const botA=3.05-.20*t0, botB=3.05-.20*t1;
            tube([[xa,topA,z],[xb,topB,z]],.085,red);
            tube([[xa,botA,z],[xb,botB,z]],.075,red);
            tube([[xa,botA,z],[xb,topB,z]],.09,red);
            if(k%2===0) tube([[xa,topA,z],[xb,botB,z]],.075,red);
          }
        }
      }
      box(1.35,.3,2.9,red,[x,10.18,0]);
    }
    // Deep lattice side girders below the railway deck: continuous upper/lower chords,
    // verticals and alternating diagonals form the characteristic dense steel web.
    const trussTop=1.88,trussBottom=-1.28,trussZ=1.58;
    for(const z of [-trussZ,trussZ]){
      tube([[-10,trussTop,z],[10,trussTop,z]],.16,red);
      tube([[-10,trussBottom,z],[10,trussBottom,z]],.16,red);
      for(let k=0;k<20;k++){
        const x=-10+k,nx=x+1;
        tube([[x,trussBottom,z],[x,trussTop,z]],.09,red);
        tube([[x,trussBottom,z],[nx,trussTop,z]],.105,red);
        tube([[x,trussTop,z],[nx,trussBottom,z]],.105,red);
      }
    }
    // Cross-girders and diagonal cross-bracing connect both deep side trusses underneath.
    for(let k=0;k<=20;k+=2){
      const x=-10+k;
      tube([[x,trussBottom,-trussZ],[x,trussBottom,trussZ]],.10,red);
      tube([[x,trussTop,-trussZ],[x,trussTop,trussZ]],.085,red);
      tube([[x,trussBottom,-trussZ],[x,trussTop,trussZ]],.07,red);
      tube([[x,trussBottom,trussZ],[x,trussTop,-trussZ]],.07,red);
    }
    // Suspended spans between cantilever arms are lattice trusses as well.
    for(const left of [-3.75,2.45]){
      const right=left+1.3;
      for(const z of [-1.05,1.05]){
        tube([[left,3.05,z],[right,3.05,z]],.10,red);
        tube([[left,3.85,z],[right,3.85,z]],.10,red);
        for(let k=0;k<5;k++){
          const x=left+k*.26,nx=x+.26;
          tube([[x,3.05,z],[nx,3.85,z]],.075,red);
          tube([[x,3.85,z],[nx,3.05,z]],.075,red);
        }
      }
    }
    railings(20,1.5,2.95,red);
  }

  // Additional silhouette and structural details for the bridges that still
  // needed a stronger visual identity (Tower Bridge, Golden Gate and Rialto
  // already have their own more developed geometry above).
  if(id==='brooklyn'){
    for(const x of [-5.6,5.6]){
      for(const z of [-1.05,1.05]){
        box(1.05,.28,1.0,darkStone,[x,2.55,z]);
        for(let y=3.0;y<7.2;y+=.85) tube([[x-.42,y,z],[x+.42,y+.62,z]],.055,stone);
      }
    }
    for(const x of [-9.2,9.2]){
      box(1.8,1.4,3.8,darkStone,[x,1.55,0]);
      box(2.0,.22,4.0,paleStone,[x,2.35,0]);
    }
    box(18,.16,.18,paleStone,[0,3.28,-1.62]);
    box(18,.16,.18,paleStone,[0,3.28,1.62]);
  }
  if(id==='sydney'){
    for(const z of [-.72,.72]){
      for(let i=3;i<38;i+=3){
        const x=-8.5+i*17/40, y=2.8+5.2*Math.sin(Math.PI*i/40);
        const nextX=x+.42, nextY=2.8+5.2*Math.sin(Math.PI*((i+2)/40));
        tube([[x,y,z],[nextX, nextY,z]],.045,steel);
        tube([[x,2.7,z],[nextX,nextY,z]],.035,steel);
      }
    }
    // Granite-faced portal pylons at the arch springings.
    for(const x of [-8.45,8.45]) for(const z of [-1.25,1.25]){
      box(.95,2.65,.78,paleStone,[x,1.55,z]);
      box(1.08,.18,.9,darkStone,[x,2.92,z]);
    }
  }
  if(id==='ponte-vecchio'){
    // Vasari Corridor: a raised, enclosed passage along the upper side of the shops.
    box(15.8,.48,.62,stone,[0,5.35,-1.23]);
    box(15.8,.16,.72,darkStone,[0,5.68,-1.23]);
    for(let x=-7.4;x<=7.4;x+=.8){
      box(.46,.42,.045,paleStone,[x,5.36,-.89]);
      box(.06,.48,.055,darkStone,[x-.25,5.36,-.86]);
      box(.06,.48,.055,darkStone,[x+.25,5.36,-.86]);
    }
    // More continuous shop frontage, windows and the characteristic central tower.
    for(const x of [-7.2,-5.0,-2.8,2.8,5.0,7.2]){
      for(const z of [-1.0,1.0]){
        box(.62,.68,.055,darkStone,[x,4.0,z<0?-.51:.51]);
        box(.08,.72,.07,paleStone,[x-.37,4.0,z<0?-.54:.54]);
        box(.08,.72,.07,paleStone,[x+.37,4.0,z<0?-.54:.54]);
        box(.88,.12,.08,gold,[x,4.48,z<0?-.53:.53]);
      }
    }
    box(1.15,3.0,1.25,stone,[0,4.0,0]);
    box(1.3,.25,1.4,darkStone,[0,5.55,0]);
    const towerRoof=new THREE.Mesh(new THREE.ConeGeometry(.9,1.25,4),darkStone);
    towerRoof.position.set(0,6.25,0);towerRoof.rotation.y=Math.PI/4;activeBridgeGroup.add(towerRoof);
  }
  if(id==='millau'){
    for(const x of [-9,-6,-3,0,3,6,9]){
      const h=x===0?8.5:x===-3||x===3?7.2:x===-6||x===6?6.4:5.8;
      for(const side of [-1,1]) for(let k=0;k<5;k++){
        const endX=x+side*(1.0+k*.45);
        tube([[x,3.5+h,side*.18],[endX,3.5,side*1.35]],.035,white);
      }
      box(.9,.18,.65,white,[x,3.45+h,0]);
    }
  }
  if(id==='akashi'){
    // Deep stiffening truss below the roadway and cross-bracing in the towers.
    for(const z of [-1.25,1.25]){
      box(20,.22,.18,steel,[0,1.65,z]);
      for(let i=0;i<20;i++){
        const x=-9.5+i;
        tube([[x,1.72,z],[x+.5,2.1,z]],.045,steel);
        tube([[x,2.1,z],[x+.5,1.72,z]],.045,steel);
      }
    }
    for(const x of [-6.2,6.2]){
      for(const y of [4.1,6.0,7.9,9.8]){
        box(.5,.14,2.15,steel,[x,y,0]);
      }
      for(const z of [-.9,.9]){
        tube([[x,3.0,z],[x,9.5,-z]],.045,white);
        tube([[x,9.5,z],[x,3.0,-z]],.045,white);
      }
      box(1.4,1.1,2.6,darkStone,[x*1.55,.55,0]);
    }
  }
  // Former simplified Forth truss detail removed; the cantilever lattice is built in the main model.
  if(id==='charles'){
    for(const x of [-7,-4,-1,2,5,8]){
      box(.72,1.05,.72,stone,[x,3.55,0]);
      box(.82,.14,.82,paleStone,[x,4.12,0]);
      cylinder(.08,.08,.72,gold,[x+.55,4.0,0],activeBridgeGroup,8);
      const lamp=new THREE.Mesh(new THREE.SphereGeometry(.14,10,8),gold);
      lamp.position.set(x+.55,4.42,0);activeBridgeGroup.add(lamp);
    }
    for(const z of [-1.48,1.48]){
      box(18,.28,.18,paleStone,[0,3.25,z]);
      for(let i=0;i<18;i++) box(.12,.22,.2,darkStone,[-8.5+i,3.48,z]);
    }
  }
  if(id==='stari-most'){
    // Separate pale coping stones and paving slabs follow the humpbacked deck profile.
    for(const z of [-1.62,1.62]){
      for(let i=0;i<=24;i++){
        const x=-8.8+i*17.6/24;
        const y=2.35+.55*(1-Math.abs(x)/9);
        box(.55,.18,.28,paleStone,[x,y+1.02,z]);
      }
    }
    for(let i=0;i<24;i++){
      const x=-8.625+i*.75;
      const y=2.35+.55*(1-Math.abs(x)/9);
      box(.68,.09,3.05,paleStone,[x,y+.29,0]);
    }
  }


  // Fine construction details: road joints, deck edges, clocks, lights and
  // bridge-specific steel or masonry members. Kept lightweight for mobile.
  const roadY={
    'golden-gate':2.57,'brooklyn':2.57,'tower-bridge':2.58,
    'sydney':2.57,'millau':3.63,'akashi':2.57,'forth':2.62
  };
  if(roadY[id]){
    const y=roadY[id];
    const roadLength=id==='golden-gate'?30:18;
    box(roadLength,.055,.10,id==='golden-gate'?red:darkStone,[0,y,-1.34]);
    box(roadLength,.055,.10,id==='golden-gate'?red:darkStone,[0,y,1.34]);
    const jointCount=id==='golden-gate'?30:18;
    for(let i=0;i<jointCount;i++){
      const x=-roadLength/2+.5+i*(roadLength/jointCount);
      box(.48,.025,.075,paleStone,[x,y+.035,0]);
      if(i%2===0){
        box(.08,.025,.09,paleStone,[x,y+.035,-.72]);
        box(.08,.025,.09,paleStone,[x,y+.035,.72]);
      }
    }
  }
  if(id==='golden-gate'){
    // More recognisable Art-Deco tower caps, inset panels and cross-bracing.
    for(const x of [-9.6,9.6]){
      for(const z of [-.97,.97]){
        box(.3,.34,.38,red,[x,8.85,z]);
        box(.38,.12,.46,red,[x,9.08,z]);
      }
      for(const y of [4.0,5.0,6.0,7.0]){
        for(const z of [-.98,.98]) box(.055,.48,.045,paleStone,[x+.13,y,z]);
      }
      for(const side of [-1,1]){
        tube([[x,3.35,side*.95],[x,7.7,-side*.95]],.045,red);
        tube([[x,7.7,side*.95],[x,3.35,-side*.95]],.045,red);
      }
    }
  }
  if(id==='tower-bridge'){
    // Large clock faces on the two tower fronts, with simple hands and bezels.
    for(const x of [-4.65,4.65]) for(const z of [-1.62,1.62]){
      const face=cylinder(.47,.47,.055,paleStone,[x,6.15,z],activeBridgeGroup,32);
      face.rotation.x=Math.PI/2;
      const rim=cylinder(.53,.53,.065,gold,[x,6.15,z+(z>0?.04:-.04)],activeBridgeGroup,32);
      rim.rotation.x=Math.PI/2;
      box(.045,.31,.035,darkStone,[x,6.23,z+(z>0?.09:-.09)]);
      box(.25,.045,.035,darkStone,[x+.1,6.08,z+(z>0?.09:-.09)]);
    }
    for(const x of [-8.9,8.9]){
      box(.42,1.25,.42,darkStone,[x,3.15,0]);
      box(.56,.14,.56,gold,[x,3.83,0]);
    }
    for(const z of [-1.45,1.45]){
      for(let i=0;i<9;i++) box(.07,.08,.07,gold,[-4.0+i,2.88,z]);
    }
  }
  if(id==='brooklyn'){
    // Stone tower bands and the paired pointed-arch silhouette.
    for(const x of [-5.6,5.6]){
      for(const y of [3.2,4.9,6.6,7.9]){
        box(2.0,.16,2.05,paleStone,[x,y,0]);
      }
      for(const z of [-.44,.44]){
        const arch=new THREE.TorusGeometry(.42,.075,8,24,Math.PI);
        const trim=addMesh(arch,paleStone,[x,7.15,z]);
        trim.rotation.x=Math.PI/2;
      }
    }
  }
  if(id==='sydney'){
    // Cross-lattice between the parallel arch ribs and substantial arch shoes.
    for(const z of [-.72,.72]){
      for(let i=4;i<37;i+=4){
        const x1=-8.5+i*17/40, x2=-8.5+(i+4)*17/40;
        const y1=2.8+5.2*Math.sin(Math.PI*i/40);
        const y2=2.8+5.2*Math.sin(Math.PI*(i+4)/40);
        tube([[x1,y1,z],[x2,y2-.55,z]],.045,steel);
        tube([[x1,y1-.55,z],[x2,y2,z]],.045,steel);
      }
    }
    for(const x of [-8.45,8.45]){
      for(const z of [-.8,.8]){
        box(.85,.32,.5,darkStone,[x,2.68,z]);
        box(.95,.12,.62,steel,[x,2.48,z]);
      }
    }
  }
  if(id==='ponte-vecchio'){
    // Individual roof ridges, chimney stacks and masonry shop divisions.
    for(const x of [-7.2,-5,-2.8,2.8,5,7.2]){
      for(const z of [-1,1]){
        box(.10,1.5,.12,darkStone,[x+.78,4.2,z]);
        box(.22,.32,.22,stone,[x+.78,5.05,z]);
      }
    }
    for(const x of [-8,-4,4,8]) box(.12,1.45,2.2,darkStone,[x,4.0,0]);
  }
  if(id==='millau'){
    // Pylon crossheads, pier caps and a continuous underside girder.
    box(20,.34,.42,darkStone,[0,3.0,0]);
    for(const x of [-9,-6,-3,0,3,6,9]){
      const h=x===0?8.5:x===-3||x===3?7.2:x===-6||x===6?6.4:5.8;
      box(.72,.3,.85,white,[x,3.42+h,0]);
      box(.18,.22,3.5,steel,[x,3.85,0]);
    }
    for(const z of [-1.62,1.62]) box(20,.38,.16,white,[0,3.72,z]);
  }
  if(id==='akashi'){
    // Tower crossheads and paired cable anchor blocks at both ends.
    for(const x of [-6.2,6.2]){
      box(1.45,.42,2.7,steel,[x,10.35,0]);
      for(const z of [-.95,.95]){
        box(.56,.36,.48,white,[x,10.75,z]);
        for(let y=4.0;y<9.5;y+=1.1) box(.09,.12,2.0,paleStone,[x,y,0]);
      }
    }
    for(const z of [-1.2,1.2]){
      tube([[-9.8,3.05,z],[-6.2,10.2,z],[0,4.05,z],[6.2,10.2,z],[9.8,3.05,z]],.045,steel);
    }
  }
  // Former simplified Forth gusset block removed; gussets are integrated in the main model.
  if(id==='charles'){
    // More pronounced balustrade caps and plinths below the statues.
    for(const z of [-1.48,1.48]){
      box(18,.16,.28,stone,[0,3.55,z]);
      for(let i=0;i<=28;i++) box(.10,.52,.12,paleStone,[-8.8+i*.63,3.75,z]);
    }
  }
  if(id==='stari-most'){
    // Distinct pale stone parapets and individual paving slabs on the crest.
    for(let i=0;i<24;i++){
      const x=-8.7+i*.75;
      const y=2.65+.08*Math.cos((x/9)*Math.PI);
      box(.68,.09,3.2,paleStone,[x,y,0]);
    }
    for(const z of [-1.7,1.7]){
      tube([[-8.8,3.35,z],[-4.5,3.7,z],[0,3.82,z],[4.5,3.7,z],[8.8,3.35,z]],.11,white);
      for(let x=-8.5;x<=8.5;x+=.65){
        const y=3.30+.48*(1-Math.abs(x)/9);
        box(.12,.52,.16,paleStone,[x,y,z]);
      }
    }
    // Stone parapet end blocks and visible voussoir-like joints along the arch.
    for(const x of [-8.7,8.7]) box(.65,1.35,3.5,darkStone,[x,2.25,0]);
  }
  if(id==='puppenbruecke'){
    // Stone joints and decorative corner posts make the small bridge less slab-like.
    for(const x of [-7.0,-3.5,0,3.5,7.0]){
      for(const z of [-1.62,1.62]){
        box(.22,.42,.24,darkStone,[x,2.75,z]);
        cylinder(.17,.17,.12,gold,[x,3.02,z],activeBridgeGroup,12);
      }
    }
    for(let x=-7.5;x<=7.5;x+=1.5){
      box(.045,.7,3.2,paleStone,[x,.75,0]);
    }
  }

  // Auf jeder Brücke dieselbe ca. 1,20 m große Kinderfigur als Maßstabsvergleich.
  addScaleChild(id);

  // Geometry is authored in a consistent viewing scale. Applying real-world
  // ratios to these schematic meshes flattened short bridges such as Puppenbrücke.
  activeBridgeGroup.scale.set(1,1,1);
}


// Stylised, deliberately non-photorealistic figures on plinths.
const hitTargets = [];
function createFigure(item, x, z, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  activeBridgeGroup.add(group);
  const base = box(0.82,0.48,0.82,darkStone,[0,3.05,0],group);
  box(0.68,0.12,0.68,paleStone,[0,3.34,0],group);
  cylinder(0.23,0.29,0.52,paleStone,[0,3.68,0],group);
  const torso = addMesh(new THREE.SphereGeometry(0.31,18,14),paleStone,[0,4.2,0],group);
  torso.scale.set(0.9,1.3,0.65);
  const head = addMesh(new THREE.SphereGeometry(0.19,20,16),paleStone,[0,4.72,0],group);
  // More sculptural anatomy: neck, nose, hair mass and flowing robe folds.
  cylinder(0.105,0.12,0.18,paleStone,[0,4.55,0],group,12);
  const nose=addMesh(new THREE.ConeGeometry(0.055,0.16,8),paleStone,[0,4.71,0.18],group);nose.rotation.x=Math.PI/2;
  const hair=addMesh(new THREE.SphereGeometry(0.205,16,12),darkStone,[0,4.82,-0.045],group);hair.scale.set(1.05,.72,.72);
  for(let f=0;f<5;f++){
    const fold= new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-.2+f*.1,4.48,.13),
      new THREE.Vector3(-.15+f*.08,4.12,.19),
      new THREE.Vector3(-.23+f*.12,3.72,.17),
      new THREE.Vector3(-.28+f*.14,3.48,.12)
    ]),18,.018,6,false),darkStone);
    fold.castShadow=true;group.add(fold);
  }
  // Individual silhouettes and attributes distinguish the eight allegories.
  const gold = new THREE.MeshStandardMaterial({color:'#b99a5c',metalness:.48,roughness:.48});
  if(index===0){ // Freiheit: crown and cat
    cylinder(.22,.2,.12,gold,[0,4.98,0],group,8);
    const cat=addMesh(new THREE.SphereGeometry(.15,12,10),darkStone,[.34,3.62,.12],group);cat.scale.set(1,.8,.75);
    addMesh(new THREE.SphereGeometry(.07,10,8),darkStone,[.34,3.78,.12],group);
  } else if(index===1){ // Merkur: winged helmet and staff
    const w1=addMesh(new THREE.ConeGeometry(.11,.42,8),paleStone,[-.22,5.02,0],group);w1.rotation.z=Math.PI/2;
    const w2=addMesh(new THREE.ConeGeometry(.11,.42,8),paleStone,[.22,5.02,0],group);w2.rotation.z=-Math.PI/2;
    cylinder(.035,.035,1.05,gold,[.48,4.25,0],group,8);addMesh(new THREE.TorusGeometry(.13,.025,6,12),gold,[.48,4.67,0],group);
    const purse=addMesh(new THREE.SphereGeometry(.12,12,10),gold,[-.42,4.0,.16],group);purse.scale.set(.8,1.2,.7);
    const parcel=box(.34,.32,.28,darkStone,[.42,3.72,-.12],group);
  } else if(index===2){ // Frieden: olive branch
    const branch=cylinder(.025,.035,.9,paleStone,[-.48,4.42,0],group,8);branch.rotation.z=-.65;
    const sheaf=cylinder(.11,.18,.52,darkStone,[.38,3.62,.08],group,10);sheaf.rotation.z=-.2;
    for(let n=0;n<5;n++){const grain=cylinder(.018,.018,.5,paleStone,[.28+n*.05,3.95,.08],group,6);grain.rotation.z=-.12+n*.06;}
    for(let k=0;k<4;k++){const leaf=addMesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshStandardMaterial({color:'#788b69'}),[-.48+(k%2)*.13,4.2+k*.14,.04],group);leaf.scale.set(1.7,.55,.5);}
  } else if(index===3){ // Neptun: trident
    cylinder(.035,.035,1.25,metalMat,[.48,4.55,0],group,8);
    for(const dx of [-.16,0,.16]){const tine=cylinder(.025,.025,.38,metalMat,[.48+dx,5.28,0],group,8);tine.rotation.z=dx===0?0:dx<0?-.3:.3;}
  } else if(index===4){ // Eintracht: paired figures
    // Fasces (bundle of rods) and two small dolphin-like companions.
    for(let n=0;n<5;n++){const rod=cylinder(.018,.018,.72,gold,[.42+(n-2)*.045,4.02,.1],group,6);rod.rotation.z=-.16;}
    for(const dx of [-.42,.42]){
      const dolphin=addMesh(new THREE.SphereGeometry(.12,12,8),paleStone,[dx,3.72,.12],group);
      dolphin.scale.set(1.7,.55,.65);
      const tail=addMesh(new THREE.ConeGeometry(.07,.2,8),paleStone,[dx+(dx<0?-.18:.18),3.78,.12],group);
      tail.rotation.z=dx<0?-.7:.7;
    }
  } else if(index===5){ // Bürgertugend: helmet and shield
    const helmet=cylinder(.2,.22,.18,darkStone,[0,4.95,0],group,8);
    const crest=addMesh(new THREE.ConeGeometry(.08,.38,10),gold,[0,5.19,0],group);crest.rotation.z=Math.PI;
    const cuirass=addMesh(new THREE.SphereGeometry(.32,16,12),gold,[0,4.25,.16],group);cuirass.scale.set(1,.82,.48);
    const shield=addMesh(new THREE.SphereGeometry(.28,16,12),gold,[.43,4.05,.1],group);shield.scale.set(.72,1.15,.28);
  } else if(index===6){ // Klugheit: mirror and serpent
    cylinder(.19,.19,.055,gold,[-.45,4.55,0],group,24);cylinder(.035,.035,.5,darkStone,[-.45,4.25,0],group,8);
    const snake=addMesh(new THREE.TorusGeometry(.13,.035,8,18),gold,[.35,3.92,.12],group);snake.rotation.x=Math.PI/2;
    const snakeHead=addMesh(new THREE.SphereGeometry(.055,8,8),gold,[.35,4.08,.12],group);
  }
  if(index===7){ // Trave: river god with spring urn, paddle and reeds
    const urn=addMesh(new THREE.SphereGeometry(.28,14,10),darkStone,[.42,3.68,0],group);urn.scale.set(1,.8,.85);
    const paddle=cylinder(.035,.035,1.15,darkStone,[-.48,4.22,0],group,8);paddle.rotation.z=-.12;
    const blade=addMesh(new THREE.SphereGeometry(.14,10,8),paleStone,[-.55,4.82,0],group);blade.scale.set(.55,1.6,.35);
    const shell=addMesh(new THREE.SphereGeometry(.18,12,8),darkStone,[0,4.98,0],group);shell.scale.set(1,.55,.8);
    const reed=cylinder(.018,.018,.8,new THREE.MeshStandardMaterial({color:'#788b69'}),[.48,4.15,.12],group,6);reed.rotation.z=-.22;
  }
  if(index===0){const crown = cylinder(0.18,0.2,0.14,gold,[0,4.92,0],group,10);for(let c=0;c<5;c++){const point=addMesh(new THREE.ConeGeometry(.035,.16,6),gold,[-.14+c*.07,5.06,0],group);}}
  if(index===7){ // Trave: beard and flowing water from the urn
    const beard=addMesh(new THREE.ConeGeometry(.13,.38,10),paleStone,[0,4.42,.12],group);beard.rotation.x=-.12;
    const waterFlow=cylinder(.035,.075,.34,waterMat,[.42,3.38,.22],group,10);
  }
  const armL = addMesh(new THREE.CapsuleGeometry(0.075,0.48,4,8),paleStone,[-0.34,4.22,0],group); armL.rotation.z=-0.42;
  const armR = addMesh(new THREE.CapsuleGeometry(0.075,0.48,4,8),paleStone,[0.34,4.22,0],group); armR.rotation.z=0.42;
  group.traverse(o => { if(o.isMesh){o.userData.item=item;hitTargets.push(o);} });
  group.userData.item=item;
  return group;
}
function createVase(item,x,z) {
  const group = new THREE.Group(); group.position.set(x,0,z); activeBridgeGroup.add(group);
  box(0.72,0.42,0.72,darkStone,[0,3.0,0],group);
  cylinder(0.24,0.3,0.18,paleStone,[0,3.3,0],group);
  cylinder(0.34,0.2,0.58,paleStone,[0,3.68,0],group);
  cylinder(0.4,0.4,0.12,paleStone,[0,4.02,0],group);
  cylinder(0.25,0.34,0.16,paleStone,[0,4.15,0],group);
  group.traverse(o => { if(o.isMesh){o.userData.item=item;hitTargets.push(o);} });
  group.userData.item=item;
}
function createFallbackItems(){
  const names = [
    ['statue_freiheit','Freiheit','allegory','Weibliche Allegorie mit Krone und einer Katze zu ihren Füßen.'],
    ['statue_merkur','Merkur','deity','Der römische Gott des Handels.'],
    ['statue_frieden','Frieden','allegory','Allegorie des Friedens.'],
    ['statue_neptun','Neptun','deity','Der römische Meeres- und Flussgott.'],
    ['statue_eintracht','Eintracht','allegory','Allegorie des Zusammenhalts.'],
    ['statue_buergertugend','Bürgertugend','allegory','Eine wehrhafte Bürgerfigur in Rüstung.'],
    ['statue_klugheit','Klugheit (Vorsicht)','allegory','Allegorie der Klugheit und Vorsicht.']
  ].map(([id,name,type,description])=>({id,name,type,description,source:'https://www.luebeck.de/'}));
  const vases = [
    ['vase_ackerbau_viehzucht','Ackerbau und Viehzucht'],['vase_fleiss_sparsamkeit','Fleiß und Sparsamkeit'],
    ['vase_wissenschaft_kuenste','Wissenschaft und Künste'],['vase_vaterlandsliebe','Vaterlandsliebe und Patriotismus']
  ].map(([id,name])=>({id,name,type:'relief_vase',description:'Allegorische Darstellung auf einer der vier Schmuckvasen.',source:'https://www.luebeck.de/'}));
  return {figures:names,vases};
}
let data;
try {
  const response = await fetch('./data/sculptures.json');
  if (!response.ok) throw new Error('Daten nicht erreichbar');
  data = await response.json();
} catch (error) {
  data = createFallbackItems();
}
const bridgeCatalog = [
  {id:'golden-hand',name:'Goldene Brücke (Cầu Vàng)',place:'Bà-Nà-Hills bei Đà Nẵng, Vietnam',year:'2018',kind:'Geschwungene Fußgängerbrücke mit zwei skulpturalen Händen',description:'Die rund 150 Meter lange Goldene Brücke liegt im Bà-Nà-Hills-Resort nahe Đà Nẵng. Der goldfarbene Fußweg ist leicht geschwungen und wird von zwei riesigen, verwittert wirkenden Händen scheinbar aus dem Berghang gehoben. Die Konstruktion besteht aus einem Stahlgerüst mit Fiberglasverkleidung und verbindet die Seilbahnstation mit den Gartenanlagen.',wiki:'Goldene Brücke (Vietnam)',wikiLang:'de',source:'https://de.wikipedia.org/wiki/Goldene_Br%C3%BCcke_(Vietnam)'},
  {id:'puppenbruecke',name:'Puppenbrücke',place:'Lübeck, Deutschland',year:'1774–1776',kind:'Historische Steinbrücke',description:'Die Lübecker Puppenbrücke ist für ihre barocken Figuren und Schmuckvasen bekannt. Die Originalskulpturen befinden sich heute im St.-Annen-Museum; auf der Brücke stehen Nachbildungen.',wiki:'Puppenbrücke',wikiLang:'de',source:'https://www.luebeck.de/de/stadtleben/tourismus/luebeck/sehenswuerdigkeiten/bruecken-von-luebeck/puppenbruecke'},
  {id:'wallbruecke',name:'Wallbrücke',place:'Lübeck, Deutschland',year:'1850',kind:'Einfeld-Gewölbebrücke mit seitlicher Balkenverbreiterung',description:'Die Lübecker Wallbrücke wurde 1850 errichtet. Der städtische Brückenbericht beschreibt sie als einfeldrige Gewölbebrücke mit einer Aufbetonschicht im Verbund. Seitlich wurde das historische Bauwerk mit Balkenträgern verbreitert. Der Brückenbericht dokumentiert Schäden am Mauerwerk und an der Gründung sowie die vorgesehene Grundinstandsetzung beziehungsweise einen Ersatzneubau.',wiki:'Wallbrücke (Lübeck)',wikiLang:'de',source:'https://www.luebeck.de/de/rathaus/politik/pil/bi/wicket/resource/org.apache.wicket.Application/doc1517499.pdf'},
  {id:'marienbruecke',name:'Marienbrücke',place:'Lübeck, Deutschland',year:'1919 (heutige Konstruktion 1933)',kind:'Neunfeldrige Stahlbeton-Plattenbalkenbrücke',description:'Die Marienbrücke verbindet St. Lorenz mit der Lübecker Altstadt. Sie überquert die Gleise der nördlichen Bahnhofszufahrt und den Stadtgraben. Die heutige Konstruktion stammt aus dem Jahr 1933; die Brücke wurde 1919 erstmals als Verbindung gebaut. Unter dem Bauwerk sind bei niedrigem Wasserstand kunstvoll gehauene steinerne Köpfe zu sehen.',wiki:'Marienbrücke (Lübeck)',wikiLang:'de',source:'https://www.luebeck.de/de/stadtleben/tourismus/luebeck/sehenswuerdigkeiten/bruecken-von-luebeck/marienbruecke'},
  {id:'golden-gate',name:'Golden Gate Bridge',place:'San Francisco, USA',year:'1937',kind:'Hängebrücke',description:'Die orange-rote Hängebrücke überspannt die Golden-Gate-Straße und verbindet San Francisco mit Marin County. Ihre Art-déco-Türme und die markante Farbe machen sie zu einem der bekanntesten Brückenbauwerke der Welt.',wiki:'Golden Gate Bridge',wikiLang:'en',source:'https://www.goldengate.org/bridge/history-research/bridge-construction/'},
  {id:'tower-bridge',name:'Tower Bridge',place:'London, Vereinigtes Königreich',year:'1894',kind:'Klapp- und Hängebrücke',description:'Die Tower Bridge kombiniert zwei markante neugotische Türme mit beweglichen Klappteilen, die für den Schiffsverkehr geöffnet werden können.',wiki:'Tower Bridge',wikiLang:'en',source:'https://www.towerbridge.org.uk/discover'},
  {id:'brooklyn',name:'Brooklyn Bridge',place:'New York City, USA',year:'1883',kind:'Hängebrücke mit Schrägseil-Elementen',description:'Die Brooklyn Bridge verbindet Manhattan und Brooklyn. Ihre steinernen neugotischen Türme, die Stahlseile und die erhöhte Fußgängerpromenade prägen das Stadtbild.',wiki:'Brooklyn Bridge',wikiLang:'en',source:'https://www.nyc.gov/html/dot/html/bridges/brooklyn_bridge.shtml'},
  {id:'sydney',name:'Sydney Harbour Bridge',place:'Sydney, Australien',year:'1932',kind:'Stahlbogenbrücke',description:'Der gewaltige Stahlbogen über dem Hafen von Sydney ist als „The Coathanger“ bekannt und bildet zusammen mit dem Opernhaus eine weltberühmte Stadtsilhouette.',wiki:'Sydney Harbour Bridge',wikiLang:'en',source:'https://www.nsw.gov.au/visiting-and-exploring-nsw/locations-and-attractions/sydney-harbour-bridge'},
  {id:'rialto',name:'Rialtobrücke',place:'Venedig, Italien',year:'1591',kind:'Steinerne Bogenbrücke',description:'Die Rialtobrücke überspannt den Canal Grande mit einem einzigen breiten Steinbogen. Auf der Brücke befinden sich Geschäfte und überdachte Passagen.',wiki:'Rialto Bridge',wikiLang:'en',source:'https://www.veneziaunica.it/en/content/rialto-bridge'},
  {id:'ponte-vecchio',name:'Ponte Vecchio',place:'Florenz, Italien',year:'1345 (heutige Brücke)',kind:'Segmentbogenbrücke mit Gebäuden',description:'Die mittelalterliche Brücke über den Arno ist dicht mit kleinen Geschäften bebaut und gehört zu den Wahrzeichen von Florenz.',wiki:'Ponte Vecchio',wikiLang:'en',source:'https://www.feelflorence.it/en/points-interest/ponte-vecchio'},
  {id:'millau',name:'Millau-Viadukt',place:'Millau, Frankreich',year:'2004',kind:'Schrägseilbrücke',description:'Das Millau-Viadukt überspannt das Tarn-Tal mit schlankem Fahrbahnträger, hohen Pylonen und fächerförmig angeordneten Schrägseilen.',wiki:'Millau Viaduct',wikiLang:'en',source:'https://www.leviaducdemillau.com/en'},
  {id:'akashi',name:'Akashi-Kaikyō-Brücke',place:'Kobe–Awaji, Japan',year:'1998',kind:'Hängebrücke',description:'Die Akashi-Kaikyō-Brücke überspannt die Akashi-Straße und zählt zu den großen Spannweiten der Welt. Ihre hohen Türme und langen Hauptkabel prägen die Silhouette.',wiki:'Akashi Kaikyo Bridge',wikiLang:'en',source:'https://www.jb-honshi.co.jp/english/bridge/akashi.html'},
  {id:'forth',name:'Forth Bridge',place:'Queensferry, Schottland',year:'1890',kind:'Stahl-Fachwerk-Auslegerbrücke',description:'Die rote Eisenbahnbrücke über den Firth of Forth ist ein Meisterwerk des genieteten Stahlfachwerkbaus und UNESCO-Welterbe.',wiki:'Forth Bridge',wikiLang:'en',source:'https://www.theforthbridges.org/forth-bridge/'},
  {id:'charles',name:'Karlsbrücke',place:'Prag, Tschechien',year:'1402 (Fertigstellung)',kind:'Historische Steinbogenbrücke',description:'Die Karlsbrücke führt über die Moldau. Ihre 16 Bögen tragen eine rund 516 Meter lange steinerne Fahrbahn. Berühmt ist sie als Freiluftgalerie mit 30 barocken Statuen und Figurengruppen; viele Originale sind heute durch Kopien ersetzt. Zu den bekanntesten Werken zählen Johannes Nepomuk, die Madonna mit dem heiligen Bernhard und die Vision der heiligen Luitgard.',wiki:'Charles Bridge',wikiLang:'en',source:'https://prague.eu/en/objevujte/charles-bridge-karluv-most/'},
  {id:'stari-most',name:'Stari Most',place:'Mostar, Bosnien und Herzegowina',year:'1566 / 2004 wiederaufgebaut',kind:'Steinerne Bogenbrücke',description:'Die berühmte einbogige Brücke über die Neretva wurde im 16. Jahrhundert errichtet, im Krieg zerstört und originalgetreu wiederaufgebaut.',wiki:'Stari Most',wikiLang:'en',source:'https://whc.unesco.org/en/list/946/'}
];
const bridgeDimensions = {
  'golden-hand':{length:150,width:8,height:25},
  puppenbruecke:{length:28,width:12,height:4},
  wallbruecke:{length:28,width:14,height:3.7},
  marienbruecke:{length:175,width:17.5,height:9.7},
  'golden-gate':{length:2737,width:27,height:227},
  'tower-bridge':{length:244,width:22,height:65},
  brooklyn:{length:1825,width:26,height:84},
  sydney:{length:1149,width:49,height:134},
  rialto:{length:48,width:22,height:7},
  'ponte-vecchio':{length:84,width:32,height:15},
  millau:{length:2460,width:32,height:343},
  akashi:{length:3911,width:36,height:298},
  forth:{length:2500,width:8,height:110},
  charles:{length:516,width:9.5,height:20},
  'stari-most':{length:30,width:4.5,height:20}
};
const list = document.querySelector('#object-list');
const title = document.querySelector('#detail-title');
const type = document.querySelector('#detail-type');
const description = document.querySelector('#detail-description');
const source = document.querySelector('#detail-source');
const bridgePhotoFigure=document.querySelector('#bridge-photo-figure');
const bridgePhoto=document.querySelector('#bridge-photo');
const bridgePhotoCaption=document.querySelector('#bridge-photo-caption');
let bridgePhotoToken=0;
async function loadBridgePhoto(bridge){
  const token=++bridgePhotoToken;
  bridgePhotoFigure.hidden=true;
  bridgePhoto.removeAttribute('src');
  bridgePhotoCaption.textContent='Originalfoto wird geladen …';
  bridgePhoto.onload=null;
  bridgePhoto.onerror=null;
  try{
    // MediaWiki-API mit expliziter CORS-Freigabe; liefert das Artikelbild als Thumbnail.
    const params=new URLSearchParams({
      action:'query',format:'json',prop:'pageimages',
      piprop:'thumbnail',pithumbsize:'1200',titles:bridge.wiki||bridge.name,
      origin:'*'
    });
    const endpoint='https://'+(bridge.wikiLang||'en')+'.wikipedia.org/w/api.php?'+params.toString();
    const response=await fetch(endpoint,{mode:'cors',credentials:'omit'});
    if(!response.ok) throw new Error('Bildabfrage fehlgeschlagen: '+response.status);
    const data=await response.json();
    if(token!==bridgePhotoToken) return;
    const pages=Object.values(data.query?.pages||{});
    const page=pages.find(item=>item.thumbnail?.source);
    const imageUrl=page?.thumbnail?.source;
    if(!imageUrl) throw new Error('Kein Artikelbild vorhanden');
    bridgePhoto.alt='Originalfoto der '+bridge.name;
    bridgePhoto.onload=()=>{
      if(token!==bridgePhotoToken) return;
      bridgePhotoFigure.hidden=false;
      bridgePhotoCaption.textContent='Foto der echten Brücke · '+(page.title||bridge.name)+' · Quelle: Wikipedia / Wikimedia Commons';
    };
    bridgePhoto.onerror=()=>{
      if(token!==bridgePhotoToken) return;
      bridgePhotoFigure.hidden=true;
      bridgePhotoCaption.textContent='Das Originalfoto konnte gerade nicht geladen werden.';
    };
    bridgePhoto.src=imageUrl;
  }catch(error){
    if(token!==bridgePhotoToken) return;
    bridgePhotoFigure.hidden=true;
    bridgePhotoCaption.textContent='Für diese Brücke konnte gerade kein Originalfoto geladen werden.';
    console.warn('Brückenfoto konnte nicht geladen werden:',bridge.name,error);
  }
}
let selectedId = null;
const allItems = [...data.figures,...data.vases];
const bridgeSelect=document.querySelector('#bridge-select');
const listSection=list.parentElement;
const listDivider=listSection.previousElementSibling;

const bridgePrinciples = {
  'golden-hand':'Die Goldene Brücke ist eine Fußgängerbrücke mit einem goldfarbenen, leicht geschwungenen Stahl-/Fiberglas-Deck. Zwei monumentale skulpturale Hände wirken, als würden sie den Steg aus dem Berghang emporheben. Die Lasten des Stegs werden tatsächlich von seiner Tragkonstruktion und den Anschlüssen getragen; die Hände sind vor allem das ikonische Gestaltungselement.',
  'puppenbruecke':'Die Puppenbrücke ist eine gemauerte Steinbogenbrücke mit einem flachen Hauptbogen. Das Mauerwerk leitet die Last überwiegend als Druck entlang des Bogens zu den massiven Widerlagern an den Ufern.',
  'wallbruecke':'Die Wallbrücke ist eine einfeldrige Gewölbebrücke. Das Mauerwerksgewölbe trägt die Fahrbahn überwiegend durch Druckkräfte und leitet sie zu den Widerlagern an den Ufern. Die Aufbetonschicht liegt im Verbund auf dem historischen Gewölbe; seitliche Balkenträger verbreitern das Bauwerk.',
  'marienbruecke':'Die Marienbrücke ist eine mehrfeldrige Stahlbeton-Plattenbalkenbrücke. Die Fahrbahnplatte und ihre Längsstege leiten die Verkehrslasten auf mehrere Pfeiler und Widerlager; Gerbergelenke ermöglichen die gelenkige Verbindung einzelner Trägerabschnitte.',
  'golden-gate':'Das ist eine Hängebrücke: Das Gewicht der Fahrbahn wird über senkrechte Hänger in die großen, gekrümmten Hauptkabel geleitet. Diese ziehen an den Türmen und werden an den Ufern verankert; die Türme leiten ihre Druckkräfte in die Fundamente.',
  'tower-bridge':'Die Tower Bridge kombiniert eine bewegliche Klappbrücke mit einer festen Hängebrückenkonstruktion: Beim Öffnen drehen sich die beiden Fahrbahnhälften um ihre Lager, während Gegengewichte das Anheben erleichtern.',
  'brooklyn':'Die Brooklyn Bridge ist eine Hängebrücke mit zusätzlichen Schrägseilen: Hauptkabel tragen die Fahrbahn über Hänger, während die steinernen Türme die Kabelkräfte als Druck in die Fundamente ableiten.',
  'sydney':'Die Sydney Harbour Bridge ist eine Stahlbogenbrücke: Der große Bogen wird überwiegend auf Druck beansprucht und stützt die Fahrbahn über senkrechte Hänger. Die seitlichen Widerlager nehmen den Schub des Bogens auf.',
  'rialto':'Die Rialtobrücke ist eine massive Steinbogenbrücke: Der Bogen leitet die Last hauptsächlich als Druck entlang seiner gekrümmten Form zu den Widerlagern, die den seitlichen Bogenschub aufnehmen.',
  'ponte-vecchio':'Auch der Ponte Vecchio beruht auf dem Bogenprinzip: Seine gemauerten Bögen leiten das Gewicht als Druck zu den kräftigen Ufer- und Zwischenpfeilern; die Läden stehen auf dem darüberliegenden Brückenkörper.',
  'millau':'Das Viadukt von Millau ist eine Schrägseilbrücke: Schräg gespannte Seile tragen die Fahrbahn direkt zu den hohen Pylonen. Die Seile stehen unter Zug, die Pylone leiten die Kräfte überwiegend als Druck nach unten.',
  'akashi':'Die Akashi-Kaikyō-Brücke ist eine Hängebrücke: Die Fahrbahn hängt an senkrechten Hängern unter den Hauptkabeln. Die Kabel übertragen Zugkräfte zu den Verankerungen und über die Türme Druckkräfte in die Fundamente.',
  'forth':'Die Forth Bridge ist eine Kragträger- beziehungsweise Ausleger-Fachwerkbrücke: Dreieckige Stahlstäbe bilden steife Träger, in denen einzelne Bauteile Zug oder Druck aufnehmen. Die Ausleger tragen den Mittelteil und geben die Kräfte an die Pfeiler weiter.',
  'charles':'Die Karlsbrücke ist eine massive Steinbogenbrücke: Jeder Bogen leitet das Gewicht vor allem als Druck über seine keilförmig gefügten Steine zu den Pfeilern und Widerlagern. Die Pfeiler geben die Lasten in den Flussgrund ab.',
  'stari-most':'Stari Most ist eine einbogige Steinbogenbrücke: Ihr schlanker Bogen trägt die Fahrbahn durch Druckkräfte, die zu den beiden massiven Uferwiderlagern geleitet werden; diese müssen den seitlichen Schub aufnehmen.'
};

const bridgeHighlights = {
  'golden-hand':'Besonders sind die zwei riesigen, verwittert wirkenden Steinhände, die den goldenen Fußweg scheinbar tragen.',
  'puppenbruecke':'Besonders sind die barocken Figuren und Schmuckvasen, die der Brücke ihren Namen geben.',
  'wallbruecke':'Besonders ist der einzelne historische Gewölbebogen von 1850, der später seitlich durch Balkenträger verbreitert wurde.',
  'marienbruecke':'Besonders sind die lange, flache Betonbrücke über Bahngleise und Stadtgraben sowie die steinernen Köpfe unter dem Bauwerk.',
  'golden-gate':'Besonders sind ihre weithin sichtbaren orange-roten Türme und die gewaltige Spannweite über dem Golden Gate.',
  'tower-bridge':'Besonders ist die bewegliche Klappbrücke, deren zwei Fahrbahnteile für Schiffe geöffnet werden können.',
  'brooklyn':'Besonders ist die neugotische Steinarchitektur mit den großen Spitzbogenöffnungen und der erhöhten Fußgängerpromenade.',
  'sydney':'Besonders ist ihr gewaltiger Stahlbogen, der die Silhouette des Hafens prägt.',
  'rialto':'Besonders ist der einzelne breite Steinbogen mit den Geschäften und überdachten Gassen auf der Brücke.',
  'ponte-vecchio':'Besonders sind die dicht aneinandergereihten Geschäfte, die wie eine kleine Straße über den Arno führen.',
  'millau':'Besonders sind die extrem hohen schlanken Pylone und die fächerförmigen Schrägseile über dem Tarn-Tal.',
  'akashi':'Besonders ist ihre außergewöhnlich große Hauptspannweite zwischen den beiden hohen Türmen.',
  'forth':'Besonders ist das gewaltige rote Stahl-Fachwerk mit seinen drei markanten Auslegern.',
  'charles':'Besonders ist die Karlsbrücke als steinerne Freiluftgalerie: 30 barocke Statuen und Figurengruppen säumen die Brüstung. Die bekannteste zeigt den heiligen Johannes Nepomuk; weitere Gruppen stellen unter anderem die Madonna mit dem heiligen Bernhard, die Kreuzigung und die Vision der heiligen Luitgard dar.',
  'stari-most':'Besonders ist der elegante, hohe Steinbogen, der sich ohne Zwischenpfeiler über die Neretva spannt.'
};


const quizQuestions = [
{q:'Was macht die Goldene Brücke in Vietnam so außergewöhnlich?',a:['Zwei riesige skulpturale Hände scheinen den Fußweg zu tragen','Ein beweglicher Mittelteil öffnet sich für Schiffe','Ein hoher Stahlbogen trägt die Fahrbahn','Eine Reihe von Steinbögen überspannt einen Fluss'],correct:0,why:bridgePrinciples['golden-hand']},
{q:'Welches Grundprinzip trägt die Puppenbrücke?',a:['Ein gemauerter Steinbogen','Eine Hängebrücke mit Hauptkabeln','Eine Schrägseilbrücke mit hohen Pylonen','Eine Stahlbogenbrücke'],correct:0,why:bridgePrinciples['puppenbruecke']},
{q:'Wie werden die Lasten der Marienbrücke weitergeleitet?',a:['Über Hauptkabel zu hohen Türmen','Über eine Reihe von Betonstützen und Längsstege','Über einen einzigen Steinbogen','Über bewegliche Klappteile'],correct:1,why:bridgePrinciples['marienbruecke']},
{q:'Was ist das tragende Grundprinzip der Lübecker Wallbrücke?',a:['Ein einzelnes Gewölbe','Zwei Hängekabel','Ein Stahlbogen mit Hängern','Mehrere Klappfelder'],correct:0,why:bridgePrinciples['wallbruecke']},
{q:'Wie wird die Fahrbahn der Golden Gate Bridge getragen?',a:['Durch einen großen Stahlbogen','Durch senkrechte Hänger an gekrümmten Hauptkabeln','Durch dreieckige Fachwerkausleger','Durch massive Steinbögen'],correct:1,why:bridgePrinciples['golden-gate']},
{q:'Was erleichtert das Anheben der beweglichen Fahrbahnhälften der Tower Bridge?',a:['Schrägseile','Steinerne Gewölbe','Gegengewichte','Ein durchgehender Stahlbogen'],correct:2,why:bridgePrinciples['tower-bridge']},
{q:'Welche Konstruktion beschreibt die Brooklyn Bridge in der Tour?',a:['Eine reine Balkenbrücke','Eine Hängebrücke mit zusätzlichen Schrägseilen','Eine einbogige Steinbrücke','Eine Klappbrücke mit Gegengewichten'],correct:1,why:bridgePrinciples['brooklyn']},
{q:'Welches Bauteil trägt bei der Sydney Harbour Bridge die Last hauptsächlich durch Druck?',a:['Der große Stahlbogen','Die senkrechten Hänger','Die Hauptkabel','Die beweglichen Klappteile'],correct:0,why:bridgePrinciples['sydney']},
{q:'Wie leitet die Rialtobrücke die Last hauptsächlich weiter?',a:['Über Schrägseile zu Pylonen','Über ein Stahlfachwerk aus Dreiecken','Als Druck entlang eines massiven Steinbogens','Über Hänger zu zwei Hauptkabeln'],correct:2,why:bridgePrinciples['rialto']},
{q:'Was trägt die Geschäfte auf dem Ponte Vecchio?',a:['Ein darüberliegender Brückenkörper auf gemauerten Bögen','Ein Netz aus Schrägseilen','Ein beweglicher Klappmechanismus','Ein Stahlbogen mit Hängern'],correct:0,why:bridgePrinciples['ponte-vecchio']},
{q:'Wohin leiten die Schrägseile des Millau-Viadukts die Kräfte?',a:['Zu massiven Steinwiderlagern entlang eines Bogens','Direkt zu den hohen Pylonen','Zu Gegengewichten in den Türmen','Zu den Zwischenstützen einer Plattenbrücke'],correct:1,why:bridgePrinciples['millau']},
{q:'Welche Bauteile hängen bei der Akashi-Kaikyō-Brücke die Fahrbahn unter den Hauptkabeln auf?',a:['Steinerne Pfeiler','Dreieckige Fachwerkstäbe','Senkrechte Hänger','Bewegliche Klappteile'],correct:2,why:bridgePrinciples['akashi']},
{q:'Was ist das tragende Grundprinzip der Forth Bridge?',a:['Ein einzelner Steinbogen','Eine Kragträger- beziehungsweise Ausleger-Fachwerkbrücke','Eine Hängebrücke mit senkrechten Hängern','Eine Klappbrücke mit Gegengewichten'],correct:1,why:bridgePrinciples['forth']},
{q:'Wie werden die Kräfte bei der Karlsbrücke hauptsächlich übertragen?',a:['Als Druck über keilförmig gefügte Steine der Bögen','Als Zug über Schrägseile zu Pylonen','Über bewegliche Fahrbahnhälften','Über Hauptkabel zu Uferverankerungen'],correct:0,why:bridgePrinciples['charles']},
{q:'Was müssen die Uferwiderlager von Stari Most zusätzlich zum Gewicht aufnehmen?',a:['Die Zugkraft der Hänger','Die Drehkräfte der Klappteile','Den seitlichen Schub des Steinbogens','Die Zugkräfte der Schrägseile'],correct:2,why:bridgePrinciples['stari-most']}
];
const quizModal=document.querySelector('#quiz-modal'),quizOpenButton=document.querySelector('#quiz-open'),quizCloseButton=document.querySelector('#quiz-close');
const quizQuestionNode=document.querySelector('#quiz-question'),quizProgressNode=document.querySelector('#quiz-progress'),quizAnswersNode=document.querySelector('#quiz-answers'),quizFeedbackNode=document.querySelector('#quiz-feedback'),quizNextButton=document.querySelector('#quiz-next');
let quizIndex=0,quizScore=0,quizAnswered=false;
function speakQuiz(text){
 if(!('speechSynthesis' in window))return;
 const synth=window.speechSynthesis;
 synth.cancel();synth.resume();
 const utterance=new SpeechSynthesisUtterance(text);
 utterance.lang='de-DE';utterance.rate=0.96;utterance.pitch=1;
 // Use iOS/Safari's default system voice, as explicit voice selection can
 // produce "homograph start/end" artifacts on some iOS speech engines.
 utterance.voice=null;
 synth.speak(utterance);
}
function renderQuizQuestion(){
 const item=quizQuestions[quizIndex];quizAnswered=false;
 quizProgressNode.textContent='Frage '+(quizIndex+1)+' von '+quizQuestions.length+' · Punktzahl '+quizScore;
 quizQuestionNode.textContent=item.q;quizAnswersNode.innerHTML='';quizFeedbackNode.textContent='';quizFeedbackNode.hidden=true;quizNextButton.hidden=true;
 speakQuiz(item.q+'. Die Antwortmöglichkeiten sind: '+item.a.map((answer,index)=>'Antwort '+(index+1)+': '+answer).join('. ')+'.');
 item.a.forEach((answer,index)=>{const button=document.createElement('button');button.type='button';button.className='quiz-answer';button.textContent=answer;
 button.addEventListener('click',()=>{if(quizAnswered)return;quizAnswered=true;const correct=index===item.correct;if(correct)quizScore++;
 [...quizAnswersNode.children].forEach((choice,i)=>{choice.disabled=true;if(i===item.correct)choice.classList.add('correct');else if(i===index)choice.classList.add('incorrect');});
 const explanation=(correct?'Richtig! ':'Nicht ganz. Die richtige Antwort ist: '+item.a[item.correct]+'. ')+item.why;
 quizFeedbackNode.textContent=explanation;quizFeedbackNode.hidden=false;
 speakQuiz(explanation);quizNextButton.hidden=false;quizNextButton.textContent=quizIndex===quizQuestions.length-1?'Ergebnis anzeigen':'Nächste Frage';});
 quizAnswersNode.append(button);});
}
function finishQuiz(){
 quizProgressNode.textContent='Quiz abgeschlossen';quizQuestionNode.textContent='Du hast '+quizScore+' von '+quizQuestions.length+' Fragen richtig beantwortet.';quizAnswersNode.innerHTML='';quizFeedbackNode.hidden=false;
 quizFeedbackNode.textContent=quizScore===quizQuestions.length?'Perfekt – du kennst alle Tour-Inhalte!':quizScore>=8?'Sehr gut! Du hast dir viele Details aus der Tour gemerkt.':'Gute Übung! Starte das Quiz gern noch einmal und achte bei der Tour besonders auf die Konstruktionsprinzipien.';
 speakQuiz('Das Quiz ist beendet. Du hast '+quizScore+' von '+quizQuestions.length+' Fragen richtig beantwortet. '+quizFeedbackNode.textContent);
 quizNextButton.hidden=false;quizNextButton.textContent='Noch einmal spielen';quizNextButton.dataset.restart='true';
}
quizOpenButton.addEventListener('click',()=>{stopAutoplay();stopTour();quizIndex=0;quizScore=0;quizNextButton.dataset.restart='false';renderQuizQuestion();quizModal.hidden=false;});
quizCloseButton.addEventListener('click',()=>{quizModal.hidden=true;if('speechSynthesis' in window)window.speechSynthesis.cancel();});
quizNextButton.addEventListener('click',()=>{if(quizNextButton.dataset.restart==='true'){quizIndex=0;quizScore=0;quizNextButton.dataset.restart='false';renderQuizQuestion();return;}if(!quizAnswered)return;if(quizIndex===quizQuestions.length-1){finishQuiz();return;}quizIndex++;renderQuizQuestion();});
quizModal.addEventListener('click',event=>{if(event.target===quizModal){quizModal.hidden=true;if('speechSynthesis' in window)window.speechSynthesis.cancel();}});
window.addEventListener('keydown',event=>{if(event.key==='Escape'&&!quizModal.hidden){quizModal.hidden=true;if('speechSynthesis' in window)window.speechSynthesis.cancel();}});

function chooseBridge(id, shouldSpeak=false){
  const bridge=bridgeCatalog.find(b=>b.id===id)||bridgeCatalog[0];
  stopTour();
  buildScenery(bridge.id);
  buildBridgeModel(bridge);
  document.querySelector('h1').textContent=bridge.name;
  document.querySelector('.eyebrow').textContent=bridge.place;
  document.querySelector('.subtitle').textContent=bridge.kind+' · Baujahr '+bridge.year;
  title.textContent=bridge.name;
  type.textContent=bridge.kind+' · '+bridge.year;
  const dimensions=bridgeDimensions[bridge.id];
  description.textContent=bridge.description+`\n\nKonstruktionsprinzip: ${bridgePrinciples[bridge.id] || 'Die Konstruktion leitet die Verkehrslasten über ihre tragenden Bauteile in die Widerlager und Fundamente.'}`+(dimensions?`\n\nOriginalmaße (ca.): ${dimensions.length.toLocaleString('de-DE')} m Länge × ${dimensions.width.toLocaleString('de-DE')} m Breite; charakteristische Höhe ${dimensions.height.toLocaleString('de-DE')} m. Das Modell übernimmt die Größenverhältnisse, ist aber keine millimetergenaue CAD-Rekonstruktion.`:'');
  loadBridgePhoto(bridge);
  source.href=bridge.source;source.textContent='Hintergrund und Quelle ↗';
  const isPuppen=bridge.id==='puppenbruecke';
  listSection.hidden=!isPuppen;listDivider.hidden=!isPuppen;
  if(isPuppen){
    list.innerHTML='';
    allItems.forEach(item=>{
      const button=document.createElement('button');
      button.className='object-button';button.type='button';button.dataset.id=item.id;
      button.innerHTML='<span></span><span>↗</span>';
      button.firstElementChild.textContent=item.name;
      button.addEventListener('click',()=>selectItem(item));
      list.append(button);
    });
  }
  camera.position.set(13,9,15);controls.target.set(0,2.5,0);controls.update();
  if(shouldSpeak) playBridgeTour({name:bridge.name,narration:`${bridge.id==='sydney'?'Sydney Harbour Brücke':bridge.name}. Brückentyp: ${bridge.kind}. Sie liegt in ${bridge.place}. Baujahr: ${bridge.year}. Konstruktionsprinzip: ${bridgePrinciples[bridge.id] || bridge.description} ${bridgeHighlights[bridge.id] || ''}`});
}
bridgeCatalog.forEach(b=>{const option=document.createElement('option');option.value=b.id;option.textContent=b.name;bridgeSelect.append(option);});
bridgeSelect.addEventListener('change',()=>chooseBridge(bridgeSelect.value,true));
const autoplayButton=document.querySelector('#autoplay');
async function runAutoplay(){
  stopTour();
  autoplayActive=true;
  const run=++autoplayToken;
  autoplayButton.textContent='Autoplay beenden ■';
  autoplayButton.setAttribute('aria-pressed','true');
  for(const bridge of bridgeCatalog){
    if(!autoplayActive||run!==autoplayToken) break;
    bridgeSelect.value=bridge.id;
    chooseBridge(bridge.id,false);
    const narration=`${bridge.id==='sydney'?'Sydney Harbour Brücke':bridge.name}. Brückentyp: ${bridge.kind}. Sie liegt in ${bridge.place}. Baujahr: ${bridge.year}. Konstruktionsprinzip: ${bridgePrinciples[bridge.id] || bridge.description} ${bridgeHighlights[bridge.id] || ''}`;
    await playBridgeTour({name:bridge.name,narration});
  }
  if(run===autoplayToken){
    autoplayActive=false;
    autoplayButton.textContent='Alle Brücken ansehen ▶';
    autoplayButton.setAttribute('aria-pressed','false');
    document.body.classList.remove('tour-active');
  }
}
function stopAutoplay(){
  autoplayActive=false;
  autoplayToken++;
  stopTour();
  autoplayButton.textContent='Alle Brücken ansehen ▶';
  autoplayButton.setAttribute('aria-pressed','false');
}
autoplayButton.addEventListener('click',()=>autoplayActive?stopAutoplay():runAutoplay());
window.addEventListener('keydown',event=>{if(event.key==='Escape'&&autoplayActive)stopAutoplay();});
function germanVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const german = voices.filter(v => /^de(?:-|$)/i.test(v.lang));
  return german.find(v => /siri|premium|enhanced|natural|neural/i.test(v.name))
    || german.find(v => /anna|petra|markus|helena/i.test(v.name))
    || german.find(v => /^de-DE$/i.test(v.lang) && !v.localService)
    || german.find(v => /^de-DE$/i.test(v.lang))
    || german[0] || null;
}
function speakItem(item) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();
  synth.resume();
  const rawText = item.narration || `${item.name}. ${item.description}`;
  const text = String(rawText).replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|#39);/g,' ').replace(/\\s+/g,' ').trim();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  utterance.rate = 0.96;
  utterance.pitch = 1.0;
  // iOS/Safari selects its own German system voice. Explicit voice assignment
  // can trigger spoken "homograph start/end" artifacts on some iOS voices.
  utterance.voice = null;
  return new Promise(resolve => {
    let finished = false;
    let watchdog;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(watchdog);
      resolve();
    };
    watchdog = setTimeout(finish, Math.min(90000, Math.max(20000, utterance.text.length * 240)));
    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
  });
}
let tourFrame = 0;
let tourToken = 0;
let tourResolve = null;
let autoplayActive = false;
let autoplayToken = 0;
function endBridgeTour() {
  tourToken++;
  if(tourFrame) cancelAnimationFrame(tourFrame);
  tourFrame=0;
  document.body.classList.remove('tour-active');
  controls.enabled=true;
  renderer.render(scene,camera);
  if(tourResolve){const resolve=tourResolve;tourResolve=null;resolve();}
}
function playBridgeTour(item) {
  endBridgeTour();
  const token=++tourToken;
  return new Promise(resolve=>{
    tourResolve=resolve;
    const speech=speakItem(item); // Start speech synchronously inside the selection gesture (important on iOS).
    document.body.classList.add('tour-active');
    controls.enabled=false;
    const target=new THREE.Vector3(0,2.65,0);
    controls.target.copy(target);
    const offset=camera.position.clone().sub(target);
    const radius=Math.max(11,Math.sqrt(offset.x*offset.x+offset.z*offset.z));
    const startAngle=Math.atan2(offset.z,offset.x);
    const duration=Math.max(12000,Math.min(42000,(item.narration||'').length*92));
    const start=performance.now();
    let completed=false;
    let orbitDone=false;
    let zoomStarted=false;

    function startChildZoom(){
      if(zoomStarted||token!==tourToken) return;
      zoomStarted=true;
      const child=activeBridgeGroup.children.find(object=>object.userData.isScaleFigure);
      if(!child){endBridgeTour();return;}
      const childWorld=new THREE.Vector3();
      child.getWorldPosition(childWorld);
      const figureScale=child.userData.figureScale || child.scale.y || 1;
      const zoomTarget=childWorld.clone().add(new THREE.Vector3(0,.76*figureScale,0));
      // Maßstabsabhängiger Nahblick, damit die kleine Figur auf Großbrücken im Bild bleibt.
      const zoomDistance=Math.max(.65,3.2*figureScale);
      const zoomPosition=zoomTarget.clone().add(new THREE.Vector3(.62*zoomDistance,.25*zoomDistance,zoomDistance));
      const fromPosition=camera.position.clone();
      const fromTarget=controls.target.clone();
      const zoomStart=performance.now();
      const zoomDuration=2400;
      function zoom(now){
        if(token!==tourToken) return;
        const raw=Math.min(1,(now-zoomStart)/zoomDuration);
        const t=raw*raw*(3-2*raw);
        camera.position.lerpVectors(fromPosition,zoomPosition,t);
        controls.target.lerpVectors(fromTarget,zoomTarget,t);
        camera.lookAt(controls.target);
        renderer.render(scene,camera);
        if(raw<1) tourFrame=requestAnimationFrame(zoom);
        else {
          // Zwei Sekunden beim winkenden Kind verweilen, bevor die Tour endet.
          tourFrame=0;
          setTimeout(()=>{ if(token===tourToken) endBridgeTour(); },2000);
        }
      }
      tourFrame=requestAnimationFrame(zoom);
    }
    function maybeZoom(){
      if(orbitDone&&completed) startChildZoom();
    }
    function orbit(now){
      if(token!==tourToken) return;
      const elapsed=now-start;
      const progress=Math.min(1,elapsed/duration);
      const angle=startAngle+progress*Math.PI*2;
      const y=8.2+Math.sin(progress*Math.PI*2)*.65;
      camera.position.set(target.x+Math.cos(angle)*radius,y,target.z+Math.sin(angle)*radius);
      camera.lookAt(target);
      renderer.render(scene,camera);
      if(progress<1){
        tourFrame=requestAnimationFrame(orbit);
      }else{
        orbitDone=true;
        if(completed) maybeZoom();
        else tourFrame=requestAnimationFrame(orbitHold);
      }
    }
    function orbitHold(){
      if(token!==tourToken) return;
      if(completed){maybeZoom();return;}
      renderer.render(scene,camera);
      tourFrame=requestAnimationFrame(orbitHold);
    }
    tourFrame=requestAnimationFrame(orbit);
    speech.then(()=>{
      if(token!==tourToken) return;
      completed=true;
      maybeZoom();
    });
  });
}

if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = () => germanVoice();
function selectItem(item, shouldSpeak = true) {
  selectedId = item.id;
  title.textContent = item.name;
  type.textContent = item.type === 'deity' ? 'Götterfigur' : item.type === 'relief_vase' ? 'Schmuckvase' : 'Allegorische Figur';
  description.textContent = item.description;
  if (shouldSpeak) speakItem(item);
  source.href = item.source || 'https://www.luebeck.de/';
  source.textContent = 'Quelle und Hintergrund ↗';
  document.querySelectorAll('.object-button').forEach(button=>button.classList.toggle('active',button.dataset.id===item.id));
}
allItems.forEach(item=>{
  const button=document.createElement('button');
  button.className='object-button';button.type='button';button.dataset.id=item.id;
  button.innerHTML='<span></span><span>↗</span>';
  button.firstElementChild.textContent=item.name;
  button.addEventListener('click',()=>selectItem(item));
  list.append(button);
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', event => {
  if(autoplayActive){stopAutoplay();return;}
  if (event.button !== 0) return;
  const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
  pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hit=raycaster.intersectObjects(hitTargets,false)[0];
  if(hit?.object.userData.item) selectItem(hit.object.userData.item);
});

document.querySelector('#reset').addEventListener('click',()=>{
  stopTour();
  camera.position.set(13,9,15);controls.target.set(0,1.8,0);controls.update();
});

function stopTour() { endBridgeTour(); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }

function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  if(!w||!h) return;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
  renderer.render(scene,camera);
}
new ResizeObserver(resize).observe(viewport);
window.addEventListener('orientationchange',()=>setTimeout(resize,250));
chooseBridge('puppenbruecke',false);
loading.remove();
// Dezentes, dauerhaftes Winken; niedrige Bildrate hält die Animation auf Mobilgeräten leichtgewichtig.
let waveLastFrame=0;
function animateScaleFigure(now){
  if(now-waveLastFrame>55){
    waveLastFrame=now;
    const wave=Math.sin(now*.0065);
    for(const arm of scaleFigureWaveArms) arm.rotation.z=-.48+wave*.34;
    renderer.render(scene,camera);
  }
  requestAnimationFrame(animateScaleFigure);
}
requestAnimationFrame(animateScaleFigure);
renderer.render(scene,camera);
