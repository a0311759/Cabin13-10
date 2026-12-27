// player.js — PUBG-style movement + manual rung-by-rung ladder climbing & loft walking
class PlayerController {
  constructor(camera, domElement, ladders = []) {
    this.camera = camera;
    this.domElement = domElement;
    this.ladders = ladders;

    this.floorEyeHeight = 5.1;
    this.loftEyeHeight = 3.1;

    // Movement modes: "floor" | "ladder" | "loft"
    this.mode = "floor";
    this.feetY = 0;
    this.activeLadder = null;
    this.regrabCooldown = 0;
    this.mountLock = 0;

    // Spawn on external gallery facing the 3 color-coded cabin doors
    this.pos = new THREE.Vector3(-2.4, this.floorEyeHeight, 6.5);
    this.yaw = -Math.PI / 2;
    this.pitch = 0;

    this.speed = 6.4;
    this.loftSpeed = 3.8;
    this.climbSpeed = 3.8;
    this.turnSpeed = 2.5;
    this.lookSensitivity = 0.0095;
    this.radius = 0.36;

    this.keys = {};
    this.joyVec = { x: 0, y: 0 };
    this.turnInput = 0;

    this.lookPointerId = null;
    this.joyPointerId = null;
    this.lastX = 0;
    this.lastY = 0;

    this.isSleeping = false;

    this.bindInputs();
    this.syncCamera();
  }

  setPosition(x, z, yaw = -Math.PI / 2, pitch = 0, mode = "floor", feetY = 0) {
    this.mode = mode;
    this.feetY = feetY;
    this.activeLadder = null;
    this.regrabCooldown = 0.35;
    this.mountLock = 0;
    const eye = mode === "loft" ? this.loftEyeHeight : this.floorEyeHeight;
    this.pos.set(x, feetY + eye, z);
    this.yaw = yaw;
    this.pitch = pitch;
    this.syncCamera();
  }

