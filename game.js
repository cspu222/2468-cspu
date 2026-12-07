
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ==================================
// CSPU OPEN WORLD V2
// ==================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc5df);
scene.fog = new THREE.Fog(0x9bc5df, 90, 280);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.getElementById('game').appendChild(renderer.domElement);

// ==================================
// LIGHTING
// ==================================

scene.add(new THREE.HemisphereLight(
  0xcceaff, 0x66604e, 2
));

const sun = new THREE.DirectionalLight(0xfff0d6, 3);
sun.position.set(70, 100, 40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;
scene.add(sun);

// ==================================
// MATERIALS
// ==================================

const mat = (color, roughness = 0.9) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness
  });

const grassMat = mat(0x637e50);
const roadMat = mat(0x303338);
const sidewalkMat = mat(0xa5a49e);
const whiteMat = mat(0xffffff);
const blackMat = mat(0x202020);

// ==================================
// OBJECT HELPER
// ==================================

function box(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// ==================================
// GROUND
// ==================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(500, 500),
  grassMat
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ==================================
// CITY ROADS
// ==================================

for (let i = -120; i <= 120; i += 40) {

  const road1 = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 300),
    roadMat
  );

  road1.rotation.x = -Math.PI / 2;
  road1.position.set(i, 0.03, 0);
  scene.add(road1);

  const road2 = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 12),
    roadMat
  );

  road2.rotation.x = -Math.PI / 2;
  road2.position.set(0, 0.04, i);
  scene.add(road2);

  // Road lane markings
  for (let j = -130; j <= 130; j += 12) {
    box(0.16, 0.025, 5, whiteMat, i, 0.07, j);
    box(5, 0.025, 0.16, whiteMat, j, 0.08, i);
  }

  // Sidewalks
  box(16, 0.25, 300, sidewalkMat, i - 14, 0.1, 0);
  box(16, 0.25, 300, sidewalkMat, i + 14, 0.1, 0);
  box(300, 0.25, 16, sidewalkMat, 0, 0.1, i - 14);
  box(300, 0.25, 16, sidewalkMat, 0, 0.1, i + 14);
}

// ==================================
// BUILDINGS
// ==================================

const buildingColors = [
  0xb7b3a7,
  0xd1c1a7,
  0x9aabb6,
  0xb6b0a2,
  0x777f8a,
  0xd5d1c5
];

const windowMat = new THREE.MeshStandardMaterial({
  color: 0x8fc7d9,
  roughness: 0.25,
  metalness: 0.2
});

for (let x = -120; x <= 120; x += 40) {
  for (let z = -120; z <= 120; z += 40) {

    for (let sideX of [-1, 1]) {
      for (let sideZ of [-1, 1]) {

        const bx = x + sideX * 14;
        const bz = z + sideZ * 14;

        if (Math.abs(bx) < 8 && Math.abs(bz) < 8) continue;

        const height = 12 + Math.random() * 28;
        const width = 10 + Math.random() * 4;

        const building = box(
          width, height, width,
          mat(buildingColors[
            Math.floor(Math.random() * buildingColors.length)
          ]),
          bx, height / 2, bz
        );

        // Windows on front
        for (let floor = 2; floor < height - 2; floor += 4) {
          for (let win = -3; win <= 3; win += 3) {
            const windowMesh = new THREE.Mesh(
              new THREE.BoxGeometry(1.3, 1.7, 0.12),
              windowMat
            );

            windowMesh.position.set(
              bx + win,
              floor,
              bz + sideZ * (width / 2 + 0.08)
            );

            scene.add(windowMesh);
          }
        }
      }
    }
  }
}

// ==================================
// TREES
// ==================================

const trunkMat = mat(0x65412b);
const leavesMat = mat(0x315f32);

function createTree(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.45, 3, 8),
    trunkMat
  );

  trunk.position.set(x, 1.5, z);
  trunk.castShadow = true;
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 10, 8),
    leavesMat
  );

  leaves.position.set(x, 4, z);
  leaves.castShadow = true;
  scene.add(leaves);
}

for (let x = -120; x <= 120; x += 40) {
  for (let z = -120; z <= 120; z += 40) {
    createTree(x + 9, z + 9);
  }
}

