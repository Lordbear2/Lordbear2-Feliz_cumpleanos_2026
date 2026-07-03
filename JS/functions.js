import * as THREE from 'https://esm.sh/three@0.136.0';
import { OrbitControls } from 'https://esm.sh/three@0.136.0/examples/jsm/controls/OrbitControls.js';

const canvas = document.getElementById('bg-canvas');
const startOverlay = document.getElementById('start-overlay');
const startButton = document.getElementById('start-button');
const musicWrapper = document.getElementById('musicControlWrapper');

let experienceStarted = false;
let experienceStartMs = 0;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.018);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(6, 4, 10);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.enableZoom = true; controls.enablePan = true;
controls.zoomSpeed = 0.8; controls.rotateSpeed = 0.5; controls.panSpeed = 0.8;
controls.minDistance = 1.5; controls.maxDistance = 60; controls.dampingFactor = 0.06;

/*const parameters = { 
    count: 80000, size: 0.017, radius: 8, branches: 4,
    spin: 1, randomness: 0.3, randomnessPower: 3,
    insideColor: '#585B9E', outsideColor: '#9768A1', //color2:#2508a3  , color3: #d5e731   // #ff2020 en lugar de azul y #4a0000 en el otro
    jetCount: 6000// #2508a3     #d5e731
}; */

 /*colors: [
        '#FFF7F3', // Centro
        '#E2C8D8',
        '#A46BA4',
        '#5A2A6D',
        '#06020C'  // Exterior
    ],*/

const parameters = {
    count: 80000, size: 0.017, radius: 8, branches: 4,
    spin: 1, randomness: 0.3, randomnessPower: 3,
    // Colores desde el centro hacia el exterior
    /*colors: [
        '#df0b0b', // Centro
        '#fa21d6',
        '#830872',
        '#8006c7',
        '#0b08a3'  // Exterior
    ],*/
    colors: [
     '#FFD17A',
  '#FFB347',
  '#FF8A3D',
  '#E05A28',
  '#FF6EB6',
  '#FF3D9A',
  '#E030A8',
  '#C45DFF',
  '#9D4DFF',
  '#6A38E6',
  '#4B2FA3',
  '#4A7DFF',
  '#2E5BFF',
  '#1A3C9C',
  '#0F215A',
  '#0B0C25',
  '#05010D'
],
    jetCount: 6000
};

let geometry = null, material = null, points = null;
let jetGeometry = null, jetMaterial = null, jetPoints = null;
let jetVelocities = [];
let blackHoleMesh = null, accretionMesh = null, accretionMeshHalo = null, accretionPoints = null;
let hyperspaceGroup = null, hyperspaceRings = [], hyperspaceSpeed = 0.18;