  syncCamera() {
    this.camera.position.copy(this.pos);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  bindInputs() {
    window.addEventListener("keydown", (e) => (this.keys[e.code] = true));
    window.addEventListener("keyup", (e) => (this.keys[e.code] = false));

    // Multi-touch / drag look anywhere on screen
    this.domElement.addEventListener("pointerdown", (e) => {
      if (this.isSleeping || this.lookPointerId !== null) return;
      this.lookPointerId = e.pointerId;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    window.addEventListener("pointermove", (e) => {
      if (this.isSleeping || e.pointerId !== this.lookPointerId) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.yaw -= dx * this.lookSensitivity;
      this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dy * this.lookSensitivity));
    });

    const releaseLook = (e) => {
      if (e.pointerId === this.lookPointerId) this.lookPointerId = null;
    };
    window.addEventListener("pointerup", releaseLook);
    window.addEventListener("pointercancel", releaseLook);

    // Virtual Joystick
    const joyZone = document.getElementById("joystick-zone");
    const joyKnob = document.getElementById("joystick-knob");
    const maxRadius = 36;

    const updateJoy = (cx, cy) => {
      const rect = joyZone.querySelector(".joystick-base").getBoundingClientRect();
      let dx = cx - (rect.left + rect.width / 2);
      let dy = cy - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.x = dx / maxRadius;
      this.joyVec.y = dy / maxRadius;
    };

    joyZone.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      updateJoy(e.clientX, e.clientY);
    });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerId === this.joyPointerId) updateJoy(e.clientX, e.clientY);
    });
    const releaseJoy = (e) => {
      if (e.pointerId === this.joyPointerId) {
        this.joyPointerId = null;
        joyKnob.style.transform = "translate(0px, 0px)";
        this.joyVec.x = 0;
        this.joyVec.y = 0;
      }
    };
    window.addEventListener("pointerup", releaseJoy);
    window.addEventListener("pointercancel", releaseJoy);

    // Quick Turn Buttons
    const turnLeftBtn = document.getElementById("turn-left");
    const turnRightBtn = document.getElementById("turn-right");
    if (turnLeftBtn && turnRightBtn) {
      turnLeftBtn.addEventListener("pointerdown", (e) => { e.stopPropagation(); this.turnInput = 1; });
      turnRightBtn.addEventListener("pointerdown", (e) => { e.stopPropagation(); this.turnInput = -1; });
      window.addEventListener("pointerup", () => (this.turnInput = 0));
      window.addEventListener("pointercancel", () => (this.turnInput = 0));
    }
  }

  getMoveInput() {
    let moveZ = this.joyVec.y;
    let moveX = this.joyVec.x;

    if (this.keys["KeyW"] || this.keys["ArrowUp"]) moveZ -= 1;
    if (this.keys["KeyS"] || this.keys["ArrowDown"]) moveZ += 1;
    if (this.keys["KeyA"]) moveX -= 1;
    if (this.keys["KeyD"]) moveX += 1;

    const len = Math.hypot(moveX, moveZ);
    if (len > 1) {
      moveX /= len;
      moveZ /= len;
    }
    return { moveX, moveZ };
  }

  update(dt) {
    if (this.isSleeping) return;

    if (this.regrabCooldown > 0) this.regrabCooldown -= dt;
    if (this.mountLock > 0) this.mountLock -= dt;

    // Smooth turning (works on floor, on ladder, and on Space Top loft)
    let yawDelta = this.turnInput;
    if (this.keys["KeyQ"] || this.keys["ArrowLeft"]) yawDelta += 1;
    if (this.keys["KeyE"] || this.keys["ArrowRight"]) yawDelta -= 1;
    this.yaw += yawDelta * this.turnSpeed * dt;

    const { moveX, moveZ } = this.getMoveInput();

    // MODE 1: Manual rung-by-rung ladder climbing
    if (this.mode === "ladder" && this.activeLadder) {
      const l = this.activeLadder;
      const climbInput = -moveZ; // +1 = UP, -1 = DOWN

      if (Math.abs(climbInput) > 0.08) {
        this.feetY += climbInput * this.climbSpeed * dt;
      }

      if (this.feetY <= 0.02 && climbInput < -0.1 && this.mountLock <= 0) {
        this.mode = "floor";
        this.feetY = 0;
        this.pos.set(l.floorStepOff.x, this.floorEyeHeight, l.floorStepOff.z);
        this.activeLadder = null;
        this.regrabCooldown = 0.5;
        this.syncCamera();
        return;
      }

      if (l.hasLoft && this.feetY >= l.yTop && climbInput > 0.1 && this.mountLock <= 0) {
        this.mode = "loft";
        this.feetY = l.yTop;
        this.pos.set(l.loftStepOn.x, this.feetY + this.loftEyeHeight, l.loftStepOn.z);
        this.regrabCooldown = 0.45;
        this.syncCamera();
        return;
      }

      this.feetY = Math.max(0, Math.min(l.yTop, this.feetY));
      this.pos.x = THREE.MathUtils.lerp(this.pos.x, l.climbX, Math.min(1, dt * 10));
      this.pos.z = THREE.MathUtils.lerp(this.pos.z, l.climbZ, Math.min(1, dt * 10));

      const ratio = this.feetY / Math.max(0.1, l.yTop);
      const eyeOffset = THREE.MathUtils.lerp(this.floorEyeHeight, l.topEyeOffset, ratio);
      const bob = Math.abs(climbInput) > 0.08 ? Math.sin(this.feetY * 5.2) * 0.06 : 0;
      this.pos.y = this.feetY + eyeOffset + bob;

      this.syncCamera();
      return;
    }

    // MODE 2 & 3: Ground floor or Space Top loft walking
    const forwardX = -Math.sin(this.yaw);
    const forwardZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    const activeSpeed = this.mode === "loft" ? this.loftSpeed : this.speed;
    const dx = (forwardX * -moveZ + rightX * moveX) * activeSpeed * dt;
    const dz = (forwardZ * -moveZ + rightZ * moveX) * activeSpeed * dt;

    CollisionWorld.moveWithCollision(this.pos, dx, dz, this.radius, this.feetY);

    // Automatic manual ladder grab on ground floor
    if (this.mode === "floor" && this.regrabCooldown <= 0 && (dx !== 0 || dz !== 0)) {
      for (const l of this.ladders) {
        const sameCabin =
          (l.roomId === "room1" && this.pos.z < 6.0 && this.pos.x < 5.0) ||
          (l.roomId === "room2" && this.pos.z >= 6.0 && this.pos.z < 10.0 && this.pos.x < 7.0);
        if (!sameCabin) continue;

        const dist = Math.hypot(this.pos.x - l.x, this.pos.z - l.z);
        const movingToward = dx * (l.x - this.pos.x) + dz * (l.z - this.pos.z) > 0.0005;
        if (dist < 1.05 && movingToward) {
          this.mode = "ladder";
          this.activeLadder = l;
          this.feetY = 0.35;
          this.mountLock = 0.3;
          break;
        }
      }
    }

    // Step back onto Room 2's ladder from the 2×3 Space Top loft
    if (this.mode === "loft" && this.regrabCooldown <= 0) {
      if (this.pos.z >= 5.72) {
        const room2Ladder = this.ladders.find((l) => l.roomId === "room2");
        if (room2Ladder) {
          this.mode = "ladder";
          this.activeLadder = room2Ladder;
          this.feetY = room2Ladder.yTop - 0.55;
          this.pos.x = room2Ladder.climbX;
          this.pos.z = room2Ladder.climbZ;
          this.mountLock = 0.45;
        }
      }
    }

    const eye = this.mode === "loft" ? this.loftEyeHeight : this.floorEyeHeight;
    this.pos.y = this.feetY + eye;
    this.syncCamera();
  }
}