// ==================================
// HUMAN CHARACTER CREATOR
// ==================================

function createHuman(shirtColor, pantsColor, skinColor) {

  const human = new THREE.Group();

  const skin = mat(skinColor);
  const shirt = mat(shirtColor);
  const pants = mat(pantsColor);
  const shoes = mat(0x282828);
  const hair = mat(0x29221e);

  function addPart(parent, geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Torso
  addPart(human,
    new THREE.CapsuleGeometry(0.34, 0.55, 5, 10),
    shirt, 0, 1.3, 0);

  // Neck
  addPart(human,
    new THREE.CylinderGeometry(0.11, 0.13, 0.2, 10),
    skin, 0, 1.77, 0);

  // Head
  const head = addPart(human,
    new THREE.SphereGeometry(0.25, 16, 16),
    skin, 0, 2.05, 0);

  // Hair
  addPart(human,
    new THREE.SphereGeometry(0.255, 16, 10, 0, Math.PI * 2, 0, 1.2),
    hair, 0, 2.12, 0);

  // Nose
  addPart(human,
    new THREE.SphereGeometry(0.055, 8, 8),
    skin, 0, 2.02, 0.245);

  // Arms with pivot animation
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.4, 1.58, 0);
  human.add(leftArm);

  addPart(leftArm,
    new THREE.CapsuleGeometry(0.105, 0.5, 4, 8),
    shirt, 0, -0.28, 0);

  addPart(leftArm,
    new THREE.SphereGeometry(0.11, 8, 8),
    skin, 0, -0.58, 0);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.4, 1.58, 0);
  human.add(rightArm);

  addPart(rightArm,
    new THREE.CapsuleGeometry(0.105, 0.5, 4, 8),
    shirt, 0, -0.28, 0);

  addPart(rightArm,
    new THREE.SphereGeometry(0.11, 8, 8),
    skin, 0, -0.58, 0);

  // Legs
  const legs = [];

  for (let side of [-1, 1]) {
    const leg = new THREE.Group();

    leg.position.set(side * 0.18, 0.75, 0);
    human.add(leg);

    addPart(leg,
      new THREE.CapsuleGeometry(0.13, 0.55, 4, 8),
      pants, 0, -0.3, 0);

    addPart(leg,
      new THREE.BoxGeometry(0.25, 0.13, 0.4),
      shoes, 0, -0.65, 0.1);

    legs.push(leg);
  }

  human.userData.legs = legs;
  human.userData.arms = [leftArm, rightArm];

  return human;
}

// ==================================
// PLAYER
// ==================================

const player = createHuman(
  0x177a58,
  0x252b36,
  0xb87952
);

scene.add(player);
player.position.set(0, 0, 0);

let playerAngle = Math.PI;
let walkTime = 0;

// ==================================
// NPC SYSTEM
// ==================================

const npcs = [];
const npcColors = [
  0xb52f35, 0x315ca4, 0xb5a02c,
  0x8246a2, 0xe0e0e0, 0xd27632,
  0x267e8b, 0x73523b, 0x426b40,
  0x8d5860, 0x48556d, 0x987f42,
  0x2f7c65, 0x6c526d, 0x9c6040
];

for (let i = 0; i < 15; i++) {

  const npc = createHuman(
    npcColors[i],
    0x282b38,
    [0xb87952, 0x9c6747, 0xe0ad83][i % 3]
  );

  const side = Math.random() > 0.5 ? 1 : -1;

  npc.position.set(
    Math.floor(Math.random() * 5) * 40 + side * 14,
    0,
    Math.random() * 200 - 100
  );

  npc.userData.target = new THREE.Vector3(
    npc.position.x,
    0,
    npc.position.z + (Math.random() - 0.5) * 40
  );

  npc.userData.speed = 1.2 + Math.random() * 0.7;
  npc.userData.phase = Math.random() * 6;

  scene.add(npc);
  npcs.push(npc);
}

// ==================================
// MOBILE JOYSTICK
// ==================================

const joystick = document.getElementById('joystick');
const stick = document.getElementById('stick');

let joyX = 0;
let joyY = 0;
let pointer = null;