const generateBlackHole = () => {
    const bhGeometry = new THREE.SphereGeometry(0.3, 64, 64);
    blackHoleMesh = new THREE.Mesh(bhGeometry, new THREE.MeshBasicMaterial({ color: '#FFF5E8' })); //color de la bola del centro
    scene.add(blackHoleMesh);

    accretionMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.35, 0.85, 64, 8),
        new THREE.MeshBasicMaterial({ color: '#FFD17A', side: THREE.DoubleSide, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending}) //blending: THREE.AdditiveBlending 
    );
    accretionMesh.rotation.x = Math.PI / 2;
    scene.add(accretionMesh);

    accretionMeshHalo = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.55, 64, 8),
        new THREE.MeshBasicMaterial({ color: '#fc121e', side: THREE.DoubleSide, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending })
    );
    accretionMeshHalo.rotation.y = Math.PI / 3;
    scene.add(accretionMeshHalo);

    const accParticlesCount = 6000;
    const accGeo = new THREE.BufferGeometry();
    const accPos = new Float32Array(accParticlesCount * 3);
    const accCol = new Float32Array(accParticlesCount * 3);
    const baseColor = new THREE.Color(0xff4422);
    for (let i = 0; i < accParticlesCount; i++) {
        const i3 = i * 3;
        const r = 0.32 + Math.random() * 0.45;
        const angle = Math.random() * Math.PI * 2;
        accPos[i3] = Math.cos(angle) * r; accPos[i3 + 1] = (Math.random() - 0.5) * 0.02; accPos[i3 + 2] = Math.sin(angle) * r;
        const heat = 1 - ((r - 0.32) / 0.45);
        const pColor = baseColor.clone(); pColor.offsetHSL(0, 0, heat * 0.5);
        accCol[i3] = pColor.r; accCol[i3 + 1] = pColor.g; accCol[i3 + 2] = pColor.b;
    }
    accGeo.setAttribute('position', new THREE.BufferAttribute(accPos, 3));
    accGeo.setAttribute('color', new THREE.BufferAttribute(accCol, 3));
    accretionPoints = new THREE.Points(accGeo, new THREE.PointsMaterial({ size: 0.014, vertexColors: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(accretionPoints);
};



/*const generateGalaxy = () => {
    geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);
    
    const colorInside = new THREE.Color(parameters.insideColor);
    
    const galaxyColors = parameters.colors.map(c => new THREE.Color(c));
    for (let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;
        let radius = Math.random() * parameters.radius;
        if (radius < 1.2) radius += 1.2;
        const spinAngle = radius * parameters.spin;
        const branchAngle = (i % parameters.branches) / parameters.branches * Math.PI * 2;
        const rX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const rY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const rZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + rX;
        positions[i3 + 1] = rY / 2;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rZ;
       
       
        const t = radius / parameters.radius;

        let color = new THREE.Color();

        if (t < 0.25) {

            color.copy(galaxyColors[0]).lerp(
                galaxyColors[1],
                t / 0.25
            );

        } else if (t < 0.50) {

            color.copy(galaxyColors[1]).lerp(
                galaxyColors[2],
                (t - 0.25) / 0.25
            );

        } else if (t < 0.75) {

            color.copy(galaxyColors[2]).lerp(
                galaxyColors[3],
                (t - 0.50) / 0.25
            );

        } else {

            color.copy(galaxyColors[3]).lerp(
                galaxyColors[4],
                (t - 0.75) / 0.25
            );

        }

        colors[i3]     = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
    
    
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    material = new THREE.PointsMaterial({ size: parameters.size, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true });
    points = new THREE.Points(geometry, material);
    scene.add(points);
};*/


const generateGalaxy = () => {
    geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);
    
    const galaxyColors = parameters.colors.map(color => new THREE.Color(color));
    for (let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;
        let radius = Math.random() * parameters.radius;
        if (radius < 1.2) radius += 1.2;
        const spinAngle = radius * parameters.spin;
        const branchAngle = (i % parameters.branches) / parameters.branches * Math.PI * 2;
        const rX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const rY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const rZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + rX;
        positions[i3 + 1] = rY / 2;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rZ;
        

        const t = radius / parameters.radius;

        // Número de segmentos entre colores
        const segments = galaxyColors.length - 1;

        // Escala t al número de segmentos
        const scaled = t * segments;

        // Índice del color inicial
        const index = Math.min(
            Math.floor(scaled),
            segments - 1
        );

        // Interpolación local entre esos dos colores
        const localT = scaled - index;

        // Color resultante
        const mixedColor = galaxyColors[index]
            .clone()
            .lerp(galaxyColors[index + 1], localT);

        colors[i3]     = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
            
    
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    material = new THREE.PointsMaterial({ size: parameters.size, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true });
    points = new THREE.Points(geometry, material);
    scene.add(points);
};


/*const generateGalaxy = () => {
    geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);
    
    const colorInside = new THREE.Color(parameters.insideColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);
    for (let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;
        let radius = Math.random() * parameters.radius;
        if (radius < 1.2) radius += 1.2;
        const spinAngle = radius * parameters.spin;
        const branchAngle = (i % parameters.branches) / parameters.branches * Math.PI * 2;
        const rX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const rY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        const rZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
        positions[i3] = Math.cos(branchAngle + spinAngle) * radius + rX;
        positions[i3 + 1] = rY / 2;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + rZ;
        const mixedColor = colorInside.clone();
        mixedColor.lerp(colorOutside, radius / parameters.radius);
        mixedColor.lerp(new THREE.Color('#0ee61c'), .5*radius / parameters.radius);
        colors[i3] = mixedColor.r; colors[i3 + 1] = mixedColor.g; colors[i3 + 2] = mixedColor.b;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    material = new THREE.PointsMaterial({ size: parameters.size, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true });
    points = new THREE.Points(geometry, material);
    scene.add(points);
};*/



const heartPoint = (t) => ({
    x: 16 * Math.pow(Math.sin(t), 3) * 0.13,
    y: (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.13
});
const insideHeart = (x, y) => {
    const X = x / 1.2, Y = y / 1.2;
    return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y < 0;
};

const generateJet = () => {
    jetGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.jetCount * 3);
    const colors = new Float32Array(parameters.jetCount * 3);
    jetVelocities = [];
    const heartCenterY = 3.2;
    let placed = 0;
    while (placed < parameters.jetCount) {
        const i3 = placed * 3;
        let px, py;
        if (Math.random() < 0.7) {
            const tParam = Math.random() * Math.PI * 2;
            const hp = heartPoint(tParam);
            const jitter = (Math.random() - 0.5) * 0.18;
            const len = Math.sqrt(hp.x * hp.x + hp.y * hp.y) + 0.001;
            px = hp.x + (hp.x / len) * jitter;
            py = hp.y + (hp.y / len) * jitter;
        } else {
            let attempts = 0;
            do { px = (Math.random() - 0.5) * 5; py = (Math.random() - 0.5) * 5 + 0.4; attempts++; if (attempts > 30) { px = 0; py = 0; break; } } while (!insideHeart(px, py));
        }
        const pz = (Math.random() - 0.5) * 0.4;
        positions[i3] = 0; positions[i3 + 1] = 0; positions[i3 + 2] = 0;
        jetVelocities.push({
            basePx: px, basePy: py + heartCenterY, basePz: pz,
            phase: Math.random() * Math.PI * 2, freq: 0.5 + Math.random() * 0.8,
            amp: 0.04 + Math.random() * 0.08,
            emergeDelay: Math.random() * 0.9, emergeDuration: 0.7 + Math.random() * 0.7
        });

        const tt = Math.random();
        colors[i3] = 0.9 + tt * 0.1;    // High Red
        colors[i3 + 1] = tt * 0.05;       // Low Green
        colors[i3 + 2] = tt * 0.1;        // Low Blue
        placed++;
    }
    jetGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    jetGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    jetMaterial = new THREE.PointsMaterial({ size: 0.056, sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, transparent: true, opacity: 0.95 });
    jetPoints = new THREE.Points(jetGeometry, jetMaterial);
    scene.add(jetPoints);
};


const generateBgStars = () => {
    const starGeo = new THREE.BufferGeometry();
    const starCount = 4000;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        const r = 30 + Math.random() * 120;
        const theta = 2 * Math.PI * Math.random();
        const phi = Math.acos(2 * Math.random() - 1);
        starPos[i3] = r * Math.sin(phi) * Math.cos(theta);
        starPos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        starPos[i3 + 2] = r * Math.cos(phi);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xaaaaaa, size: 0.04, sizeAttenuation: true, transparent: true, opacity: 0.6, depthWrite: false })));
};

