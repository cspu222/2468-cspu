
import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// ======================================
// CSPU OPEN WORLD V3
// ======================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c6e8);
scene.fog = new THREE.Fog(0x91c6e8, 100, 280);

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

document.getElementById("game").appendChild(renderer.domElement);

// ======================================
// LIGHTS
// ======================================

scene.add(new THREE.HemisphereLight(0xffffff, 0x59634b, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(50, 100, 50);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// ======================================
// MATERIALS
// ======================================

function material(color, roughness = 0.85) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness
  });
}

const grassMat = material(0x557c43);
const roadMat = material(0x303238);
const sidewalkMat = material(0xa7a7a2);
const lineMat = material(0xf2e8c9);

// ======================================
// OBJECT HELPER
// ======================================

function box(w, h, d, mat, x, y, z, parent = scene) {
  const obj = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d), mat
  );

  obj.position.set(x, y, z);
  obj.castShadow = true;
  obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}

// ======================================
// GROUND
// ======================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(500, 500),
  grassMat
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ======================================
// ROADS AND SIDEWALKS
// ======================================

for (let i = -120; i <= 120; i += 40) {

  const vertical = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 300),
    roadMat
  );

  vertical.rotation.x = -Math.PI / 2;
  vertical.position.set(i, 0.03, 0);
  scene.add(vertical);

  const horizontal = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 12),
    roadMat
  );

  horizontal.rotation.x = -Math.PI / 2;
  horizontal.position.set(0, 0.04, i);
  scene.add(horizontal);

  // Lane markings
  for (let j = -140; j <= 140; j += 10) {
    box(0.15, 0.025, 4, lineMat, i, 0.06, j);
    box(4, 0.025, 0.15, lineMat, j, 0.07, i);
  }

  // Sidewalks
  box(4, 0.2, 300, sidewalkMat, i - 9, 0.1, 0);
  box(4, 0.2, 300, sidewalkMat, i + 9, 0.1, 0);
  box(300, 0.2, 4, sidewalkMat, 0, 0.1, i - 9);
  box(300, 0.2, 4, sidewalkMat, 0, 0.1, i + 9);
}

// ======================================
// BUILDINGS
// ======================================

const buildingColors = [
  0xc1b5a1, 0x9baab4, 0xd3c8b4,
  0x777e8b, 0xb9b9ae, 0xa68c7b
];

const glass = material(0x73b6cf, 0.25);

for (let x = -120; x <= 120; x += 40) {
  for (let z = -120; z <= 120; z += 40) {

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {

        const bx = x + sx * 15;
        const bz = z + sz * 15;

        if (Math.abs(bx) < 10 && Math.abs(bz) < 10) continue;

        const height = 12 + Math.random() * 25;
        const width = 9 + Math.random() * 3;

        box(
          width, height, width,
          material(buildingColors[
            Math.floor(Math.random() * buildingColors.length)
          ]),
          bx, height / 2, bz
        );

        // Windows
        for (let floor = 3; floor < height - 1; floor += 4) {
          for (let w = -2; w <= 2; w += 2) {

            box(
              1.3, 1.6, 0.12,
              glass,
              bx + w, floor,
              bz + sz * (width / 2 + 0.07)
            );
          }
        }
      }
    }
  }
}

// ======================================
// TREES
// ======================================

function tree(x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.4, 3, 8),
    material(0x68472c)
  );

  trunk.position.set(x, 1.5, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(2, 10, 8),
    material(0x285c32)
  );

  leaves.position.set(x, 4, z);
  scene.add(leaves);
}

for (let x = -120; x <= 120; x += 40) {
  for (let z = -120; z <= 120; z += 40) {
    tree(x + 9, z + 9);
  }
}

// ======================================
// HUMAN CHARACTER
// ======================================

