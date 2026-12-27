// main.js — Direct Level Launch, Cumulative Room Access, Door-State Mission Sync & Reset Overlay
const menuScreen = document.getElementById("menu-screen");
const levelsGrid = document.getElementById("levels-grid");
const menuFeedback = document.getElementById("menu-feedback");

const resetProgressBtn = document.getElementById("reset-progress-btn");
const resetModal = document.getElementById("reset-modal");
const cancelResetBtn = document.getElementById("cancel-reset-btn");
const confirmResetBtn = document.getElementById("confirm-reset-btn");

const loadingScreen = document.getElementById("loading-screen");
const loadingTitle = document.getElementById("loading-title");
const loadingStatus = document.getElementById("loading-status");

const completeModal = document.getElementById("complete-modal");
const completeTitle = document.getElementById("complete-title");
const completeSubtitle = document.getElementById("complete-subtitle");
const nextLevelBtn = document.getElementById("next-level-btn");
const backMenuBtn = document.getElementById("back-menu-btn");

const container = document.getElementById("game-container");
const gameUI = document.getElementById("game-ui");
const hudMenuBtn = document.getElementById("hud-menu-btn");
const primaryBtn = document.getElementById("primary-btn");
const locationLabel = document.getElementById("location-label");

// 3D engine stays unloaded until user opens an unlocked level
let worldInitialized = false;
let isPlaying = false;
let isPausedByModal = false;
let isLoading = false;
let pendingNextLevelId = null;

let scene = null;
let camera = null;
let renderer = null;
let hemiLight = null;
let sun = null;
let clock = null;

let doors = [];
let worldMat = null;
let ladders = [];
let walkBeds = [];
let roomLights = [];
let player = null;

let nearestDoor = null;
let activeSleepTarget = null;
let currentSleepRoomId = null;
let preSleepState = null;

const dayColor = new THREE.Color(0xc5daf0);
const nightColor = new THREE.Color(0x0b1120);

const DOOR_UNLOCK_LEVEL = {
  room1: 1,
  room2: 2,
  room3: 3,
};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

function refreshMenu() {
  LevelManager.renderMenu(levelsGrid, menuFeedback, openLevel);
}

// ==========================================================
// RESET PROGRESS CONFIRMATION OVERLAY HANDLERS
// ==========================================================
function openResetModal() {
  resetModal.classList.remove("hidden");
}

function closeResetModal() {
  resetModal.classList.add("hidden");
}

resetProgressBtn.addEventListener("click", openResetModal);
cancelResetBtn.addEventListener("click", closeResetModal);

resetModal.addEventListener("click", (e) => {
  if (e.target === resetModal) closeResetModal();
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Escape" && !resetModal.classList.contains("hidden")) {
    closeResetModal();
  }
});

confirmResetBtn.addEventListener("click", () => {
  LevelManager.resetProgress();
  closeResetModal();
  refreshMenu();
  menuFeedback.textContent = "Saved localStorage data cleared. Only Level 1 is unlocked.";
});

// ==========================================================
// CUMULATIVE DOOR ACCESS PER LEVEL
// ==========================================================
function configureDoorsForLevel(level) {
  doors.forEach((d) => {
    const canAccess = level.accessibleRooms.includes(d.roomId);
    d.locked = !canAccess;
    d.isOpen = false;
    d.targetAngle = 0;
    d.pivot.rotation.y = 0;
    d.mesh.material = d.locked ? worldMat.doorLocked : worldMat.door;
  });
}

function setLightsMode(night) {
  if (!scene) return;
  scene.background.copy(night ? nightColor : dayColor);
  scene.fog.color.copy(night ? nightColor : dayColor);
  hemiLight.intensity = night ? 0.16 : 0.72;
  sun.intensity = night ? 0.08 : 0.85;
  roomLights.forEach((l) => (l.intensity = night ? 0.14 : 0.78));
}

function wakeUp() {
  if (!player || !player.isSleeping) return;
  player.isSleeping = false;
  currentSleepRoomId = null;
  setLightsMode(false);
  if (preSleepState) {
    player.mode = preSleepState.mode;
    player.feetY = preSleepState.feetY;
    player.activeLadder = preSleepState.activeLadder;
    player.pos.set(preSleepState.x, preSleepState.y, preSleepState.z);
    player.yaw = preSleepState.yaw;
    player.pitch = preSleepState.pitch;
    player.syncCamera();
  }
}

function startSleep(target) {
  preSleepState = {
    x: player.pos.x,
    y: player.pos.y,
    z: player.pos.z,
    yaw: player.yaw,
    pitch: player.pitch,
    mode: player.mode,
    feetY: player.feetY,
    activeLadder: player.activeLadder,
  };
  player.isSleeping = true;
  currentSleepRoomId = target.roomId;
  setLightsMode(true);
  camera.position.set(target.sleepPos.x, target.sleepPos.y, target.sleepPos.z);
  camera.rotation.order = "YXZ";
  camera.rotation.set(target.sleepPos.pitch, target.sleepPos.yaw, 0);
}