/*
const generateHyperspace = () => {
    hyperspaceGroup = new THREE.Group();
    camera.add(hyperspaceGroup);
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64; spriteCanvas.height = 64;
    const sctx = spriteCanvas.getContext('2d');
    const glow = sctx.createRadialGradient(32, 32, 0, 32, 32, 31);

    //glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(0.35, 'rgba(255,255,255,0.9)');
    //glow.addColorStop(0, 'rgba(55,150,155,1)'); 
    //glow.addColorStop(0.35, 'rgba(1,255,255,0.9)');
    //glow.addColorStop(0.7, 'rgba(255,255,255,0.25)'); 
    //glow.addColorStop(1, 'rgba(255,255,255,0)');

    glow.addColorStop(0,'rgba(255,120,220,1)');
    glow.addColorStop(0.35,'rgba(255,80,180,0.9)');
    glow.addColorStop(0.7,'rgba(255,255,255,0.3)');
    glow.addColorStop(1,'rgba(255,255,255,0)');

    sctx.fillStyle = glow; sctx.fillRect(0, 0, 64, 64);
    const sprite = new THREE.CanvasTexture(spriteCanvas);
    const tube = 2.5;

    const geo = new THREE.TorusGeometry(10, tube, 3, 6, Math.PI * 2);
    const colors = [0xff0044, 0xff2a6d, 0xff7b9c];
    const totalGroup = 58; let accRotation = 0;
    hyperspaceRings = [];
    for (let i = 0; i < totalGroup * 3; i++) {
        const mat = new THREE.PointsMaterial({ size: 0.38 + Math.random() * 0.38, sizeAttenuation: true, map: sprite, alphaTest: 0.04, transparent: true, opacity: 0, color: colors[i % 3], blending: THREE.AdditiveBlending, depthWrite: false });
        const ring = new THREE.Points(geo, mat);
        ring.position.z = -10 - Math.floor(i / 3) * tube * 2;
        ring.rotation.z = accRotation + (Math.PI * 2 / 18) * (i % 3);
        ring.scale.setScalar(0.78 + Math.random() * 0.34);
        ring.frustumCulled = false;
        if (i % 3 === 2) accRotation = Math.PI * 2 * Math.random();
        hyperspaceRings.push(ring);
        hyperspaceGroup.add(ring);
    }
};
*/