function joystickMove(e) {
  const rect = joystick.getBoundingClientRect();

  let x = e.clientX - rect.left - rect.width / 2;
  let y = e.clientY - rect.top - rect.height / 2;

  const length = Math.hypot(x, y);
  const max = 42;

  if (length > max) {
    x = x / length * max;
    y = y / length * max;
  }

  joyX = x / max;
  joyY = y / max;

  stick.style.transform = `translate(${x}px, ${y}px)`;
}

joystick.addEventListener('pointerdown', e => {
  pointer = e.pointerId;
  joystick.setPointerCapture(pointer);
  joystickMove(e);
});

joystick.addEventListener('pointermove', e => {
  if (e.pointerId === pointer) joystickMove(e);
});

function resetJoystick() {
  pointer = null;
  joyX = 0;
  joyY = 0;
  stick.style.transform = 'translate(0,0)';
}

joystick.addEventListener('pointerup', resetJoystick);
joystick.addEventListener('pointercancel', resetJoystick);

// ==================================
// RUN BUTTON
// ==================================

let isRunning = false;
const runButton = document.getElementById('run');

runButton.addEventListener('pointerdown', e => {
  isRunning = true;
  runButton.setPointerCapture(e.pointerId);
});

runButton.addEventListener('pointerup', () => isRunning = false);
runButton.addEventListener('pointercancel', () => isRunning = false);

// ==================================
// KEYBOARD
// ==================================

const keys = {};

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
});

// ==================================
// GAME LOOP
// ==================================

const clock = new THREE.Clock();
const up = new THREE.Vector3(0, 1, 0);

function animate() {

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;

  // Player input
  let forward = -joyY;
  let right = joyX;

  if (keys['w'] || keys['arrowup']) forward = 1;
  if (keys['s'] || keys['arrowdown']) forward = -1;
  if (keys['a'] || keys['arrowleft']) right = -1;
  if (keys['d'] || keys['arrowright']) right = 1;

  const input = new THREE.Vector3(right, 0, -forward);
  const moving = input.length() > 0.12;

  if (moving) {

    input.normalize();

    const speed = isRunning ? 8 : 4;
    player.position.addScaledVector(input, speed * delta);

    playerAngle = Math.atan2(input.x, input.z);

    player.rotation.y = playerAngle;

    walkTime += delta * (isRunning ? 12 : 8);

  }

  // Character animation
  const swing = moving ? Math.sin(walkTime) * 0.55 : 0;

  player.userData.legs[0].rotation.x = swing;
  player.userData.legs[1].rotation.x = -swing;

  player.userData.arms[0].rotation.x = -swing;
  player.userData.arms[1].rotation.x = swing;

  // NPC AI
  npcs.forEach(npc => {

    const target = npc.userData.target;

    const dx = target.x - npc.position.x;
    const dz = target.z - npc.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance < 1.5) {

      npc.userData.target.set(
        npc.position.x + (Math.random() - 0.5) * 30,
        0,
        npc.position.z + (Math.random() - 0.5) * 30
      );

    } else {

      const angle = Math.atan2(dx, dz);

      npc.rotation.y = angle;

      npc.position.x +=
        Math.sin(angle) * npc.userData.speed * delta;

      npc.position.z +=
        Math.cos(angle) * npc.userData.speed * delta;

      const phase = elapsed * 6 + npc.userData.phase;

      npc.userData.legs[0].rotation.x =
        Math.sin(phase) * 0.4;

      npc.userData.legs[1].rotation.x =
        -Math.sin(phase) * 0.4;

      npc.userData.arms[0].rotation.x =
        -Math.sin(phase) * 0.3;

      npc.userData.arms[1].rotation.x =
        Math.sin(phase) * 0.3;
    }
  });

  // Third person camera
  const offset = new THREE.Vector3(0, 5, -9);
  offset.applyAxisAngle(up, playerAngle);

  const cameraTarget = player.position.clone().add(offset);

  camera.position.lerp(cameraTarget, 1 - Math.pow(0.001, delta));

  camera.lookAt(
    player.position.x,
    player.position.y + 1.5,
    player.position.z
  );

  renderer.render(scene, camera);
}

// ==================================
// START
// ==================================

document.getElementById('people').textContent =
  'Pedestrians: ' + npcs.length;

animate();

// Resize
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
  