function clearPlayerInputs() {
  if (!player) return;
  player.keys = {};
  player.joyVec.x = 0;
  player.joyVec.y = 0;
  player.turnInput = 0;
}

// ==========================================================
// DEFERRED 3D INITIALIZATION & LEVEL LOADER
// ==========================================================
async function openLevel(levelId) {
  if (isLoading || !LevelManager.isUnlocked(levelId)) return;
  const level = LevelManager.getLevelById(levelId);
  if (!level) return;

  isLoading = true;
  isPlaying = false;
  isPausedByModal = false;

  menuScreen.classList.add("hidden");
  completeModal.classList.add("hidden");
  resetModal.classList.add("hidden");
  loadingScreen.classList.remove("hidden", "fade-out");
  loadingTitle.textContent = `Loading ${level.tag} — ${level.title}...`;
  loadingStatus.textContent = worldInitialized
    ? "Preparing rooms & mission..."
    : "Initializing 3D engine...";
  await nextFrame();
  await wait(220);

  if (!worldInitialized) {
    scene = new THREE.Scene();
    scene.background = dayColor.clone();
    scene.fog = new THREE.Fog(0xc5daf0, 30, 85);

    camera = new THREE.PerspectiveCamera(
      72,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    container.classList.remove("hidden");
    container.appendChild(renderer.domElement);

    hemiLight = new THREE.HemisphereLight(0xffffff, 0x475569, 0.72);
    scene.add(hemiLight);

    sun = new THREE.DirectionalLight(0xfff5e6, 0.85);
    sun.position.set(-12, 24, 14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -15;
    sun.shadow.camera.right = 15;
    sun.shadow.camera.top = 15;
    sun.shadow.camera.bottom = -15;
    scene.add(sun);

    loadingStatus.textContent = "Building 10×13 cabins & gallery patterns...";
    await nextFrame();
    await wait(250);

    const world = buildWorld(scene);
    doors = world.doors;
    worldMat = world.mat;
    ladders = world.ladders;
    walkBeds = world.walkBeds;
    roomLights = world.roomLights;

    player = new PlayerController(camera, container, ladders);
    clock = new THREE.Clock();
    worldInitialized = true;
    animate();
  }

  loadingStatus.textContent = `Starting ${level.title}...`;
  await nextFrame();
  await wait(220);

  LevelManager.startLevel(level.id);
  player.isSleeping = false;
  currentSleepRoomId = null;
  preSleepState = null;
  setLightsMode(false);
  configureDoorsForLevel(level);
  clearPlayerInputs();
  player.setPosition(level.spawn.x, level.spawn.z, level.spawn.yaw, level.spawn.pitch, "floor", 0);

  container.classList.remove("hidden");
  gameUI.classList.remove("hidden");
  renderer.render(scene, camera);

  loadingScreen.classList.add("fade-out");
  await wait(340);
  loadingScreen.classList.add("hidden");

  isLoading = false;
  isPlaying = true;
  clock.getDelta();
}

function returnToMenu() {
  wakeUp();
  clearPlayerInputs();
  isPlaying = false;
  isPausedByModal = false;
  completeModal.classList.add("hidden");
  gameUI.classList.add("hidden");
  container.classList.add("hidden");
  menuScreen.classList.remove("hidden");
  refreshMenu();
  menuFeedback.textContent = "Select any unlocked level to play.";
}

function showLevelComplete(result) {
  isPausedByModal = true;
  clearPlayerInputs();
  primaryBtn.classList.add("hidden");

  completeTitle.textContent = `${result.level.tag} Completed!`;
  if (result.nextLevelId) {
    completeSubtitle.textContent = result.unlockedNextId
      ? `Level ${result.unlockedNextId} is now unlocked!`
      : `Ready for Level ${result.nextLevelId}?`;
    pendingNextLevelId = result.nextLevelId;
    nextLevelBtn.textContent = `Play Level ${result.nextLevelId}`;
    nextLevelBtn.classList.remove("hidden");
  } else {
    completeSubtitle.textContent = "You have mastered all 7 cabin levels!";
    pendingNextLevelId = null;
    nextLevelBtn.classList.add("hidden");
  }

  completeModal.classList.remove("hidden");
}

nextLevelBtn.addEventListener("click", () => {
  if (pendingNextLevelId) openLevel(pendingNextLevelId);
});
backMenuBtn.addEventListener("click", returnToMenu);
hudMenuBtn.addEventListener("click", returnToMenu);

// Primary Action (F): Doors & Sleep/Wake Up
function handlePrimaryAction() {
  if (!isPlaying || isPausedByModal || !player) return;

  if (player.isSleeping) {
    wakeUp();
    return;
  }
  if (activeSleepTarget) {
    startSleep(activeSleepTarget);
    return;
  }
  if (nearestDoor && !nearestDoor.locked) {
    nearestDoor.isOpen = !nearestDoor.isOpen;
    nearestDoor.targetAngle = nearestDoor.isOpen ? Math.PI * 0.5 : 0;
  }
}

primaryBtn.addEventListener("click", handlePrimaryAction);
window.addEventListener("keydown", (e) => {
  if (e.code === "KeyF") handlePrimaryAction();
});

function animate() {
  requestAnimationFrame(animate);
  if (!worldInitialized) return;

  const dt = Math.min(clock.getDelta(), 0.05);
  if (!isPlaying || isPausedByModal) {
    renderer.render(scene, camera);
    return;
  }

  player.update(dt);

  // Smooth door swings + nearest door check
  nearestDoor = null;
  let minDoorDist = 4.0;
  doors.forEach((d) => {
    d.pivot.rotation.y += (d.targetAngle - d.pivot.rotation.y) * 0.14;
    if (!player.isSleeping && player.mode === "floor") {
      const dist = Math.hypot(player.pos.x - d.x, player.pos.z - d.z);
      if (dist < minDoorDist) {
        minDoorDist = dist;
        nearestDoor = d;
      }
    }
  });

  // Detect any accessible bed the player has manually reached
  activeSleepTarget = null;
  const activeLvl = LevelManager.getActiveLevel();
  if (!player.isSleeping && activeLvl) {
    if (
      player.mode === "ladder" &&
      player.activeLadder &&
      !player.activeLadder.hasLoft &&
      activeLvl.accessibleRooms.includes(player.activeLadder.roomId) &&
      player.feetY >= player.activeLadder.yTop - 0.45
    ) {
      activeSleepTarget = {
        roomId: player.activeLadder.roomId,
        name: player.activeLadder.name,
        sleepPos: player.activeLadder.bedSleepPos,
      };
    }

    if (!activeSleepTarget) {
      for (const b of walkBeds) {
        if (!activeLvl.accessibleRooms.includes(b.roomId) || player.mode !== b.mode) continue;
        const dist = Math.hypot(player.pos.x - b.x, player.pos.z - b.z);
        if (dist < 2.2) {
          activeSleepTarget = b;
          break;
        }
      }
    }
  }

  // Update Mission Progress (passing doors so Levels 6 & 7 validate open/closed states)
  const missionResult = LevelManager.updateMission(player, currentSleepRoomId, doors);
  if (missionResult && missionResult.completed) {
    showLevelComplete(missionResult);
    renderer.render(scene, camera);
    return;
  }

  // Context Button & Location HUD
  primaryBtn.classList.add("hidden");

  if (player.isSleeping) {
    primaryBtn.classList.remove("hidden");
    primaryBtn.innerHTML = `Wake Up (<strong>F</strong>)`;
    locationLabel.textContent = "Sleeping in Bed";
  } else if (activeSleepTarget) {
    primaryBtn.classList.remove("hidden");
    primaryBtn.innerHTML = `Sleep on ${activeSleepTarget.name} (<strong>F</strong>)`;
  } else if (nearestDoor) {
    primaryBtn.classList.remove("hidden");
    if (nearestDoor.locked) {
      const reqLvl = DOOR_UNLOCK_LEVEL[nearestDoor.roomId] || 2;
      primaryBtn.textContent = `${nearestDoor.name} Locked (Unlocks at Level ${reqLvl})`;
    } else {
      primaryBtn.innerHTML = nearestDoor.isOpen
        ? `Close ${nearestDoor.name} (<strong>F</strong>)`
        : `Open ${nearestDoor.name} (<strong>F</strong>)`;
    }
  }

  if (!player.isSleeping) {
    if (player.mode === "ladder" && player.activeLadder) {
      locationLabel.textContent =
        `Climbing ${player.activeLadder.name} — Hold W/Up · S/Down`;
    } else if (player.mode === "loft") {
      locationLabel.textContent = "Room 2 — On 2×3 Space Top Loft";
    } else if (player.pos.x < 0) {
      locationLabel.textContent = "Outside Gallery";
    } else if (player.pos.z < 6 && player.pos.x < 5) {
      locationLabel.textContent =
        player.pos.x > 4 ? "Room 1 — 1×3 Extra Space" : "Room 1 (Leaves · Middle Bunk)";
    } else if (player.pos.z >= 6 && player.pos.z < 10 && player.pos.x < 7) {
      locationLabel.textContent = "Room 2 (Spots · 4×7 Gallery + Ladder)";
    } else if (player.pos.z < 6 && player.pos.x >= 5 && player.pos.x < 7) {
      locationLabel.textContent = "Room 3 — 2×3 Extra Space (3×2 Table)";
    } else {
      locationLabel.textContent = "Room 3 (Diamonds · 3×10 Gallery & Bottom Bunk)";
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  if (!camera || !renderer) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Initialize Home Page on load (3D world stays unloaded until a level is opened)
refreshMenu();
