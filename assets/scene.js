import * as THREE from 'three';

// This is an abstract sculpture, not a representation of model performance.
const host = document.querySelector('#neural-scene');
const buttons = [...document.querySelectorAll('[data-scene]')];
const motionButton = document.querySelector('#motion-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;

function staticFallback() {
  host.classList.remove('is-ready');
  host.setAttribute('aria-label', 'An abstract neural sculpture. Static artwork is shown because interactive graphics are unavailable.');
  buttons.forEach(button => { button.disabled = true; });
  motionButton.hidden = true;
  document.querySelector('.scene-hint').textContent = 'A small sketch of connected possibilities.';
  renderer?.dispose();
}

try {
  // WebGL stays optional: the entire portfolio has a static SVG fallback.
  renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0xf7f9fa, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 50);
  camera.position.set(0, 0, 8.6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8c7970, 2.9));
  const key = new THREE.DirectionalLight(0xffffff, 4.5); key.position.set(-3, 5, 4); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffaa68, 2); fill.position.set(4, -1, 2); scene.add(fill);
  const sculpture = new THREE.Group(); scene.add(sculpture);
  sculpture.rotation.set(.1, -.35, -.12);
  const count = 164;
  const seeds = [];
  const network = [], lattice = [], orbit = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i=0; i<count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y*y);
    const phi = golden * i;
    network.push(new THREE.Vector3(Math.cos(phi)*radius*1.83, y*1.83, Math.sin(phi)*radius*1.83));
    lattice.push(new THREE.Vector3(((i%6)-2.5)*.55, (Math.floor(i/36)-2)*.55, ((Math.floor(i/6)%6)-2.5)*.55));
    const ring = i % 3, angle = Math.floor(i/3) / Math.ceil(count/3) * Math.PI * 2;
    const point = new THREE.Vector3(Math.cos(angle)*2, Math.sin(angle)*2, 0);
    point.applyEuler(new THREE.Euler(ring * Math.PI/3, ring*.6, ring*.3)); orbit.push(point);
    seeds.push(.75 + ((i*37)%101)/200);
  }
  const arrangements = {network,lattice,orbit};
  let positions = network.map(point => point.clone());
  let target = network;
  const sphereGeometry = new THREE.SphereGeometry(1, 12, 9);
  const material = new THREE.MeshStandardMaterial({color:0xd75d2c, roughness:.31, metalness:.3});
  const nodes = new THREE.InstancedMesh(sphereGeometry, material, count);
  nodes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sculpture.add(nodes);
  const dummy = new THREE.Object3D();
  const colors = [0xd35d32, 0xe07543, 0x425f64, 0xcac8bc];
  for (let i=0; i<count; i++) nodes.setColorAt(i,new THREE.Color(i%13===0?colors[2]:i%9===0?colors[3]:i%3===0?colors[1]:colors[0]));
  const links = [];
  for (let i=0; i<count; i++) {
    const nearest = network.map((point,j) => ({j,d:j===i?Infinity:point.distanceToSquared(network[i])})).sort((a,b)=>a.d-b.d).slice(0,4);
    nearest.forEach(({j}) => {if(i<j)links.push([i,j]);});
  }
  const lineData = new Float32Array(links.length*6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position',new THREE.BufferAttribute(lineData,3).setUsage(THREE.DynamicDrawUsage));
  const wires = new THREE.LineSegments(lineGeometry,new THREE.LineBasicMaterial({color:0x586f73,transparent:true,opacity:.22}));
  sculpture.add(wires);
  const ringGroup = new THREE.Group(); sculpture.add(ringGroup);
  for(let i=0;i<2;i++){
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.17+i*.12,.005,4,160),new THREE.MeshBasicMaterial({color:0x81969a,transparent:true,opacity:.38}));
    ring.rotation.set(.7+i*1.1,.35+i*.45,-.3); ringGroup.add(ring);
  }
  let pointerX=0,pointerY=0,elapsed=0,last=0,frame=0;
  let manualPause = reducedMotion.matches;
  let visible = true;
  let disposed = false;
  const render = () => renderer.render(scene,camera);
  function updatePositions(alpha) {
    let changed = false;
    for (let i=0;i<count;i++) {
      if(positions[i].distanceToSquared(target[i])>1e-6) changed = true;
      positions[i].lerp(target[i],alpha);
      dummy.position.copy(positions[i]); dummy.scale.setScalar((i%13===0?.075:.043)*seeds[i]);dummy.updateMatrix();
      nodes.setMatrixAt(i,dummy.matrix);
    }
    nodes.instanceMatrix.needsUpdate=true;
    links.forEach(([a,b],index)=>{positions[a].toArray(lineData,index*6);positions[b].toArray(lineData,index*6+3);});
    lineGeometry.attributes.position.needsUpdate=true;
    lineGeometry.computeBoundingSphere();
    return changed;
  }
  function tick(time) {
    frame=0;
    if(disposed || document.hidden || !visible)return;
    const dt = Math.min((time-last)/1000,.05); last=time;
    const animate = !manualPause && !reducedMotion.matches;
    if(animate)elapsed+=dt;
    const changed=updatePositions(reducedMotion.matches || manualPause ? 1 : 1-Math.exp(-dt*5));
    if(animate){
      sculpture.rotation.y = -.35+elapsed*.095+pointerX*.13;
      sculpture.rotation.x += ((.1+pointerY*.08)-sculpture.rotation.x)*.04;
      sculpture.position.y = Math.sin(elapsed*.6)*.035;
    }
    render();
    if(animate || changed)frame=requestAnimationFrame(tick);
  }
  function wake(){if(!frame && visible && !document.hidden && !disposed){last=performance.now();frame=requestAnimationFrame(tick);}}
  function setMotionLabel(){
    motionButton.setAttribute('aria-pressed',String(manualPause));
    motionButton.textContent=manualPause?'Resume motion':'Pause motion';
    // A reduced-motion preference always wins over an automatic animation.
    motionButton.hidden=reducedMotion.matches;
  }
  motionButton.addEventListener('click',()=>{manualPause=!manualPause;setMotionLabel();wake();});
  reducedMotion.addEventListener('change',()=>{manualPause=reducedMotion.matches;setMotionLabel();wake();});
  host.addEventListener('pointermove',event=>{const r=host.getBoundingClientRect();pointerX=(event.clientX-r.left)/r.width-.5;pointerY=(event.clientY-r.top)/r.height-.5;},{passive:true});
  host.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
  buttons.forEach(button=>button.addEventListener('click',()=>{
    target=arrangements[button.dataset.scene];
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    host.setAttribute('aria-label',`Abstract neural sculpture in ${button.dataset.scene === 'lattice' ? 'quantized grid' : button.dataset.scene} arrangement.`);
    wake();
  }));
  const resize = new ResizeObserver(()=>{
    const {width,height}=host.getBoundingClientRect();
    if(!width || !height)return;
    renderer.setSize(width,height);camera.aspect=width/height;camera.position.z=width<400?9.7:8.6;camera.updateProjectionMatrix();wake();
  });resize.observe(host);
  const observer = new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else if(frame){cancelAnimationFrame(frame);frame=0;}},{rootMargin:'80px'});observer.observe(host);
  document.addEventListener('visibilitychange',()=>{if(document.hidden && frame){cancelAnimationFrame(frame);frame=0;}else wake();});
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();disposed=true;if(frame)cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();staticFallback();});
  window.addEventListener('pagehide',()=>{
    if(frame)cancelAnimationFrame(frame);frame=0;
  });
  window.addEventListener('pageshow',wake);
  updatePositions(1);setMotionLabel();render();host.classList.add('is-ready');wake();
} catch(error) {
  console.info('Using the static neural artwork.',error.message);
  staticFallback();
}