function createHuman(shirtColor, skinColor = 0xb77b57) {

  const human = new THREE.Group();

  const shirt = material(shirtColor);
  const skin = material(skinColor);
  const pants = material(0x273143);
  const shoe = material(0x202020);
  const hair = material(0x29201a);

  function part(parent, geometry, mat, x, y, z) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Body
  part(human,
    new THREE.CapsuleGeometry(0.34, 0.55, 4, 8),
    shirt, 0, 1.3, 0);

  // Neck and head
  part(human,
    new THREE.CylinderGeometry(0.1, 0.12, 0.2, 10),
    skin, 0, 1.75, 0);

  part(human,
    new THREE.SphereGeometry(0.25, 16, 12),
    skin, 0, 2.05, 0);

  part(human,
    new THREE.SphereGeometry(0.255, 16, 10),
    hair, 0, 2.14, -0.025);

  // Arms
  const arms = [];

  for (const side of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(side * 0.4, 1.55, 0);
    human.add(arm);

    part(arm,
      new THREE.CapsuleGeometry(0.1, 0.5, 4, 8),
      shirt, 0, -0.27, 0);

    part(arm,
      new THREE.SphereGeometry(0.1, 8, 8),
      skin, 0, -0.56, 0);

    arms.push(arm);
  }

  // Legs
  const legs = [];

  for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.18, 0.72, 0);
    human.add(leg);

    part(leg,
      new THREE.CapsuleGeometry(0.13, 0.52, 4, 8),
      pants, 0, -0.3, 0);

    part(leg,
      new THREE.BoxGeometry(0.25, 0.13, 0.38),
      shoe, 0, -0.6, 0.08);

    legs.push(leg);
  }

  human.userData.legs = legs;
  human.userData.arms = arms;

  return human;
}

// ======================================
// PLAYER
// ======================================

const player = createHuman(0x00a878);
scene.add(player);
player.position.set(3, 0, 0);

let playerAngle = Math.PI;
let walkingTime = 0;
let inCar = false;
let currentCar = null;

// ======================================
// CAR CREATOR
// ======================================

function createCar(color, x, z, angle = 0) {

  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.45,
    roughness: 0.35
  });

  // Main body
  box(2.1, 0.65, 4.2, bodyMat, 0, 0.85, 0, car);

  // Roof
  box(
    1.65, 0.8, 2.0,
    material(0x303c49, 0.3),
    0, 1.52, -0.15, car
  );

  // Windows
  box(
    1.7, 0.55, 0.08,
    material(0x78b8d4, 0.2),
    0, 1.55, 0.87, car
  );

  box(
    1.7, 0.55, 0.08,
    material(0x78b8d4, 0.2),
    0, 1.55, -1.17, car
  );

  // Lights
  const headlight = material(0xfff4c0, 0.3);
  const taillight = material(0xff2020, 0.3);

  for (const side of [-1, 1]) {
    box(0.35, 0.2, 0.08, headlight,
      side * 0.72, 0.9, 2.12, car);

    box(0.35, 0.2, 0.08, taillight,
      side * 0.72, 0.9, -2.12, car);
  }

  // Wheels
  const wheels = [];

  for (const side of [-1, 1]) {
    for (const front of [-1, 1]) {

      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.25, 16),
        material(0x171717)
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 1.08, 0.48, front * 1.35);
      wheel.castShadow = true;
      car.add(wheel);
      wheels.push(wheel);
    }
  }

  car.position.set(x, 0, z);
  car.rotation.y = angle;

  car.userData.wheels = wheels;
  car.userData.speed = 0;
  car.userData.driveable = true;

  scene.add(car);
  return car;
}

// ======================================
// PARKED CARS
// ======================================

const parkedCars = [
  createCar(0xff3030, 5, 7, 0),
  createCar(0x2456cc, 9, 7, 0),
  createCar(0xffffff, 5, 13, 0),
  createCar(0x222222, 9, 13, 0)
];

// ======================================
// TRAFFIC CARS
// ======================================

const traffic = [];

for (let i = 0; i < 6; i++) {

  const car = createCar(
    [0xffcc22, 0xeeeeee, 0x2277cc][i % 3],
    i % 2 === 0 ? -3 : 3,
    -100 + i * 35,
    0
  );

  car.userData.traffic = true;
  car.userData.trafficSpeed = i % 2 === 0 ? 7 : -7;

  traffic.push(car);
}

// ======================================
// NPC PEDESTRIANS
// ======================================

