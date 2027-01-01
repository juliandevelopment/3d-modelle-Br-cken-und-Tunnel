import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const viewport = document.querySelector('#viewport');
const loading = document.querySelector('#loading');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#182631');
scene.fog = new THREE.Fog('#182631', 24, 58);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 150);
camera.position.set(13, 9, 15);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.8, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 5;
controls.maxDistance = 32;
controls.maxPolarAngle = Math.PI * 0.48;

scene.add(new THREE.HemisphereLight(0xdce9f0, 0x53616a, 2.0));
const sun = new THREE.DirectionalLight(0xffe6c1, 3.1);
sun.position.set(-7, 14, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);
const fill = new THREE.DirectionalLight(0x9bbbd0, 1.1);
fill.position.set(8, 6, -9);
scene.add(fill);

const stone = new THREE.MeshStandardMaterial({ color: '#b7aa91', roughness: 0.88 });
const paleStone = new THREE.MeshStandardMaterial({ color: '#d1c4aa', roughness: 0.78 });
const darkStone = new THREE.MeshStandardMaterial({ color: '#827a6c', roughness: 0.92 });
const waterMat = new THREE.MeshStandardMaterial({ color: '#345765', roughness: 0.32, metalness: 0.08 });
const metalMat = new THREE.MeshStandardMaterial({ color: '#454c4c', roughness: 0.65 });

function addMesh(geometry, material, position, parent = scene, name = '') {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}
function box(w,h,d,mat,pos,parent=scene){return addMesh(new THREE.BoxGeometry(w,h,d),mat,pos,parent);}
function cylinder(rt,rb,h,mat,pos,parent=scene,segments=16){return addMesh(new THREE.CylinderGeometry(rt,rb,h,segments),mat,pos,parent);}

// Calm water plane and river banks.
const water = addMesh(new THREE.PlaneGeometry(80, 80), waterMat, [0, -0.65, 0]);
water.rotation.x = -Math.PI / 2;
box(80, 1.2, 8, new THREE.MeshStandardMaterial({color:'#66736f'}), [0,-1.25,-8]);
box(80, 1.2, 8, new THREE.MeshStandardMaterial({color:'#66736f'}), [0,-1.25,8]);

// Bridge deck and three simplified masonry arches.
box(17, 0.62, 3.25, stone, [0, 2.25, 0]);
box(17.2, 0.18, 3.42, paleStone, [0, 2.63, 0]);
for (const x of [-5.4, 0, 5.4]) {
  const pier = box(1.0, 2.55, 3.0, darkStone, [x, 0.8, 0]);
  const cap = box(1.35, 0.22, 3.25, paleStone, [x, 2.15, 0]);
  // Dark arch opening approximation between piers.
}
for (const z of [-1.47, 1.47]) {
  box(17, 0.22, 0.2, paleStone, [0, 3.05, z]);
  for (let i=0;i<=24;i++) {
    const x=-8.1+i*0.675;
    box(0.13,0.82,0.18,stone,[x,3.55,z]);
  }
}
for (const x of [-8.15,8.15]) {
  box(0.45,0.95,3.5,paleStone,[x,3.35,0]);
  box(0.7,0.18,3.7,darkStone,[x,3.88,0]);
}

// Stylised, deliberately non-photorealistic figures on plinths.
const hitTargets = [];
function createFigure(item, x, z, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);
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
  const group = new THREE.Group(); group.position.set(x,0,z); scene.add(group);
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
const figureXs = [-7.2,-5.15,-3.1,-1.05,1.05,3.1,5.15,7.2];
data.figures.forEach((item,i)=>createFigure(item,figureXs[i], i%2===0 ? -1.02 : 1.02,i));
const vasePositions = [[-6,1.02],[-2,1.02],[2,-1.02],[6,-1.02]];
data.vases.forEach((item,i)=>createVase(item,...vasePositions[i]));