const generateHyperspace = () => {
    hyperspaceGroup = new THREE.Group();
    camera.add(hyperspaceGroup);
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64; spriteCanvas.height = 64;
    const sctx = spriteCanvas.getContext('2d');
    const glow = sctx.createRadialGradient(32, 32, 0, 32, 32, 31);

    glow.addColorStop(0.00, 'rgba(255,255,255,1)');
    glow.addColorStop(0.18, 'rgba(180,235,255,1)');
    glow.addColorStop(0.40, 'rgba(90,190,255,0.95)');
    glow.addColorStop(0.65, 'rgba(0,120,255,0.45)');
    glow.addColorStop(1.00, 'rgba(0,30,80,0)');

    sctx.fillStyle = glow; sctx.fillRect(0, 0, 64, 64);
    const sprite = new THREE.CanvasTexture(spriteCanvas);
    const tube = 2.5;

    const geo = new THREE.TorusGeometry(10, tube, 3, 6, Math.PI * 2);
    const colors = [
    0xFFFFFF,
    0xC8F4FF,
    0x87DAFF,
    0x4DBEFF,
    0x2A92FF,
    0x1565FF,
    0x0A3AC7,
    0x041A66
];
    const totalGroup = 58; let accRotation = 0;
    hyperspaceRings = [];
    for (let i = 0; i < totalGroup * 3; i++) {
        const mat = new THREE.PointsMaterial({ size: 0.45 + Math.random() * 0.55, sizeAttenuation: true, map: sprite, alphaTest: 0.04, transparent: true, opacity: 0.9, color: colors[i % colors.length], blending: THREE.AdditiveBlending, depthWrite: false });
        const ring = new THREE.Points(geo, mat);
        ring.position.z = -10 - Math.floor(i / 3) * tube * 2;
        ring.rotation.z = accRotation + (Math.PI * 2 / 18) * (i % 3);
        ring.scale.setScalar(0.78 + Math.random() * 0.34);
        ring.frustumCulled = false;
        if (i % 3 === 2) accRotation = Math.PI * 2 * Math.random();
        hyperspaceRings.push(ring);
        hyperspaceGroup.add(ring);
    }
};










// ── Paneles orbitales ──
const plateGroup = new THREE.Group();
scene.add(plateGroup);
const plateMeshes = [];
const plates = window.plates;

function createCenteredPlateTexture(src, fallbackCanvas) {
    const size = 1024;
    const cvs = document.createElement('canvas');
    cvs.width = size;
    cvs.height = size;
    const ctx = cvs.getContext('2d');
    ctx.drawImage(fallbackCanvas, 0, 0, size, size);

    const tex = new THREE.CanvasTexture(cvs);
    tex.anisotropy = 28;
    tex.needsUpdate = true;

    if (!src) return tex;

    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
        const scale = Math.max(size / image.width, size / image.height);
        const drawW = image.width * scale;
        const drawH = image.height * scale;
        const drawX = (size - drawW) / 2;
        const drawY = (size - drawH) / 2;
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(image, drawX, drawY, drawW, drawH);
        tex.needsUpdate = true;
    };
    image.src = src;
    return tex;
}

