// levels.js — 7 Levels, cumulative room unlocks, door-state mission tracker & localStorage sync
const LevelManager = (() => {
  const STORAGE_KEY = "cabin_3d_game_progress";

  const LEVELS = [
    {
      id: 1,
      tag: "LEVEL 1",
      tagClass: "emerald",
      title: "Room 1 Cabin",
      accessLabel: "Access: Room 1",
      accessibleRooms: ["room1"],
      desc: "Enter Room 1, climb the manual ladder to the Middle Bunk, sleep, and climb back down.",
      spawn: { x: -2.4, z: 2.5, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Open Room 1 Door (Emerald) and step inside",
        "Climb the ladder and Sleep on Room 1's Middle Bed (F)",
        "Wake Up (F) and climb back down to the floor",
      ],
    },
    {
      id: 2,
      tag: "LEVEL 2",
      tagClass: "amber",
      title: "Room 2 Loft",
      accessLabel: "Access: Rooms 1 & 2",
      accessibleRooms: ["room1", "room2"],
      desc: "Room 2 unlocks while Room 1 stays open. Climb onto the 2×3 Space Top loft and rest on the Top Bunk.",
      spawn: { x: -2.4, z: 8.0, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Open Room 2 Door (Amber) and step inside",
        "Climb the ladder onto Space Top and Sleep on Room 2's Top Bed (F)",
        "Wake Up (F) and climb back down to Room 2's floor",
      ],
    },
    {
      id: 3,
      tag: "LEVEL 3",
      tagClass: "cobalt",
      title: "Room 3 Suite",
      accessLabel: "Access: Rooms 1, 2 & 3",
      accessibleRooms: ["room1", "room2", "room3"],
      desc: "All 3 cabins are now open. Explore Room 3's 3×10 gallery, 2×3 table nook, and Bottom Bunk.",
      spawn: { x: -2.4, z: 11.5, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Open Room 3 Door (Cobalt) and step inside",
        "Walk to the 3×2 study table inside Room 3's 2×3 extra space",
        "Sleep on Room 3's Bottom Bed (F) and Wake Up (F)",
      ],
    },
    {
      id: 4,
      tag: "LEVEL 4",
      tagClass: "violet",
      title: "Full Cabin Inspection",
      accessLabel: "Access: All 3 Rooms",
      accessibleRooms: ["room1", "room2", "room3"],
      desc: "Inspect Room 1's table, climb to Room 2's Space Top loft, and finish by resting in Room 3.",
      spawn: { x: -2.4, z: 6.5, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Enter Room 1 and inspect the study table by the 1×3 extra space",
        "Enter Room 2 and climb up onto the 2×3 Space Top loft",
        "Climb down, enter Room 3, Sleep on the Bottom Bed (F) & Wake Up",
      ],
    },
    {
      id: 5,
      tag: "LEVEL 5",
      tagClass: "rose",
      title: "Triple-Bunk Master Run",
      accessLabel: "Access: All 3 Rooms",
      accessibleRooms: ["room1", "room2", "room3"],
      desc: "Test every bunk in the triple-decker tower—Middle, Top, and Bottom—then return to the gallery.",
      spawn: { x: -2.4, z: 6.5, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Sleep & Wake Up on Room 1's Middle Bed (F)",
        "Sleep & Wake Up on Room 2's Top Bed (F)",
        "Sleep & Wake Up on Room 3's Bottom Bed (F)",
        "Return back outside into the Outside Gallery",
      ],
    },
    {
      id: 6,
      tag: "LEVEL 6",
      tagClass: "teal",
      title: "Closed-Door Loft Rest",
      accessLabel: "Access: All 3 Rooms",
      accessibleRooms: ["room1", "room2", "room3"],
      desc: "Enter Room 2, close Room 2's door behind you, climb up to the Top Bunk, and sleep with the door shut.",
      spawn: { x: -2.4, z: 8.0, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Enter Room 2 and close Room 2 Door behind you (F)",
        "Climb onto Space Top and Sleep on Room 2's Top Bed with Room 2 Door closed (F)",
        "Wake Up (F) to finish the mission",
      ],
    },
    {
      id: 7,
      tag: "LEVEL 7",
      tagClass: "orange",
      title: "Night Watch Protocol",
      accessLabel: "Access: All 3 Rooms",
      accessibleRooms: ["room1", "room2", "room3"],
      desc: "Inspect Room 2's study table, leave Rooms 1 & 2 doors open, shut Room 3's door, and sleep in Room 3.",
      spawn: { x: -2.4, z: 8.0, yaw: -Math.PI / 2, pitch: 0 },
      steps: [
        "Enter Room 2 and inspect Room 2's study table",
        "Keep both Room 1 Door and Room 2 Door OPEN",
        "Enter Room 3 and close Room 3 Door behind you (F)",
        "Sleep on Room 3's Bottom Bed (F) & Wake Up (Room 3 closed, Rooms 1 & 2 open)",
      ],
    },
  ];

  let state = {
    unlockedUpTo: 1,
    completed: [],
  };

  let activeLevel = null;
  let currentStep = 0;
  let stepSlept = false;
  let inspectedR2Table = false;
  let isLevelCompleted = false;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.completed)) {
        state.completed = parsed.completed.filter(
          (id) => typeof id === "number" && id >= 1 && id <= LEVELS.length
        );
      }
      if (parsed && typeof parsed.unlockedUpTo === "number") {
        state.unlockedUpTo = Math.max(1, Math.min(LEVELS.length, parsed.unlockedUpTo));
      }
      // Automatically unlock the next level if the player previously beat the prior max level
      if (state.completed.length > 0) {
        const maxDone = Math.max(...state.completed);
        state.unlockedUpTo = Math.min(LEVELS.length, Math.max(state.unlockedUpTo, maxDone + 1));
      }
    } catch {
      state = { unlockedUpTo: 1, completed: [] };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage blocked — progress still runs cleanly in memory
    }
  }

  function resetProgress() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      document.cookie = "cabin_game_progress=; max-age=0; path=/; SameSite=Lax";
    } catch {
      // Ignore storage errors
    }
    state = { unlockedUpTo: 1, completed: [] };
    activeLevel = null;
    currentStep = 0;
    stepSlept = false;
    inspectedR2Table = false;
    isLevelCompleted = false;
  }

  loadProgress();

  function getLevels() {
    return LEVELS;
  }

  function getLevelById(id) {
    return LEVELS.find((l) => l.id === id) || null;
  }

  function isUnlocked(id) {
    return id <= state.unlockedUpTo;
  }

  function isCompleted(id) {
    return state.completed.includes(id);
  }

  function getActiveLevel() {
    return activeLevel;
  }

  function getStats() {
    return {
      total: LEVELS.length,
      completedCount: state.completed.length,
      unlockedUpTo: state.unlockedUpTo,
    };
  }

  function startLevel(id) {
    const level = getLevelById(id);
    if (!level || !isUnlocked(id)) return null;
    activeLevel = level;
    currentStep = 0;
    stepSlept = false;
    inspectedR2Table = false;
    isLevelCompleted = false;
    renderMissionHUD();
    return level;
  }

  function renderMissionHUD() {
    const titleEl = document.getElementById("mission-title");
    const listEl = document.getElementById("mission-list");
    if (!titleEl || !listEl || !activeLevel) return;

    titleEl.textContent = `${activeLevel.tag} · ${activeLevel.title.toUpperCase()}`;
    listEl.innerHTML = activeLevel.steps
      .map((text, idx) => {
        const cls = idx < currentStep ? "done" : idx === currentStep ? "active" : "";
        const mark = idx < currentStep ? "✓" : idx === currentStep ? "▸" : "•";
        return `<li class="mission-item ${cls}"><span>${mark}</span><span>${text}</span></li>`;
      })
      .join("");
  }

  // Helper checks for which cabin the player is physically inside
  function isInRoom2(player) {
    const p = player.pos;
    return (
      (p.x > 0.25 && p.x < 7.0 && p.z >= 6.0 && p.z < 10.0) ||
      player.mode === "loft" ||
      (player.mode === "ladder" && player.activeLadder && player.activeLadder.roomId === "room2")
    );
  }

  function isInRoom3(player) {
    const p = player.pos;
    if (player.mode !== "floor") return false;
    return (
      (p.x > 0.25 && p.z >= 10.0) ||
      (p.x >= 7.0 && p.z >= 3.0) ||
      (p.x >= 5.0 && p.x < 7.0 && p.z >= 3.0 && p.z < 6.0)
    );
  }

  // Tracks mission objectives live (including open/closed door rules)
  function updateMission(player, sleepRoomId, doors = []) {
    if (!activeLevel || isLevelCompleted || !player) return null;

    const prevStep = currentStep;
    const p = player.pos;

    const r1Door = doors.find((d) => d.roomId === "room1");
    const r2Door = doors.find((d) => d.roomId === "room2");
    const r3Door = doors.find((d) => d.roomId === "room3");

    if (activeLevel.id === 1) {
      if (currentStep === 0) {
        if (p.x > 0.65 && p.x < 5.0 && p.z > 0.1 && p.z < 6.0) {
          currentStep = 1;
        }
      } else if (currentStep === 1) {
        if (player.isSleeping && sleepRoomId === "room1") {
          stepSlept = true;
          currentStep = 2;
        }
      } else if (currentStep === 2) {
        if (stepSlept && !player.isSleeping && player.mode === "floor") {
          currentStep = 3;
        }
      }
    } else if (activeLevel.id === 2) {
      if (currentStep === 0) {
        if (p.x > 0.65 && p.x < 7.0 && p.z > 6.0 && p.z < 10.0) {
          currentStep = 1;
        }
      } else if (currentStep === 1) {
        if (player.isSleeping && sleepRoomId === "room2") {
          stepSlept = true;
          currentStep = 2;
        }
      } else if (currentStep === 2) {
        if (stepSlept && !player.isSleeping && player.mode === "floor") {
          currentStep = 3;
        }
      }
    } else if (activeLevel.id === 3) {
      if (currentStep === 0) {
        if (p.x > 0.65 && p.z > 10.0) {
          currentStep = 1;
        }
      } else if (currentStep === 1) {
        const distToTable = Math.hypot(p.x - 5.95, p.z - 4.5);
        if (distToTable < 2.6 && p.z < 7.0) {
          currentStep = 2;
        }
      } else if (currentStep === 2) {
        if (player.isSleeping && sleepRoomId === "room3") {
          stepSlept = true;
        } else if (stepSlept && !player.isSleeping) {
          stepSlept = false;
          currentStep = 3;
        }
      }
    } else if (activeLevel.id === 4) {
      if (currentStep === 0) {
        const distToR1Table = Math.hypot(p.x - 3.3, p.z - 5.15);
        if (distToR1Table < 2.4 && p.x < 5.0 && p.z < 6.0) {
          currentStep = 1;
        }
      } else if (currentStep === 1) {
        if (player.mode === "loft") {
          currentStep = 2;
        }
      } else if (currentStep === 2) {
        if (player.isSleeping && sleepRoomId === "room3") {
          stepSlept = true;
        } else if (stepSlept && !player.isSleeping) {
          stepSlept = false;
          currentStep = 3;
        }
      }
    } else if (activeLevel.id === 5) {
      if (currentStep === 0) {
        if (player.isSleeping && sleepRoomId === "room1") {
          stepSlept = true;
        } else if (stepSlept && !player.isSleeping) {
          stepSlept = false;
          currentStep = 1;
        }
      } else if (currentStep === 1) {
        if (player.isSleeping && sleepRoomId === "room2") {
          stepSlept = true;
        } else if (stepSlept && !player.isSleeping) {
          stepSlept = false;
          currentStep = 2;
        }
      } else if (currentStep === 2) {
        if (player.isSleeping && sleepRoomId === "room3") {
          stepSlept = true;
        } else if (stepSlept && !player.isSleeping) {
          stepSlept = false;
          currentStep = 3;
        }
      } else if (currentStep === 3) {
        if (p.x < -0.5 && player.mode === "floor") {
          currentStep = 4;
        }
      }
    } else if (activeLevel.id === 6) {
      // Level 6: Sleep in Room 2 keeping Room 2 Door CLOSED
      const r2Closed = r2Door ? !r2Door.isOpen : false;
      const insideR2 = isInRoom2(player);

      if (!stepSlept) {
        if (!insideR2 || !r2Closed) {
          // Live checklist updates if player leaves or re-opens Room 2's door
          currentStep = 0;
        } else {
          currentStep = 1;
          if (player.isSleeping && sleepRoomId === "room2" && r2Closed) {
            stepSlept = true;
            currentStep = 2;
          }
        }
      } else if (!player.isSleeping) {
        currentStep = 3;
      }
    } else if (activeLevel.id === 7) {
      // Level 7: Inspect Room 2 table -> Room 1 & 2 doors OPEN -> Room 3 door CLOSED -> Sleep in Room 3
      const r1Open = r1Door ? r1Door.isOpen : false;
      const r2Open = r2Door ? r2Door.isOpen : false;
      const r3Closed = r3Door ? !r3Door.isOpen : false;
      const othersOpen = r1Open && r2Open;

      if (!inspectedR2Table) {
        // Room 2's study table is at (3.2, 9.15) inside Room 2 (x: 0..7, z: 6..10)
        const distToR2Table = Math.hypot(p.x - 3.2, p.z - 9.15);
        if (p.x > 0.3 && p.x < 7.0 && p.z >= 6.0 && p.z < 10.0 && distToR2Table < 2.4) {
          inspectedR2Table = true;
        }
      }

      if (!inspectedR2Table) {
        currentStep = 0;
      } else if (!stepSlept) {
        if (!othersOpen) {
          currentStep = 1;
        } else if (!isInRoom3(player) || !r3Closed) {
          currentStep = 2;
        } else {
          currentStep = 3;
          if (player.isSleeping && sleepRoomId === "room3" && r3Closed && othersOpen) {
            stepSlept = true;
          }
        }
      } else if (!player.isSleeping) {
        currentStep = 4;
      }
    }

    if (currentStep !== prevStep) {
      renderMissionHUD();
    }

    if (currentStep >= activeLevel.steps.length) {
      isLevelCompleted = true;
      if (!state.completed.includes(activeLevel.id)) {
        state.completed.push(activeLevel.id);
      }
      let unlockedNextId = null;
      if (activeLevel.id < LEVELS.length && state.unlockedUpTo <= activeLevel.id) {
        state.unlockedUpTo = activeLevel.id + 1;
        unlockedNextId = state.unlockedUpTo;
      }
      saveProgress();
      return {
        completed: true,
        level: activeLevel,
        unlockedNextId,
        nextLevelId: activeLevel.id < LEVELS.length ? activeLevel.id + 1 : null,
      };
    }

    return null;
  }

  function renderMenu(gridEl, feedbackEl, onSelectLevel) {
    gridEl.innerHTML = "";

    const stats = getStats();
    const progressText = document.getElementById("progress-text");
    const unlockedText = document.getElementById("unlocked-text");
    const progressFill = document.getElementById("progress-fill");

    if (progressText) {
      progressText.textContent = `${stats.completedCount} / ${stats.total} Levels Completed`;
    }
    if (unlockedText) {
      unlockedText.textContent = `${stats.unlockedUpTo} / ${stats.total} Unlocked`;
    }
    if (progressFill) {
      progressFill.style.width = `${Math.round((stats.completedCount / stats.total) * 100)}%`;
    }

    const lockSvg = `
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="4" y="11" width="16" height="10" rx="2"></rect>
        <path d="M8 11V7a4 4 0 0 1 8 0v4"></path>
      </svg>`;
    const playSvg = `
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="7 4 20 12 7 20 7 4"></polygon>
      </svg>`;
    const checkSvg = `
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>`;

    LEVELS.forEach((lvl) => {
      const unlocked = isUnlocked(lvl.id);
      const completed = isCompleted(lvl.id);

      const card = document.createElement("div");
      card.className = `level-card ${unlocked ? "unlocked" : "locked"} ${completed ? "completed" : ""}`;

      const iconHtml = completed ? checkSvg : unlocked ? playSvg : lockSvg;
      const pillClass = completed ? "done" : unlocked ? "play" : "locked";
      const pillText = completed ? "COMPLETED · REPLAY" : unlocked ? "PLAY LEVEL" : "LOCKED";

      card.innerHTML = `
        <div class="card-top-row">
          <span class="level-tag ${lvl.tagClass}">${lvl.tag}</span>
          <div class="status-icon" aria-hidden="true">${iconHtml}</div>
        </div>
        <h2>${lvl.title}</h2>
        <span class="access-chip">${lvl.accessLabel}</span>
        <p>${lvl.desc}</p>
        <span class="level-pill ${pillClass}">${pillText}</span>
      `;

      card.addEventListener("click", () => {
        if (!unlocked) {
          card.classList.remove("shake");
          void card.offsetWidth;
          card.classList.add("shake");
          feedbackEl.textContent = `Level ${lvl.id} is locked. Complete Level ${lvl.id - 1} to unlock it.`;
          return;
        }
        onSelectLevel(lvl.id);
      });

      gridEl.appendChild(card);
    });
  }

  return {
    getLevels,
    getLevelById,
    isUnlocked,
    isCompleted,
    getActiveLevel,
    getStats,
    startLevel,
    updateMission,
    renderMenu,
    resetProgress,
  };
})();