const npcs = [];
const npcColors = [
  0xff3333, 0x3355bb, 0xffcc22, 0x8844aa,
  0xffffff, 0xff8833, 0x229988, 0x995533,
  0x557744, 0x994455, 0x667799, 0xdd8844,
  0x448866, 0xaa6677, 0x4466aa, 0xcc9955,
  0x885522, 0x55aaaa, 0xaaaaaa, 0x664499
];

for (let i = 0; i < 20; i++) {

  const npc = createHuman(
    npcColors[i],
    [0xb77b57, 0x9d694b, 0xd9a17b][i % 3]
  );

  const lane = i % 4;

  if (lane === 0 || lane === 1) {
    npc.position.set(
      lane === 0 ? 9 : -9,
      0,
      -100 + Math.random() * 200
    );
  } else {
    npc.position.set(
      -100 + Math.random() * 200,
      0,
      lane === 2 ? 9 : -9
    );
  }

  npc.userData.speed = 1 + Math.random() * 0.7;
  npc.userData.target = new THREE.Vector3(
    npc.position.x + (Math.random() - 0.5) * 20,
    0,
    npc.position.z + (Math.random() - 0.5) * 20
  );

  npc.userData.phase = Math.random() * 10;

  scene.add(npc);
  npcs.push(npc);
}

// ======================================
// JOYSTICK
// ======================================

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

let joyX = 0;
let joyY = 0;
let activePointer = null;

function moveJoystick(e) {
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

joystick.addEventListener("pointerdown", e => {
  activePointer = e.pointerId;
  joystick.setPointerCapture(e.pointerId);
  moveJoystick(e);
});

joystick.addEventListener("pointermove", e => {
  if (e.pointerId === activePointer) moveJoystick(e);
});

function resetJoystick() {
  activePointer = null;
  joyX = 0;
  joyY = 0;
  stick.style.transform = "translate(0px,0px)";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// ======================================
// BUTTONS
// ======================================

let running = false;

const runButton = document.getElementById("run");
const enterButton = document.getElementById("enter");
const exitButton = document.getElementById("exit");

runButton.addEventListener("pointerdown", e => {
  running = true;
  runButton.setPointerCapture(e.pointerId);
});

runButton.addEventListener("pointerup", () => running = false);
runButton.addEventListener("pointercancel", () => running = false);

function enterCar() {
  if (inCar || !nearbyCar) return;

  currentCar = nearbyCar;
  inCar = true;

  player.visible = false;
  currentCar.userData.speed = 0;

  enterButton.style.display = "none";
  exitButton.style.display = "block";

  document.getElementById("mode").textContent = "DRIVING";
  document.getElementById("message").textContent =
    "YOU ARE DRIVING";
}

function exitCar() {
  if (!inCar || !currentCar) return;

  const car = currentCar;

  const exitOffset = new THREE.Vector3(2.2, 0, 0);
  exitOffset.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    car.rotation.y
  );

  player.position.copy(car.position).add(exitOffset);
  player.position.y = 0;
  player.rotation.y = car.rotation.y;
  player.visible = true;

  inCar = false;
  currentCar = null;

  exitButton.style.display = "none";

  document.getElementById("mode").textContent = "ON FOOT";
  document.getElementById("message").textContent =
    "YOU EXITED THE CAR";
}

enterButton.addEventListener("click", enterCar);
exitButton.addEventListener("click", exitCar);

// Keyboard
const keys = {};

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === "e") {
    if (inCar) exitCar();
    else enterCar();
  }
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

let nearbyCar = null;

// ======================================
// GAME LOOP
// ======================================

