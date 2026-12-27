// world.js — Exact 10×13 geometry with full-height brick walls across the entire Outside Gallery
//   • Outside Gallery: Full-height warm red-brick walls (all 4 sides) + Mosaic tile floor + Steel pilasters & beams
//   • Room 1 (Emerald): Botanical Leaves wallpaper + Oak plank floor (4×6 + 1×3 extra space -> Middle Bunk)
//   • Room 2 (Amber):   Polka Spots wallpaper + Warm parquet floor (4×7 gallery + Space Top loft -> Top Bunk)
//   • Room 3 (Cobalt):  Geometric Diamonds wallpaper + Slate tile floor (3×10 gallery + 2×3 nook -> Bottom Bunk)

function buildWorld(scene) {
  // ==========================================================
  // 0. PROCEDURAL PATTERN CANVAS GENERATOR
  // ==========================================================
  function createPatternCanvas(type) {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    if (type === "leaves") {
      // Room 1: Soft cream wall with emerald & sage botanical leaves
      ctx.fillStyle = "#f4f2e8";
      ctx.fillRect(0, 0, size, size);

      ctx.strokeStyle = "rgba(5, 150, 105, 0.1)";
      ctx.lineWidth = 2;
      for (let x = 0; x < size; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, size);
        ctx.stroke();
      }

      const drawLeaf = (cx, cy, angle, scale, color) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.scale(scale, scale);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.quadraticCurveTo(18, -6, 0, 24);
        ctx.quadraticCurveTo(-18, -6, 0, -24);
        ctx.fill();
        ctx.strokeStyle = "#064e3b";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(0, 24);
        ctx.stroke();
        ctx.restore();
      };

      drawLeaf(64, 60, -0.55, 1.0, "#10b981");
      drawLeaf(92, 74, 0.65, 0.85, "#059669");
      drawLeaf(192, 188, -0.55, 1.0, "#10b981");
      drawLeaf(220, 202, 0.65, 0.85, "#059669");
      drawLeaf(196, 62, 0.45, 0.8, "#34d399");
      drawLeaf(60, 194, -0.45, 0.8, "#34d399");
    } else if (type === "spots") {
      // Room 2: Warm ivory wall with crisp multi-tone amber/terracotta spots
      ctx.fillStyle = "#faf3e6";
      ctx.fillRect(0, 0, size, size);

      const dots = [
        [44, 44, 18, "#d97706"],
        [128, 36, 12, "#f59e0b"],
        [208, 60, 20, "#ea580c"],
        [84, 128, 22, "#f59e0b"],
        [176, 124, 14, "#b45309"],
        [28, 176, 11, "#d97706"],
        [128, 204, 19, "#ea580c"],
        [220, 196, 15, "#f59e0b"],
        [48, 228, 13, "#b45309"],
      ];
      dots.forEach(([x, y, r, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(120, 53, 15, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    } else if (type === "diamonds") {
      // Room 3: Cool alabaster wall with crisp cobalt geometric diamonds & center dots
      ctx.fillStyle = "#eef4fa";
      ctx.fillRect(0, 0, size, size);

      const step = 64;
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 2.5;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          ctx.fillStyle = (x / step + y / step) % 2 === 0 ? "#dbeafe" : "#bfdbfe";
          ctx.beginPath();
          ctx.moveTo(x + step / 2, y + 6);
          ctx.lineTo(x + step - 6, y + step / 2);
          ctx.lineTo(x + step / 2, y + step - 6);
          ctx.lineTo(x + 6, y + step / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#1d4ed8";
          ctx.beginPath();
          ctx.arc(x + step / 2, y + step / 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (type === "galleryBrick") {
      // Outside Gallery Full Walls: Rich warm red-brick masonry with crisp mortar & subtle grain
      ctx.fillStyle = "#d6cec2"; // Bright sandstone mortar
      ctx.fillRect(0, 0, size, size);

      const rows = 8;
      const cols = 4;
      const bh = size / rows;
      const bw = size / cols;
      const shades = ["#a64b37", "#b85842", "#913f2e", "#c2654c", "#9e4835"];

      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw / 2);
        for (let col = -1; col <= cols; col++) {
          const bx = col * bw + offset + 3;
          const by = r * bh + 3;
          const brickW = bw - 6;
          const brickH = bh - 6;

          ctx.fillStyle = shades[(r * 7 + col + 10) % shades.length];
          ctx.fillRect(bx, by, brickW, brickH);

          // Subtle top highlight for brick depth
          ctx.fillStyle = "rgba(255, 235, 220, 0.14)";
          ctx.fillRect(bx, by, brickW, 4);

          // Crisp mortar edge shadow
          ctx.strokeStyle = "rgba(45, 20, 14, 0.45)";
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, brickW, brickH);
        }
      }
    } else if (type === "galleryTile") {
      // Outside Gallery Floor: High-contrast slate & cream geometric mosaic tiles
      const step = 64;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const isDark = (x / step + y / step) % 2 === 0;
          ctx.fillStyle = isDark ? "#334155" : "#e7dec8";
          ctx.fillRect(x, y, step, step);

          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);

          ctx.fillStyle = isDark ? "#d97706" : "#475569";
          ctx.beginPath();
          ctx.moveTo(x + step / 2, y + 14);
          ctx.lineTo(x + step - 14, y + step / 2);
          ctx.lineTo(x + step / 2, y + step - 14);
          ctx.lineTo(x + 14, y + step / 2);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = isDark ? "#fef3c7" : "#f59e0b";
          ctx.beginPath();
          ctx.arc(x + step / 2, y + step / 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (type === "floor1") {
      // Room 1 Floor: Warm honey oak planks
      ctx.fillStyle = "#d9c2a3";
      ctx.fillRect(0, 0, size, size);
      const planks = 6;
      const ph = size / planks;
      for (let i = 0; i < planks; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#d9c2a3" : "#cfb38f";
        ctx.fillRect(0, i * ph, size, ph);
        ctx.strokeStyle = "#8c6d46";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, i * ph);
        ctx.lineTo(size, i * ph);
        ctx.stroke();
        const jointX = ((i * 97) % 200) + 28;
        ctx.beginPath();
        ctx.moveTo(jointX, i * ph);
        ctx.lineTo(jointX, (i + 1) * ph);
        ctx.stroke();
      }
    } else if (type === "floor2") {
      // Room 2 Floor: Warm amber square parquet
      const step = 64;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const alt = (x / step + y / step) % 2 === 0;
          ctx.fillStyle = alt ? "#e5c191" : "#d8ae78";
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = "#925e28";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
          ctx.strokeStyle = "rgba(146, 94, 40, 0.35)";
          ctx.lineWidth = 1.5;
          for (let k = 16; k < step; k += 16) {
            ctx.beginPath();
            if (alt) {
              ctx.moveTo(x + k, y);
              ctx.lineTo(x + k, y + step);
            } else {
              ctx.moveTo(x, y + k);
              ctx.lineTo(x + step, y + k);
            }
            ctx.stroke();
          }
        }
      }
    } else if (type === "floor3") {
      // Room 3 Floor: Cool blue-slate tiles
      const step = 64;
      for (let y = 0; y < size; y += step) {
        for (let x = 0; x < size; x += step) {
          const alt = (x / step + y / step) % 2 === 0;
          ctx.fillStyle = alt ? "#c4d3e3" : "#b4c6db";
          ctx.fillRect(x, y, step, step);
          ctx.strokeStyle = "#64748b";
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + 1, y + 1, step - 2, step - 2);
        }
      }
    }

    return c;
  }

  const patternCanvases = {
    leaves: createPatternCanvas("leaves"),
    spots: createPatternCanvas("spots"),
    diamonds: createPatternCanvas("diamonds"),
    galleryBrick: createPatternCanvas("galleryBrick"),
    galleryTile: createPatternCanvas("galleryTile"),
    floor1: createPatternCanvas("floor1"),
    floor2: createPatternCanvas("floor2"),
    floor3: createPatternCanvas("floor3"),
  };

  function makePatternMat(patternKey, repeatX, repeatY, roughness = 0.78) {
    const tex = new THREE.CanvasTexture(patternCanvases[patternKey]);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(Math.max(0.25, repeatX), Math.max(0.25, repeatY));
    tex.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: tex, roughness });
  }

  const mat = {
    wallPlain: new THREE.MeshStandardMaterial({ color: 0xe6e9ef, roughness: 0.85 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xdbe0e8, roughness: 0.85 }),
    spaceTop: makePatternMat("spots", 1.0, 1.5, 0.72),

    // Color-coded room accent trims & baseboards
    accent1: new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.55 }),
    accent2: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 }),
    accent3: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 }),
    stoneTrim: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }),

    // Hardware, furniture & bedding
    steel: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.32 }),
    rungGold: new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.45, roughness: 0.3 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.58 }),
    door: new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.55 }),
    doorLocked: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 }),
    railing: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.35 }),
    mattressBottom: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.78 }),
    mattressMid: new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.78 }),
    mattressTop: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }),
  };

  // Sharp architectural edge lines
  const edgeDark = new THREE.LineBasicMaterial({
    color: 0x0f172a,
    transparent: true,
    opacity: 0.62,
  });
  const edgeSubtle = new THREE.LineBasicMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.42,
  });

  function addBox(
    w,
    h,
    d,
    x,
    y,
    z,
    material,
    collide = false,
    label = "wall",
    minY = 0,
    maxY = 12,
    edgeMat = edgeDark
  ) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    if (edgeMat) {
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));
    }

    scene.add(mesh);
    if (collide) {
      CollisionWorld.addBox(x, z, w, d, label, minY, maxY);
    }
    return mesh;
  }

  // Patterned wall helper: unstretched per-face textures (+X, -X, +Y, -Y, +Z, -Z)
  function addPatternWall(
    w,
    h,
    d,
    x,
    y,
    z,
    faces,
    collide = true,
    label = "wall",
    minY = 0,
    maxY = 12,
    tileScale = 2.6
  ) {
    const faceMat = (key, rw, rh) =>
      key ? makePatternMat(key, rw / tileScale, rh / tileScale) : mat.wallPlain;

    const materials = [
      faceMat(faces.px || faces.all, d, h), // +X (Right)
      faceMat(faces.nx || faces.all, d, h), // -X (Left)
      faceMat(faces.py, w, d),              // +Y (Top)
      faceMat(faces.ny, w, d),              // -Y (Bottom)
      faceMat(faces.pz || faces.all, w, h), // +Z (Front)
      faceMat(faces.nz || faces.all, w, h), // -Z (Back)
    ];

    return addBox(w, h, d, x, y, z, materials, collide, label, minY, maxY, edgeDark);
  }

  function addPatternFloor(w, d, x, z, patternKey, tileScale = 2.5) {
    const topMat = makePatternMat(patternKey, w / tileScale, d / tileScale, 0.72);
    const materials = [
      mat.wallPlain,
      mat.wallPlain,
      topMat,
      mat.wallPlain,
      mat.wallPlain,
      mat.wallPlain,
    ];
    return addBox(w, 0.3, d, x, -0.15, z, materials, false, "floor", 0, 0, edgeSubtle);
  }

  function addTable(x, z, w, d) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const h = 2.5;

    const topGeo = new THREE.BoxGeometry(w, 0.16, d);
    const top = new THREE.Mesh(topGeo, mat.wood);
    top.position.y = h;
    top.castShadow = true;
    top.receiveShadow = true;
    top.add(new THREE.LineSegments(new THREE.EdgesGeometry(topGeo), edgeDark));
    g.add(top);

    const lx = w / 2 - 0.12;
    const lz = d / 2 - 0.12;
    const legGeo = new THREE.BoxGeometry(0.12, h, 0.12);
    [
      [-lx, -lz],
      [lx, -lz],
      [-lx, lz],
      [lx, lz],
    ].forEach(([cx, cz]) => {
      const leg = new THREE.Mesh(legGeo, mat.steel);
      leg.position.set(cx, h / 2, cz);
      leg.castShadow = true;
      g.add(leg);
    });

    scene.add(g);
    CollisionWorld.addBox(x, z, w, d, "table", 0, 2.6);
  }

  function addRoomLight(x, y, z, intensity = 0.78, distance = 15) {
    const light = new THREE.PointLight(0xfff7eb, intensity, distance);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  }

  const H = 11.4; // Ceiling height (Bottom 3.6 + Mid 3.6 + Top 4.2)

  // ==========================================================
  // 1. PATTERNED FLOORS & FULL-HEIGHT BRICK OUTSIDE GALLERY
  // ==========================================================
  // Room 1 Floor: 4×6 + 1×3 extra space (Oak planks)
  addPatternFloor(4.0, 6.0, 2.0, 3.0, "floor1", 2.4);
  addPatternFloor(1.0, 3.0, 4.5, 4.5, "floor1", 2.4);

  // Room 2 Floor: 4×7 gallery (Warm amber parquet)
  addPatternFloor(7.0, 4.0, 3.5, 8.0, "floor2", 2.4);

  // Room 3 Floor: 3×10 gallery + 3×7 corridor + 2×3 extra space + bed base (Slate tiles)
  addPatternFloor(10.0, 3.0, 5.0, 11.5, "floor3", 2.4);
  addPatternFloor(3.0, 7.0, 8.5, 6.5, "floor3", 2.4);
  addPatternFloor(2.0, 3.0, 6.0, 4.5, "floor3", 2.4);
  addPatternFloor(6.0, 3.0, 7.0, 1.5, "floor3", 2.4);

  // Outside Gallery Floor: Bold slate & cream diamond mosaic paving tiles
  addPatternFloor(4.5, 14.0, -2.25, 6.5, "galleryTile", 2.0);

  // Full-Height Brick Outer Gallery Boundary Walls (all 3 perimeter sides, y = 0..H)
  addPatternWall(0.24, H, 14.24, -4.5, H / 2, 6.5, { px: "galleryBrick", nx: "galleryBrick" }, true, "boundary", 0, H, 2.2);
  addPatternWall(4.26, H, 0.24, -2.25, H / 2, -0.5, { pz: "galleryBrick", nz: "galleryBrick" }, true, "boundary", 0, H, 2.2);
  addPatternWall(4.26, H, 0.24, -2.25, H / 2, 13.5, { pz: "galleryBrick", nz: "galleryBrick" }, true, "boundary", 0, H, 2.2);

  // Brick return piers closing the 0.5 ft gallery ends flush into the cabin corners at x = 0
  addPatternWall(0.24, H, 0.5, 0.0, H / 2, -0.25, { all: "galleryBrick" }, true, "boundary", 0, H, 2.2);
  addPatternWall(0.24, H, 0.5, 0.0, H / 2, 13.25, { all: "galleryBrick" }, true, "boundary", 0, H, 2.2);

  // Dark stone plinth baseboards & top coping trim along the full-height brick gallery walls
  addBox(0.08, 0.36, 13.8, -4.34, 0.18, 6.5, mat.stoneTrim, false, "trim", 0, 0, null);
  addBox(4.2, 0.36, 0.08, -2.25, 0.18, -0.34, mat.stoneTrim, false, "trim", 0, 0, null);
  addBox(4.2, 0.36, 0.08, -2.25, 0.18, 13.34, mat.stoneTrim, false, "trim", 0, 0, null);

  addBox(0.34, 0.18, 14.3, -4.5, H + 0.09, 6.5, mat.stoneTrim, false, "trim", 0, 0, edgeDark);
  addBox(4.7, 0.18, 0.34, -2.25, H + 0.09, -0.5, mat.stoneTrim, false, "trim", 0, 0, edgeDark);
  addBox(4.7, 0.18, 0.34, -2.25, H + 0.09, 13.5, mat.stoneTrim, false, "trim", 0, 0, edgeDark);

  // Slim dark-steel pilasters & overhead pergola beams every ~2.7 ft for strong motion parallax
  for (let gz = 0.0; gz <= 13.0; gz += 2.6) {
    addBox(0.14, H, 0.18, -4.33, H / 2, gz, mat.steel, false, "pilaster", 0, 0, edgeDark);
    addBox(4.36, 0.22, 0.2, -2.25, H - 0.12, gz, mat.steel, false, "beam", 0, 0, edgeDark);
  }

  // ==========================================================
  // 2. OUTER CABIN WALLS (Inner faces match each room; outer faces red brick)
  // ==========================================================
  addPatternWall(4.12, H, 0.24, 2.0, H / 2, 0.0, { pz: "leaves", nz: "galleryBrick" }, true, "wall", 0, H, 2.2);
  addPatternWall(6.12, H, 0.24, 7.0, H / 2, 0.0, { pz: "galleryBrick", nz: "galleryBrick" }, true, "wall", 0, H, 2.2);
  addPatternWall(0.24, H, 3.12, 10.0, H / 2, 1.5, { nx: "galleryBrick", px: "galleryBrick" }, true, "wall", 0, H, 2.2);
  addPatternWall(0.24, H, 10.12, 10.0, H / 2, 8.0, { nx: "diamonds", px: "galleryBrick" }, true, "wall", 0, H, 2.2);
  addPatternWall(10.24, H, 0.24, 5.0, H / 2, 13.0, { nz: "diamonds", pz: "galleryBrick" }, true, "wall", 0, H, 2.2);

  // Cabin Ceiling
  const ceiling = addBox(10.2, 0.24, 13.2, 5.0, H, 6.5, mat.ceiling, false, "ceiling", 0, 0, edgeSubtle);

  // ==========================================================
  // 3. EXACT INTERLOCKING INTERIOR PARTITIONS (Per-face Room Patterns)
  // ==========================================================
  // Room 1 (leaves) / Room 2 (spots) wall at z = 6 (x: 0..5)
  addPatternWall(5.0, H, 0.22, 2.5, H / 2, 6.0, { nz: "leaves", pz: "spots" }, true, "partition", 0, H);
  addBox(4.8, 0.32, 0.06, 2.5, 0.16, 5.86, mat.accent1, false, "trim", 0, 0, null);
  addBox(4.8, 0.32, 0.06, 2.5, 0.16, 6.14, mat.accent2, false, "trim", 0, 0, null);

  // Room 1 (leaves) / Room 3 & Space Top (diamonds lower, spots upper) wall at x = 5 (z: 3..6)
  addPatternWall(0.22, 7.0, 3.0, 5.0, 3.5, 4.5, { nx: "leaves", px: "diamonds" }, true, "partition", 0, 7.0);
  addPatternWall(0.22, H - 7.0, 3.0, 5.0, 7.0 + (H - 7.0) / 2, 4.5, { nx: "leaves", px: "spots" }, true, "partition", 7.0, H);
  addBox(0.06, 0.32, 2.8, 4.86, 0.16, 4.5, mat.accent1, false, "trim", 0, 0, null);
  addBox(0.06, 0.32, 2.8, 5.14, 0.16, 4.5, mat.accent3, false, "trim", 0, 0, null);

  // Room 2 (spots) / Room 3 2×3 nook (diamonds) lower wall at z = 6 (x: 5..7, y: 0..7.0)
  addPatternWall(2.0, 7.0, 0.22, 6.0, 3.5, 6.0, { nz: "diamonds", pz: "spots" }, true, "partition", 0, 7.0);
  addBox(1.8, 0.32, 0.06, 6.0, 0.16, 6.14, mat.accent2, false, "trim", 0, 0, null);
  addBox(1.8, 0.32, 0.06, 6.0, 0.16, 5.86, mat.accent3, false, "trim", 0, 0, null);

  // Room 2 (spots) / Room 3 3×10 gallery (diamonds) wall at z = 10 (x: 0..7)
  addPatternWall(7.0, H, 0.22, 3.5, H / 2, 10.0, { nz: "spots", pz: "diamonds" }, true, "partition", 0, H);
  addBox(6.8, 0.32, 0.06, 3.5, 0.16, 9.86, mat.accent2, false, "trim", 0, 0, null);
  addBox(6.8, 0.32, 0.06, 3.5, 0.16, 10.14, mat.accent3, false, "trim", 0, 0, null);

  // Room 2 (spots) / Room 3 3×7 corridor (diamonds) wall at x = 7 (z: 6..10)
  addPatternWall(0.22, H, 4.0, 7.0, H / 2, 8.0, { nx: "spots", px: "diamonds" }, true, "partition", 0, H);
  addBox(0.06, 0.32, 3.8, 6.86, 0.16, 8.0, mat.accent2, false, "trim", 0, 0, null);
  addBox(0.06, 0.32, 3.8, 7.14, 0.16, 8.0, mat.accent3, false, "trim", 0, 0, null);

  // Room 2 Space Top (spots) / Room 3 upper wall (diamonds) at x = 7 (z: 3..6, y: 7.0..H)
  addPatternWall(0.22, H - 7.0, 3.0, 7.0, 7.0 + (H - 7.0) / 2, 4.5, { nx: "spots", px: "diamonds" }, true, "loftWall", 7.0, H);

  // Room 2 "Space Top" Elevated Loft Deck Slab (2×3 at x: 5..7, z: 3..6, y = 7.0)
  const spaceTopSlab = addBox(2.0, 0.22, 3.0, 6.0, 7.0, 4.5, mat.spaceTop, false, "spaceTop", 0, 0, edgeDark);
  addBox(2.0, 0.12, 0.12, 6.0, 7.15, 5.95, mat.accent2, false, "trim", 0, 0, edgeDark);

  // Room 3 cobalt baseboards along outer bottom & right walls
  addBox(9.6, 0.32, 0.06, 5.0, 0.16, 12.84, mat.accent3, false, "trim", 0, 0, null);
  addBox(0.06, 0.32, 9.6, 9.84, 0.16, 8.0, mat.accent3, false, "trim", 0, 0, null);

  // ==========================================================
  // 4. LEFT WALL (x = 0): Full Red Brick on Gallery Side (-X), Room Pattern Inside (+X)
  // ==========================================================
  const doors = [];

  function addDoor(name, roomId, zCenter, accentMat, leafWidth = 2.88) {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, zCenter - leafWidth / 2);

    const doorGeo = new THREE.BoxGeometry(0.18, 6.8, leafWidth);
    const mesh = new THREE.Mesh(doorGeo, mat.door);
    mesh.position.set(0, 3.4, leafWidth / 2);
    mesh.castShadow = true;
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(doorGeo), edgeDark));
    pivot.add(mesh);

    const knobOut = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mat.rungGold);
    knobOut.position.set(-0.18, 3.2, leafWidth - 0.35);
    const knobIn = knobOut.clone();
    knobIn.position.x = 0.18;
    pivot.add(knobOut, knobIn);

    scene.add(pivot);

    // Distinct color-coded lintel banner above each door on the gallery
    addBox(0.32, 0.44, 3.0, -0.05, 7.05, zCenter, accentMat, false, "header", 0, 0, edgeDark);

    const doorObj = {
      name,
      roomId,
      pivot,
      mesh,
      x: 0,
      z: zCenter,
      isOpen: false,
      targetAngle: 0,
      locked: false,
    };

    doors.push(doorObj);
    CollisionWorld.addDoorCollider(0, zCenter, 0.42, 3.0, doorObj);
  }

  // Room 1 Left Wall + 3 ft Door (z: 0..6 -> Leaves inside, Full Brick in Gallery)
  addPatternWall(0.24, H, 1.0, 0, H / 2, 0.5, { nx: "galleryBrick", px: "leaves" }, true, "wall", 0, H, 2.2);
  addDoor("Room 1 Door", "room1", 2.5, mat.accent1, 2.9);
  addPatternWall(0.24, H - 6.8, 3.0, 0, 6.8 + (H - 6.8) / 2, 2.5, { nx: "galleryBrick", px: "leaves" }, false, "wall", 0, 0, 2.2);
  addPatternWall(0.24, H, 2.0, 0, H / 2, 5.0, { nx: "galleryBrick", px: "leaves" }, true, "wall", 0, H, 2.2);

  // Room 2 Left Wall + 3 ft Door (z: 6..10 -> Spots inside, Full Brick in Gallery)
  addPatternWall(0.24, H, 0.5, 0, H / 2, 6.25, { nx: "galleryBrick", px: "spots" }, true, "wall", 0, H, 2.2);
  addDoor("Room 2 Door", "room2", 8.0, mat.accent2, 2.9);
  addPatternWall(0.24, H - 6.8, 3.0, 0, 6.8 + (H - 6.8) / 2, 8.0, { nx: "galleryBrick", px: "spots" }, false, "wall", 0, 0, 2.2);
  addPatternWall(0.24, H, 0.5, 0, H / 2, 9.75, { nx: "galleryBrick", px: "spots" }, true, "wall", 0, H, 2.2);

  // Room 3 Left Wall + 3 ft Door (z: 10..13 -> Diamonds inside, Full Brick in Gallery)
  addDoor("Room 3 Door", "room3", 11.5, mat.accent3, 2.76);
  addPatternWall(0.24, H - 6.8, 3.0, 0, 6.8 + (H - 6.8) / 2, 11.5, { nx: "galleryBrick", px: "diamonds" }, false, "wall", 0, 0, 2.2);

  // ==========================================================
  // 5. SINGLE TRIPLE-DECKER BED TOWER (6×3 at x: 4..10, z: 0..3)
  // ==========================================================
  const bedX = 7.0;
  const bedZ = 1.5;
  const bedW = 6.0;
  const bedD = 3.0;

  CollisionWorld.addBox(bedX, bedZ, bedW + 0.08, bedD + 0.08, "bed", 0, H);

  [
    [4.12, 0.12],
    [9.88, 0.12],
    [4.12, 2.88],
    [9.88, 2.88],
  ].forEach(([cx, cz]) => {
    addBox(0.2, H, 0.2, cx, H / 2, cz, mat.steel, false, "post", 0, 0, edgeDark);
  });

  // LEVEL 0: BOTTOM BUNK (Room 3 ONLY: y = 0..3.6)
  addBox(bedW, 0.2, bedD, bedX, 0.7, bedZ, mat.steel, false, "bunk", 0, 0, edgeDark);
  addBox(bedW - 0.3, 0.55, bedD - 0.3, bedX, 1.08, bedZ, mat.mattressBottom, false, "mattress", 0, 0, edgeDark);
  addBox(1.1, 0.25, 1.8, 9.0, 1.45, bedZ, mat.pillow, false, "pillow", 0, 0, edgeSubtle);
  addPatternWall(0.2, 3.6, 3.0, 4.0, 1.8, 1.5, { nx: "leaves", px: "diamonds" }, false, "bunkWall", 0, 0);
  addPatternWall(1.0, 3.6, 0.2, 4.5, 1.8, 3.0, { pz: "leaves", nz: "diamonds" }, false, "bunkWall", 0, 0);

  // LEVEL 1: MIDDLE BUNK (Room 1 ONLY: y = 3.6..7.2)
  addBox(bedW, 0.22, bedD, bedX, 3.6, bedZ, mat.steel, false, "bunk", 0, 0, edgeDark);
  addBox(bedW - 0.3, 0.55, bedD - 0.3, bedX, 3.98, bedZ, mat.mattressMid, false, "mattress", 0, 0, edgeDark);
  addBox(1.1, 0.25, 1.8, 9.0, 4.35, bedZ, mat.pillow, false, "pillow", 0, 0, edgeSubtle);
  addPatternWall(5.0, 3.6, 0.2, 7.5, 5.4, 3.0, { pz: "diamonds", nz: "leaves" }, false, "bunkWall", 0, 0);
  addBox(0.12, 0.5, 1.1, 4.06, 4.1, 0.55, mat.railing, false, "rail", 0, 0, edgeDark);

  // LEVEL 2: TOP BUNK (Room 2 ONLY: y = 7.2..11.4)
  addBox(bedW, 0.22, bedD, bedX, 7.2, bedZ, mat.steel, false, "bunk", 0, 0, edgeDark);
  addBox(bedW - 0.3, 0.55, bedD - 0.3, bedX, 7.58, bedZ, mat.mattressTop, false, "mattress", 0, 0, edgeDark);
  addBox(1.1, 0.25, 1.8, 9.0, 7.95, bedZ, mat.pillow, false, "pillow", 0, 0, edgeSubtle);
  addPatternWall(0.2, H - 7.2, 3.0, 4.0, 7.2 + (H - 7.2) / 2, 1.5, { nx: "leaves", px: "spots" }, false, "bunkWall", 0, 0);
  addPatternWall(1.0, H - 7.2, 0.2, 4.5, 7.2 + (H - 7.2) / 2, 3.0, { pz: "leaves", nz: "spots" }, false, "bunkWall", 0, 0);
  addPatternWall(3.0, H - 7.2, 0.2, 8.5, 7.2 + (H - 7.2) / 2, 3.0, { pz: "diamonds", nz: "spots" }, false, "bunkWall", 0, 0);

  // ==========================================================
  // 6. REAL MANUAL-CLIMB LADDERS & TABLES
  // ==========================================================
  const ladders = [];

  function addLadder(config) {
    const { x, z, yBottom, yTop, rotY = 0, width = 1.5 } = config;
    const height = yTop - yBottom;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const railGeo = new THREE.BoxGeometry(0.15, height, 0.15);
    const lRail = new THREE.Mesh(railGeo, mat.steel);
    lRail.position.set(-width / 2, yBottom + height / 2, 0);
    lRail.castShadow = true;
    lRail.add(new THREE.LineSegments(new THREE.EdgesGeometry(railGeo), edgeDark));

    const rRail = lRail.clone();
    rRail.position.x = width / 2;
    g.add(lRail, rRail);

    const rungGeo = new THREE.BoxGeometry(width, 0.11, 0.11);
    const rungs = Math.floor(height / 0.72);
    for (let i = 1; i < rungs; i++) {
      const rung = new THREE.Mesh(rungGeo, mat.rungGold);
      rung.position.set(0, yBottom + i * (height / rungs), 0);
      rung.castShadow = true;
      rung.add(new THREE.LineSegments(new THREE.EdgesGeometry(rungGeo), edgeDark));
      g.add(rung);
    }

    const handleGeo = new THREE.BoxGeometry(0.15, 1.45, 0.15);
    [-width / 2, width / 2].forEach((rx) => {
      const handle = new THREE.Mesh(handleGeo, mat.rungGold);
      handle.position.set(rx, yTop + 0.72, 0);
      handle.castShadow = true;
      handle.add(new THREE.LineSegments(new THREE.EdgesGeometry(handleGeo), edgeDark));
      g.add(handle);
    });

    scene.add(g);
    ladders.push(config);
  }

  // ROOM 1: Manual ladder climbing to Middle Bunk (y = 3.6)
  addLadder({
    name: "Room 1 Middle Bed",
    roomId: "room1",
    x: 3.76,
    z: 1.6,
    yBottom: 0,
    yTop: 3.6,
    rotY: Math.PI / 2,
    width: 1.45,
    climbX: 3.3,
    climbZ: 1.6,
    topEyeOffset: 2.35,
    hasLoft: false,
    floorStepOff: { x: 2.75, z: 1.6 },
    bedSleepPos: { x: 8.3, y: 5.05, z: 1.5, yaw: Math.PI / 2, pitch: 0.05 },
  });
  addTable(3.3, 5.15, 2.8, 1.35);

  // ROOM 2: Manual full-height ladder climbing onto 2×3 Space Top loft (y = 7.0)
  addLadder({
    name: "Room 2 Top Bed",
    roomId: "room2",
    x: 6.0,
    z: 6.26,
    yBottom: 0,
    yTop: 7.0,
    rotY: 0,
    width: 1.5,
    climbX: 6.0,
    climbZ: 6.68,
    topEyeOffset: 3.1,
    hasLoft: true,
    loftStepOn: { x: 6.0, z: 5.38 },
    floorStepOff: { x: 6.0, z: 7.25 },
    bedSleepPos: { x: 8.3, y: 8.65, z: 1.5, yaw: Math.PI / 2, pitch: 0.05 },
  });
  addTable(3.2, 9.15, 2.6, 1.35);

  // ROOM 3: 3×2 Table cleanly inside Room 3's 2×3 extra space
  addTable(5.95, 4.5, 1.6, 2.6);

  const walkBeds = [
    {
      roomId: "room3",
      name: "Room 3 Bottom Bed",
      mode: "floor",
      x: 8.5,
      z: 3.4,
      sleepPos: { x: 8.3, y: 2.15, z: 1.5, yaw: Math.PI / 2, pitch: 0.05 },
    },
    {
      roomId: "room2",
      name: "Room 2 Top Bed",
      mode: "loft",
      x: 6.0,
      z: 3.4,
      sleepPos: { x: 8.3, y: 8.65, z: 1.5, yaw: Math.PI / 2, pitch: 0.05 },
    },
  ];

  // ==========================================================
  // 7. CRISP INTERIOR & FULL-BRICK GALLERY LIGHTING
  // ==========================================================
  const roomLights = [
    addRoomLight(-2.2, 9.2, 1.0, 0.85, 14),  // Outside Gallery (North end)
    addRoomLight(-2.2, 9.2, 4.7, 0.85, 14),  // Outside Gallery (Mid-north)
    addRoomLight(-2.2, 9.2, 8.3, 0.85, 14),  // Outside Gallery (Mid-south)
    addRoomLight(-2.2, 9.2, 12.0, 0.85, 14), // Outside Gallery (South end)
    addRoomLight(2.0, 9.8, 3.0, 0.85, 14),   // Room 1 ceiling
    addRoomLight(3.5, 9.8, 8.0, 0.85, 14),   // Room 2 ceiling
    addRoomLight(6.0, 10.3, 4.5, 0.78, 10),  // Room 2 Space Top loft
    addRoomLight(6.0, 5.8, 4.5, 0.65, 9),    // Room 3 2×3 table nook
    addRoomLight(5.0, 9.8, 11.5, 0.85, 14),  // Room 3 3×10 gallery
    addRoomLight(8.5, 9.8, 6.5, 0.8, 12),    // Room 3 3×7 corridor
    addRoomLight(7.0, 2.9, 1.5, 0.6, 8),     // Bottom Bunk
    addRoomLight(7.0, 6.5, 1.5, 0.6, 8),     // Middle Bunk
    addRoomLight(7.0, 10.4, 1.5, 0.6, 8),    // Top Bunk
  ];

  return { doors, ceiling, spaceTopSlab, mat, ladders, walkBeds, roomLights };
}
