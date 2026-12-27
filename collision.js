// collision.js — Height-aware 3D AABB collision (supports ground floor + Room 2 Space Top loft)
const CollisionWorld = {
  boxes: [],
  doors: [],

  addBox(x, z, w, d, label = "wall", minY = 0, maxY = 12) {
    this.boxes.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      minY,
      maxY,
      label,
    });
  },

  addDoorCollider(x, z, w, d, doorRef) {
    this.doors.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      minY: 0,
      maxY: 6.8,
      doorRef,
    });
  },

  isBlocked(nx, nz, r = 0.36, feetY = 0) {
    const pMinY = feetY + 0.25;
    const pMaxY = feetY + 3.6;

    for (const b of this.boxes) {
      if (
        pMaxY > b.minY &&
        pMinY < b.maxY &&
        nx + r > b.minX &&
        nx - r < b.maxX &&
        nz + r > b.minZ &&
        nz - r < b.maxZ
      ) {
        return true;
      }
    }

    for (const d of this.doors) {
      if (!d.doorRef.isOpen) {
        if (
          pMaxY > d.minY &&
          pMinY < d.maxY &&
          nx + r > d.minX &&
          nx - r < d.maxX &&
          nz + r > d.minZ &&
          nz - r < d.maxZ
        ) {
          return true;
        }
      }
    }

    return false;
  },

  moveWithCollision(pos, dx, dz, radius = 0.36, feetY = 0) {
    if (!this.isBlocked(pos.x + dx, pos.z, radius, feetY)) {
      pos.x += dx;
    }
    if (!this.isBlocked(pos.x, pos.z + dz, radius, feetY)) {
      pos.z += dz;
    }
  },
};