const clock = new THREE.Clock();
const up = new THREE.Vector3(0, 1, 0);

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.04);

  let forward = -joyY;
  let right = joyX;

  if (keys["w"] || keys["arrowup"]) forward = 1;
  if (keys["s"] || keys["arrowdown"]) forward = -1;
  if (keys["a"] || keys["arrowleft"]) right = -1;
  if (keys["d"] || keys["arrowright"]) right = 1;

  // ====================================
  // PLAYER WALKING
  // ====================================

  if (!inCar) {

    const movement = new THREE.Vector3(right, 0, -forward);
    const moving = movement.length() > 0.12;

    if (moving) {

      movement.normalize();

      const speed = running ? 8 : 4;
      player.position.addScaledVector(movement, speed * delta);

      playerAngle = Math.atan2(movement.x, movement.z);
      player.rotation.y = playerAngle;

      walkingTime += delta * (running ? 12 : 8);
    }

    const swing = moving ? Math.sin(walkingTime) * 0.55 : 0;

    player.userData.legs[0].rotation.x = swing;
    player.userData.legs[1].rotation.x = -swing;

    player.userData.arms[0].rotation.x = -swing;
    player.userData.arms[1].rotation.x = swing;

  }

  // ====================================
  // FIND NEARBY CAR
  // ====================================

  nearbyCar = null;

  if (!inCar) {
    let nearest = 4;

    parkedCars.forEach(car => {
      const distance = player.position.distanceTo(car.position);

      if (distance < nearest) {
        nearest = distance;
        nearbyCar = car;
      }
    });
  }

  enterButton.style.display =
    !inCar && nearbyCar ? "block" : "none";

  // ====================================
  // DRIVE PLAYER CAR
  // ====================================

  if (inCar && currentCar) {

    const car = currentCar;

    const throttle = -forward;
    const steering = right;

    car.userData.speed += throttle * 12 * delta;

    car.userData.speed *= Math.pow(0.985, delta * 60);

    car.userData.speed = THREE.MathUtils.clamp(
      car.userData.speed, -9, 19
    );

    const speedFactor = Math.min(
      Math.abs(car.userData.speed) / 6, 1
    );

    car.rotation.y -= steering * speedFactor * delta * 1.8;

    const driveDirection = new THREE.Vector3(
      Math.sin(car.rotation.y),
      0,
      Math.cos(car.rotation.y)
    );

    car.position.addScaledVector(
      driveDirection,
      car.userData.speed * delta
    );

    car.userData.wheels.forEach(wheel => {
      wheel.rotation.x += car.userData.speed * delta * 2;
    });
  }

  // ====================================
  // NPC AI
  // ====================================

  npcs.forEach(npc => {

    const target = npc.userData.target;

    const dx = target.x - npc.position.x;
    const dz = target.z - npc.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance < 1.5) {

      npc.userData.target.set(
        npc.position.x + (Math.random() - 0.5) * 20,
        0,
        npc.position.z + (Math.random() - 0.5) * 20
      );

    } else {

      const angle = Math.atan2(dx, dz);

      npc.rotation.y = angle;

      npc.position.x +=
        Math.sin(angle) * npc.userData.speed * delta;

      npc.position.z +=
        Math.cos(angle) * npc.userData.speed * delta;

      const phase = clock.elapsedTime * 6 +
        npc.userData.phase;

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

  // ====================================
  // TRAFFIC AI
  // ====================================

  traffic.forEach(car => {

    car.position.z +=
      car.userData.trafficSpeed * delta;

    if (car.position.z > 150) car.position.z = -150;
    if (car.position.z < -150) car.position.z = 150;

    car.userData.wheels.forEach(wheel => {
      wheel.rotation.x +=
        car.userData.trafficSpeed * delta * 2;
    });
  });

  // ====================================
  // THIRD PERSON CAMERA
  // ====================================

  const followed = inCar ? currentCar : player;

  const angle = inCar ? currentCar.rotation.y : playerAngle;

  const offset = new THREE.Vector3(0, 6, -10);
  offset.applyAxisAngle(up, angle);

  const cameraTarget = followed.position.clone().add(offset);

  camera.position.lerp(
    cameraTarget,
    1 - Math.pow(0.001, delta)
  );

  camera.lookAt(
    followed.position.x,
    followed.position.y + (inCar ? 1 : 1.5),
    followed.position.z
  );

  renderer.render(scene, camera);
}

// ======================================
// START GAME
// ======================================

document.getElementById("npcCount").textContent =
  "NPCs: " + npcs.length;

document.getElementById("trafficCount").textContent =
  "Traffic: " + traffic.length;

animate();

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
    