plates.forEach((p, i) => {
    p.aspectX = 1; p.aspectY = 1;

    const fallbackCanvas = window.makePlateCanvas(p, i * 137, 512);
    const canvasTex = createCenteredPlateTexture(p.src, fallbackCanvas);

    const geo = new THREE.CircleGeometry(1.05 * 0.5, 96);
    const mat = new THREE.MeshBasicMaterial({ map: canvasTex, color: 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 1, toneMapped: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData = { plate: p, index: i };


    //const ring = i % 2; // orbitas
    //const idxInRing = Math.floor(i / 2);
    //const platesPerRing = Math.ceil(plates.length / 2);
    
    const totalRings = 4;

    const ring = i % totalRings;
    const idxInRing = Math.floor(i / totalRings);
    const platesPerRing = Math.ceil(plates.length / totalRings);

    const baseAngle = (idxInRing / platesPerRing) * Math.PI * 2;
    //const radius = ring === 0 ? 4.2 : 6.8;

    const ringRadius = [
        3.5,
        5.0,
        6.5,
        8.0
    ];

    const radius = ringRadius[ring];
    

    //const tilt = ring === 0 ? 0.15 : -0.2;
    const ringTilt = [
        0.15,
        -0.20,
        0.30,
        -0.10
    ];

const tilt = ringTilt[ring];
    const yOff = (ring === 0 ? 0.8 : -0.5) + Math.sin(i) * 0.25;

    const ringSpeed = [
        0.06,
        -0.04,
        0.03,
        -0.02
    ];

    plateMeshes.push({ mesh, radius, baseAngle, speed: ringSpeed[ring], tilt, yOffset: yOff, wobblePhase: i * 0.7 });
    plateGroup.add(mesh);
});

generateBlackHole(); 
generateGalaxy(); 
generateJet(); 
generateBgStars(); 
generateHyperspace();

// ── Frases flotantes ──
const textGroup = new THREE.Group();
scene.add(textGroup);
const textMeshes = [];

const ambientPhrases = ["❤️","En esta vida", "y en la siguiente", "Me encantas", "❤️", "Te amo", "Al fin te encontre", "11/04/26", "❤️", "Feliz cumpleaños", "7/06/26", "Casate conmigo", "17/05/26", "❤️",     "En esta vida", "y en la siguiente", "❤️", "Me encantas", "Te amo", "Amo tus ojos", "❤️", "11/04/26", "Feliz cumpleaños", "❤️", "7/06/26", "Amo tu sonrisa", "17/05/26", "❤️",  "En esta vida", "❤️", "y en la siguiente", "Amo tu corazon", "Te amo","❤️", "Te encontre", "11/04/26", "❤️", "Feliz cumpleaños", "7/06/26", "Casate conmigo", "❤️","17/05/26",   "En esta vida", "y en la siguiente","❤️", "Me encantan tus ojos", "Te amo", "Me encanta tu sonrisa","❤️", "11/04/26", "Feliz cumpleaños", "7/06/26", "","❤️", "17/05/26", "❤️"];
//const ambientPhrases = [""];

ambientPhrases.forEach((txt, i) => {
    const cvs = document.createElement('canvas');
    cvs.width = 1024; cvs.height = 128;
    const ctx = cvs.getContext('2d');
    ctx.shadowColor = 'rgba(255,0,50,1)'; ctx.shadowBlur = 24;//Contorno de letra
    ctx.fillStyle = 'rgba(255,230,240,1)'; ctx.font = 'bold 58px monospace';//relleno de letra
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, 512, 64); ctx.shadowBlur = 8; ctx.fillText(txt, 512, 64);
    const tex = new THREE.CanvasTexture(cvs);
    tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(4.4, 0.56);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 1.0 });
    const mesh = new THREE.Mesh(geo, mat);
    
    
    /*const baseAngle = (i / ambientPhrases.length) * Math.PI * 2 + (i * 0.37);
    const radius = 4 + (i % 5) * 1.3;
    const yLevel = Math.sin(i * 1.7) * 0.15;
    textMeshes.push({ mesh, baseAngle, radius, yLevel, speed: 0.03 + (i % 3) * 0.008, phase: i * 0.5 });
    */

    const ringRadius = [4.2, 5.8, 7.4, 9.0];
    const ringSpeed  = [0.06, -0.04, 0.03, -0.02];
    const totalRings = ringRadius.length;

    const ring = i % totalRings;
    const indexInRing = Math.floor(i / totalRings);
    const phrasesPerRing = Math.ceil(ambientPhrases.length / totalRings);

    // Distribuye uniformemente las frases dentro de cada órbita
    const baseAngle =
        (indexInRing / phrasesPerRing) * Math.PI * 2 +
        ring * (Math.PI / totalRings);

    // Usa el radio real de la órbita
    const radius = ringRadius[ring];

    // Un pequeño desplazamiento vertical para que no queden perfectamente planas
    const yLevel =
        (ring - (totalRings - 1) / 2) * 0.35 +
        Math.sin(i * 1.7) * 0.12;

    // Cada órbita gira a la misma velocidad que los paneles
    const speed = ringSpeed[ring];

    textMeshes.push({
        mesh,
        baseAngle,
        radius,
        yLevel,
        speed,
        phase: i * 0.5,
        ring
    });
    
    
    
    textGroup.add(mesh);
});