const list = document.querySelector('#object-list');
const title = document.querySelector('#detail-title');
const type = document.querySelector('#detail-type');
const description = document.querySelector('#detail-description');
const source = document.querySelector('#detail-source');
let selectedId = null;
const allItems = [...data.figures,...data.vases];
function germanVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const german = voices.filter(v => /^de(-|_)/i.test(v.lang));
  return german.find(v => /natural|premium|enhanced|neural|anna|google|siri/i.test(v.name))
    || german.find(v => /de-DE/i.test(v.lang))
    || german[0]
    || null;
}
function speakItem(item) {
  if (!('speechSynthesis' in window)) return Promise.resolve();
  const synth = window.speechSynthesis;
  synth.cancel();
  synth.resume();
  const utterance = new SpeechSynthesisUtterance(item.narration || `${item.name}. ${item.description}`);
  utterance.lang = 'de-DE';
  utterance.rate = 0.88;
  utterance.pitch = 1.02;
  const voice = germanVoice();
  if (voice) utterance.voice = voice;
  return new Promise(resolve => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(watchdog);
      resolve();
    };
    // iOS Safari occasionally omits onend; use a generous fallback, not a
    // short fixed limit that cuts off longer descriptions.
    const watchdog = setTimeout(finish, Math.min(45000, Math.max(12000, utterance.text.length * 150)));
    utterance.onend = finish;
    utterance.onerror = finish;
    synth.speak(utterance);
    synth.resume();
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

const tourButton = document.querySelector('#tour');
let tourRunning = false;
let tourToken = 0;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function stopTour(){
  tourRunning=false;tourToken++;
  if('speechSynthesis' in window) window.speechSynthesis.cancel();
  if(tourButton){tourButton.textContent='▶ Tour starten';tourButton.classList.remove('tour-active');}
}
async function moveCameraTo(item, token){
  const figureIndex=data.figures.indexOf(item);
  let x,z;
  if(figureIndex>=0){x=figureXs[figureIndex];z=figureIndex%2===0?-1.02:1.02;}
  else {const p=vasePositions[data.vases.indexOf(item)];[x,z]=p;}
  const target=new THREE.Vector3(x,4.05,z);
  const destination=new THREE.Vector3(x-2.6,6.1,z+6.6);
  const fromPos=camera.position.clone(),fromTarget=controls.target.clone();
  const start=performance.now(),duration=1450;
  await new Promise(resolve=>{
    function frame(now){
      if(token!==tourToken){resolve();return;}
      const t=Math.min(1,(now-start)/duration),ease=t*t*(3-2*t);
      camera.position.lerpVectors(fromPos,destination,ease);
      controls.target.lerpVectors(fromTarget,target,ease);
      controls.update();
      if(t<1)requestAnimationFrame(frame);else resolve();
    }
    requestAnimationFrame(frame);
  });
}
async function runTour(){
  if(tourRunning){stopTour();return;}
  if(!allItems.length) return;
  tourRunning=true;const token=++tourToken;
  tourButton.textContent='■ Tour beenden';tourButton.classList.add('tour-active');
  // Start the first utterance directly in the button's user-gesture handler.
  // This is important because iOS Safari may reject speech started only
  // after an awaited camera animation.
  const firstItem=allItems[0];
  selectItem(firstItem,false);
  const firstSpeech=speakItem(firstItem);
  const firstMove=moveCameraTo(firstItem,token);
  await Promise.all([firstSpeech,firstMove]);
  if(token!==tourToken) return;
  await sleep(500);
  for(let i=1;i<allItems.length;i++){
    if(token!==tourToken)break;
    const item=allItems[i];
    await moveCameraTo(item,token);
    if(token!==tourToken)break;
    selectItem(item,false);
    await speakItem(item);
    if(token!==tourToken)break;
    await sleep(500);
  }
  if(token===tourToken){
    camera.position.set(13,9,15);controls.target.set(0,1.8,0);controls.update();
    stopTour();
  }
}
tourButton.addEventListener('click',runTour);

function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
}
new ResizeObserver(resize).observe(viewport);resize();
loading.remove();
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}
animate();