if (points) points.visible = false;
[accretionMesh, accretionMeshHalo, accretionPoints, blackHoleMesh, jetPoints].forEach(o => { if (o) o.visible = false; });
if (hyperspaceGroup) hyperspaceGroup.visible = true;
plateMeshes.forEach(d => { d.mesh.visible = false; d.mesh.scale.set(0.001, 0.001, 0.001); });
textMeshes.forEach(tx => { tx.mesh.visible = false; tx.mesh.scale.set(0.001, 0.001, 0.001); });
camera.position.set(40, 25, 50);

const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
const easeOutBack = x => { const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const setPlateScale = (mesh, scale) => { mesh.scale.setScalar(scale); };

const getExperienceTime = () => experienceStarted ? (performance.now() - experienceStartMs) / 1000 : 0;

const startExperience = () => {
    if (experienceStarted) return;
    experienceStarted = true;
    experienceStartMs = performance.now();
    startOverlay.classList.add('hidden');
    window.dispatchEvent(new CustomEvent('experienceStarted'));

    window.addEventListener('experienceStarted', () => {
    player.playVideo();
});
    player.setVolume(50); // 0 - 100
};

startButton.addEventListener('click', startExperience); // de inicio a imagenes
//startOverlay.addEventListener('click', startExperience);


const tick = () => {
    const t = getExperienceTime();

    if (t < 9) {
        const p = easeOutCubic(Math.min(1, t / 9));
        camera.position.lerpVectors(new THREE.Vector3(40, 25, 50), new THREE.Vector3(3.5, 2.5, 6), p);
        controls.enabled = false;
    } else {
        controls.enabled = true;
        if (musicWrapper && musicWrapper.style.display !== 'flex') musicWrapper.style.display = 'flex';
    }

    if (hyperspaceGroup) {
        const introFadeIn = smoothstep(0.1, 1.4, t);
        const introFadeOut = 1 - smoothstep(3.4, 5.0, t);
        const strength = introFadeIn * introFadeOut;
        hyperspaceGroup.visible = strength > 0.005;
        hyperspaceGroup.rotation.z = t * 0.55;
        hyperspaceSpeed = hyperspaceSpeed + ((strength > 0.55 ? 1.65 : 0.2) - hyperspaceSpeed) * 0.025;
        hyperspaceRings.forEach((ring, i) => {
            ring.position.z += hyperspaceSpeed;
            ring.rotation.z += 0.012 + (i % 3) * 0.004;
            ring.material.opacity = strength * strength * (0.5 + (i % 3) * 0.18);
            if (ring.position.z > -8) { ring.position.z = -150; ring.rotation.z = Math.random() * Math.PI * 2; }
        });
    }

    if (t > 0.8 && blackHoleMesh) {
        blackHoleMesh.visible = accretionMesh.visible = accretionMeshHalo.visible = accretionPoints.visible = true;
        const s = easeOutBack(Math.min(1, (t - 0.8) / 2.2));
        [blackHoleMesh, accretionMesh, accretionMeshHalo, accretionPoints].forEach(o => o.scale.setScalar(s));
    }
    if (t > 2.5 && points) {
        points.visible = true;
        const p = Math.min(1, (t - 2.5) / 4.5);
        points.rotation.y = t * (0.05 + (1 - p) * 1.5);
        points.scale.setScalar(easeOutCubic(p));
    } else if (points) { points.rotation.y = t * 0.05; }

    if (t > 4.4 && jetPoints) {
        jetPoints.visible = true; jetPoints.material.opacity = 0.95;
        const heartT = t - 4.4;
        const pos = jetPoints.geometry.attributes.position.array;
        for (let i = 0; i < parameters.jetCount; i++) {
            const i3 = i * 3, v = jetVelocities[i];
            const localT = heartT - v.emergeDelay;
            if (localT <= 0) { pos[i3] = 0; pos[i3 + 1] = 0; pos[i3 + 2] = 0; continue; }
            const p = Math.min(1, localT / v.emergeDuration);
            const eased = 1 - Math.pow(1 - p, 3);
            const beat = 1 + Math.sin(t * 2.2) * 0.04;
            const wob = Math.sin(t * v.freq + v.phase) * v.amp;
            const fx = v.basePx * beat + Math.cos(v.phase) * wob * 0.3;
            const fy = (v.basePy - 3.2) * beat + 3.2 + Math.sin(v.phase * 1.3) * wob * 0.3;
            const fz = v.basePz + Math.sin(t * v.freq * 0.7 + v.phase) * 0.15;
            const arcY = Math.sin(eased * Math.PI) * 0.6;
            pos[i3] = fx * eased; pos[i3 + 1] = fy * eased + arcY * (1 - eased); pos[i3 + 2] = fz * eased;
        }
        jetPoints.geometry.attributes.position.needsUpdate = true;
    }

    plateMeshes.forEach((d, i) => {
        if (t > 5.8 + i * 0.12) {
            d.mesh.visible = true;
            const localP = Math.min(1, (t - 5.8 - i * 0.12) / 1.8);
            const eased = easeOutCubic(localP);
            const angle = d.baseAngle + t * d.speed;
            const fx = Math.cos(angle) * d.radius, fz = Math.sin(angle) * d.radius;
            const fy = d.yOffset + Math.sin(t * 0.4 + d.wobblePhase) * 0.3 + Math.sin(angle) * d.tilt;
            d.mesh.position.set(fx * eased, fy * eased, fz * eased);
            setPlateScale(d.mesh, eased);
            d.mesh.material.opacity = eased;
            d.mesh.lookAt(camera.position);
            d._intro = localP < 1;
        }
    });

    textMeshes.forEach((tx, i) => {
        if (t > 7.0 + i * 0.08) {
            tx.mesh.visible = true;
            const localP = Math.min(1, (t - 7.0 - i * 0.08) / 1.8);
            const eased = easeOutCubic(localP);
            const angle = tx.baseAngle + t * tx.speed;
            const fx = Math.cos(angle) * tx.radius, fz = Math.sin(angle) * tx.radius;
            const fy = tx.yLevel + Math.sin(t * 0.3 + tx.phase) * 0.05;
            tx.mesh.position.set(fx * eased, fy * eased, fz * eased);
            tx.mesh.scale.setScalar(eased);
            tx.mesh.material.opacity = (0.9 + Math.sin(t * 0.6 + tx.phase) * 0.1) * eased;
            tx.mesh.lookAt(camera.position);
            tx._intro = localP < 1;
        }
    });

    if (accretionPoints?.visible) accretionPoints.rotation.y = t * 2.0;
    if (accretionMesh?.visible) accretionMesh.rotation.z = t * 1.5;
    if (accretionMeshHalo?.visible) accretionMeshHalo.rotation.z = -t * 0.5;

    if (jetPoints?.visible) {
        const colArr = jetPoints.geometry.attributes.color.array;
        for (let i = 0; i < parameters.jetCount; i++) {
            const i3 = i * 3, v = jetVelocities[i];
            const flick = 0.78 + Math.sin(t * 3 + v.phase) * 0.12;
            colArr[i3] = 1.0 * flick;
            colArr[i3 + 1] = (Math.sin(v.phase) * 0.05) * flick;
            colArr[i3 + 2] = (Math.cos(v.phase) * 0.05) * flick;
        }
        jetPoints.geometry.attributes.color.needsUpdate = true;
    }

    plateMeshes.forEach(d => {
        if (d._intro || !d.mesh.visible) return;
        const angle = d.baseAngle + t * d.speed;
        const x = Math.cos(angle) * d.radius, z = Math.sin(angle) * d.radius;
        const y = d.yOffset + Math.sin(t * 0.4 + d.wobblePhase) * 0.3 + Math.sin(angle) * d.tilt;
        d.mesh.position.set(x, y, z);
        setPlateScale(d.mesh, 1);
        d.mesh.lookAt(camera.position);
    });

    textMeshes.forEach(tx => {
        if (tx._intro || !tx.mesh.visible) return;
        const angle = tx.baseAngle + t * tx.speed;
        const x = Math.cos(angle) * tx.radius, z = Math.sin(angle) * tx.radius;
        const y = tx.yLevel + Math.sin(t * 0.3 + tx.phase) * 0.05;
        tx.mesh.position.set(x, y, z);
        tx.mesh.lookAt(camera.position);
        tx.mesh.material.opacity = 0.9 + Math.sin(t * 0.6 + tx.phase) * 0.1;
    });

    controls.update();
    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
};
tick();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = null;

canvas.addEventListener('pointerdown', e => { pointerDownPos = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', e => {
    if (!pointerDownPos) return;
    const dx = e.clientX - pointerDownPos.x, dy = e.clientY - pointerDownPos.y;
    pointerDownPos = null;
    if (Math.hypot(dx, dy) > 5 || getExperienceTime() < 9) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(plateMeshes.map(d => d.mesh).filter(m => m.visible), false);
    if (hits.length > 0) showPlateMessage(hits[0].object.userData.plate, hits[0].object.userData.index);
});
canvas.addEventListener('pointermove', e => {
    if (getExperienceTime() < 9) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(plateMeshes.map(d => d.mesh).filter(m => m.visible), false);
    canvas.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
});

const overlay = document.getElementById('message-overlay');
const titleEl = document.getElementById('message-title');
const textEl = document.getElementById('message-text');
const msgImg = document.getElementById('message-image');
const msgImgBg = document.getElementById('message-image-bg');
const closeBtn = document.getElementById('message-close');

function showPlateMessage(plate, idx) {
    titleEl.textContent = plate.name;
    textEl.textContent = plate.message;
    if (plate.src) {
        msgImg.src = plate.src;
        msgImgBg.src = plate.src;
    } else {
        const cvs = window.makePlateCanvas(plate, idx * 137, 512);
        msgImg.src = cvs.toDataURL();
        msgImgBg.src = cvs.toDataURL();
    }
    overlay.classList.add('show');
}

closeBtn.addEventListener('click', () => overlay.classList.remove('show'));
overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('show'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') overlay.classList.remove('show'); });



(function () {
    const music = document.getElementById('backgroundMusic');
    const musicBtn = document.getElementById('musicBtn');
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeControl = document.getElementById('volumeControl');
    if (!music || !musicBtn || !volumeSlider || !volumeControl) return;

    let hideVolumeTimeout = null;
    music.volume = 0.5;

    window.addEventListener('experienceStarted', function () {
        music.load();
        music.play().then(function () {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
        }).catch(function () {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
        });
    });

    musicBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (music.paused) {
            music.play().then(function () {
                playIcon.style.display = 'none';
                pauseIcon.style.display = 'block';
            }).catch(function () { });
        } else {
            music.pause();
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
        }
        if (!volumeControl.classList.contains('visible')) {
            volumeControl.classList.add('visible');
            clearTimeout(hideVolumeTimeout);
            hideVolumeTimeout = setTimeout(function () { volumeControl.classList.remove('visible'); }, 2000);
        } else {
            volumeControl.classList.remove('visible');
        }
    });

    volumeSlider.addEventListener('input', function (e) {
        music.volume = e.target.value;
        clearTimeout(hideVolumeTimeout);
        volumeControl.classList.add('visible');
    });
    volumeSlider.addEventListener('change', function () {
        hideVolumeTimeout = setTimeout(function () { volumeControl.classList.remove('visible'); }, 2000);
    });
    volumeControl.addEventListener('mouseenter', function () { clearTimeout(hideVolumeTimeout); });
    volumeControl.addEventListener('mouseleave', function () {
        hideVolumeTimeout = setTimeout(function () { volumeControl.classList.remove('visible'); }, 2000);
    });
    volumeSlider.addEventListener('touchstart', function (e) { e.stopPropagation(); clearTimeout(hideVolumeTimeout); });
    volumeSlider.addEventListener('touchend', function () {
        hideVolumeTimeout = setTimeout(function () { volumeControl.classList.remove('visible'); }, 2000);
    });
    document.addEventListener('click', function (e) {
        if (!volumeControl.contains(e.target) && !musicBtn.contains(e.target)) {
            volumeControl.classList.remove('visible');
            clearTimeout(hideVolumeTimeout);
        }
    });
})();


