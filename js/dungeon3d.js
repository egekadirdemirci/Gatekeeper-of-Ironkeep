// ============================================================================
// GATEKEEPER OF IRONKEEP — PUNISHMENT (Three.js 0.160.0 3D Horror Escape)
// Ultra-optimized 60 FPS WebGL engine: single InstancedMesh for all 17x17 walls,
// max 3 dynamic PointLights, MeshLambertMaterial, DPR=1, zero-GC throttled BFS,
// Gothic Arched Exit Portal, 4-part animated Executioner & 40s Enraged Mode!
// ============================================================================

window.Gatekeeper = window.Gatekeeper || {};

(function (GK) {
  const CELL = 4.0;
  const WALL_H = 3.9;
  const RAGE_TIME = 40; // Seconds before Executioner becomes ENRAGED!

  // 17x17 sprawling interconnected horror labyrinth (1 = stone wall, 0 = corridor)
  const MAZE = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ];

  const ROWS = MAZE.length;
  const COLS = MAZE[0].length;
  const GRID_N = ROWS * COLS;

  // Pre-allocated flat typed arrays for ZERO-GC BFS pathfinding!
  const bfsVisited = new Uint8Array(GRID_N);
  const bfsParent = new Int16Array(GRID_N);
  const bfsQueue = new Int16Array(GRID_N);
  const DIRS = [1, -1, COLS, -COLS];
  const DIR_X = [1, -1, 0, 0];
  const DIR_Z = [0, 0, 1, -1];

  const KEY_CELLS = [
    { gx: 15, gz: 1 },
    { gx: 1, gz: 11 },
    { gx: 7, gz: 15 }
  ];
  const EXIT_CELL = { gx: 15, gz: 8 };
  const PLAYER_START = { gx: 1, gz: 1 };
  const WARDEN_START = { gx: 15, gz: 15 };

  const TORCH_CELLS = [
    { gx: 5, gz: 3 },
    { gx: 8, gz: 7 },
    { gx: 13, gz: 5 },
    { gx: 3, gz: 9 },
    { gx: 9, gz: 13 },
    { gx: 13, gz: 11 }
  ];

  function bfsNextCellFast(fromGx, fromGz, toGx, toGz) {
    const startIdx = fromGz * COLS + fromGx;
    const goalIdx = toGz * COLS + toGx;
    if (startIdx === goalIdx) return { gx: toGx, gz: toGz };

    bfsVisited.fill(0);
    bfsParent.fill(-1);

    let head = 0;
    let tail = 0;
    bfsQueue[tail++] = startIdx;
    bfsVisited[startIdx] = 1;

    while (head < tail) {
      const cur = bfsQueue[head++];
      if (cur === goalIdx) break;
      const cx = cur % COLS;
      const cz = (cur - cx) / COLS;

      for (let i = 0; i < 4; i++) {
        const nx = cx + DIR_X[i];
        const nz = cz + DIR_Z[i];
        if (nx >= 0 && nx < COLS && nz >= 0 && nz < ROWS && MAZE[nz][nx] === 0) {
          const nIdx = cur + DIRS[i];
          if (!bfsVisited[nIdx]) {
            bfsVisited[nIdx] = 1;
            bfsParent[nIdx] = cur;
            bfsQueue[tail++] = nIdx;
          }
        }
      }
    }

    if (!bfsVisited[goalIdx]) return { gx: fromGx, gz: fromGz };
    let step = goalIdx;
    while (bfsParent[step] !== -1 && bfsParent[step] !== startIdx) {
      step = bfsParent[step];
    }
    return { gx: step % COLS, gz: Math.floor(step / COLS) };
  }

  function makeStoneTexture(base, mortar, crackColor) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, 64, 64);

    const rows = 4;
    const cols = 2;
    const rh = 16;
    const cw = 32;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 16;
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + offset + 2;
        const y = r * rh + 2;
        ctx.fillStyle = base;
        ctx.fillRect(x, y, cw - 3, rh - 3);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x, y, cw - 3, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x, y + rh - 5, cw - 3, 2);
      }
    }
    ctx.strokeStyle = crackColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(11, 9); ctx.lineTo(18, 21); ctx.lineTo(14, 32);
    ctx.moveTo(46, 37); ctx.lineTo(52, 49);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  function makeFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0e0a12';
    ctx.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const tone = 24 + ((x * 11 + y * 17) % 14);
        ctx.fillStyle = `rgb(${tone}, ${tone - 4}, ${tone + 6})`;
        ctx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(17, 17);
    return tex;
  }

  function makePortalTexture(unlocked) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 3, 32, 32, 31);
    if (unlocked) {
      g.addColorStop(0, '#ecfdf5');
      g.addColorStop(0.28, '#4ade80');
      g.addColorStop(0.62, '#15803d');
      g.addColorStop(1, '#052e16');
    } else {
      g.addColorStop(0, '#fca5a5');
      g.addColorStop(0.25, '#b91c1c');
      g.addColorStop(0.65, '#450a0a');
      g.addColorStop(1, '#140406');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = unlocked ? 'rgba(254, 240, 138, 0.72)' : 'rgba(248, 113, 113, 0.45)';
    ctx.lineWidth = 2;
    for (let r = 8; r <= 27; r += 6) {
      ctx.beginPath();
      ctx.arc(32, 32, r, 0, Math.PI * 1.45);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    return tex;
  }

  function makeLayerTexture(dataUri, w, h) {
    const texCanvas = document.createElement('canvas');
    texCanvas.width = w || 320;
    texCanvas.height = h || 427;
    const tex = new THREE.CanvasTexture(texCanvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;

    if (dataUri) {
      const img = new Image();
      img.onload = () => {
        const c = texCanvas.getContext('2d');
        c.clearRect(0, 0, texCanvas.width, texCanvas.height);
        c.imageSmoothingEnabled = false;
        c.drawImage(img, 0, 0, texCanvas.width, texCanvas.height);
        tex.needsUpdate = true;
      };
      img.src = dataUri;
    }
    return tex;
  }

  function makeGlowDotTexture(inner, outer) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, outer);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = false;
    return tex;
  }

  class HorrorDungeon3D {
    constructor() {
      this.active = false;
      this.outcome = 'running'; // running | jumpscare | caught | escaped
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.rafId = null;
      this.lastTime = 0;

      this.elapsedTime = 0;
      this.enraged = false;
      this.rageTime = RAGE_TIME;

      this.wallInstancedMesh = null;
      this.dynamicLightCount = 0;

      this.player = { x: 0, z: 0, yaw: 0, stamina: 100, bobPhase: 0, shake: 0 };
      this.warden = {
        x: 0, z: 0,
        mesh: null,
        legsPivot: null,
        torsoPivot: null,
        axePivot: null,
        headPivot: null,
        eyes: [],
        embers: [],
        light: null,
        stridePhase: 0,
        lastStompSign: 1,
        twitchTimer: 0.6,
        twitchAngle: 0,
        bfsTimer: 0,
        cachedNextCell: { gx: WARDEN_START.gx, gz: WARDEN_START.gz }
      };
      this.keys = [];
      this.keysCollected = 0;

      this.exit = {
        group: null,
        portalMesh: null,
        portalTexLocked: null,
        portalTexOpen: null,
        portcullis: null,
        runes: [],
        light: null,
        beacons: []
      };

      this.wallTorches = [];
      this.torchLight = null;

      this.input = { fwd: false, back: false, left: false, right: false, sprint: false };
      this.dragging = false;
      this.lastMouseX = 0;
      this.heartbeatTimer = 0;
      this.stepTimer = 0;
      this.jumpscareTimer = null;

      // DOM write caches (prevents 240+ redundant DOM reflows per second!)
      this._uiCache = { time: '', danger: '', stamina: -1, vig: '' };

      this.dom = {
        screen: document.getElementById('screen-dungeon3d'),
        canvas: document.getElementById('dungeon-canvas'),
        vignette: document.getElementById('dungeon-danger-vignette'),
        keysTxt: document.getElementById('d3d-keys'),
        dangerTxt: document.getElementById('d3d-danger'),
        timeTxt: document.getElementById('d3d-time'),
        timePill: document.getElementById('d3d-time-pill'),
        staminaFill: document.getElementById('d3d-stamina-fill'),
        objective: document.getElementById('d3d-objective'),
        jumpscareStage: document.getElementById('d3d-jumpscare-stage'),
        jumpscareRgbWrap: document.getElementById('jumpscare-rgb-wrap'),
        caughtOverlay: document.getElementById('d3d-caught-overlay'),
        strobeFlash: document.getElementById('d3d-strobe-flash'),
        escapedOverlay: document.getElementById('d3d-escaped-overlay')
      };

      this._preloadJumpscareImages();

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onResize = this._onResize.bind(this);
      this._loop = this._loop.bind(this);
      this._bindMouseLook();
    }

    _preloadJumpscareImages() {
      const src = (GK.HORROR_SPRITES && GK.HORROR_SPRITES.jumpscare) || 'assets/executioner-jumpscare.png';
      // Assign embedded data URI & force early browser decode so jumpscare NEVER misses a frame!
      document.querySelectorAll('#d3d-jumpscare-stage .js-layer, #jumpscare-img').forEach((img) => {
        img.src = src;
        if (img.decode) img.decode().catch(() => {});
      });
    }

    _bindMouseLook() {
      const c = this.dom.canvas;
      if (!c) return;
      c.addEventListener('mousedown', (e) => {
        if (!this.active || this.outcome !== 'running') return;
        this.dragging = true;
        this.lastMouseX = e.clientX;
      });
      window.addEventListener('mouseup', () => { this.dragging = false; });
      window.addEventListener('mousemove', (e) => {
        if (!this.dragging || !this.active || this.outcome !== 'running') return;
        const dx = e.clientX - this.lastMouseX;
        this.lastMouseX = e.clientX;
        this.player.yaw -= dx * 0.0065;
      });
    }

    _cellToWorld(gx, gz) {
      return { x: gx * CELL + CELL * 0.5, z: gz * CELL + CELL * 0.5 };
    }

    _worldToCell(x, z) {
      return {
        gx: Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL))),
        gz: Math.max(0, Math.min(ROWS - 1, Math.floor(z / CELL)))
      };
    }

    _isWallAt(x, z, radius) {
      const x1 = Math.floor((x - radius) / CELL);
      const x2 = Math.floor((x + radius) / CELL);
      const z1 = Math.floor((z - radius) / CELL);
      const z2 = Math.floor((z + radius) / CELL);
      return (
        z1 < 0 || z2 >= ROWS || x1 < 0 || x2 >= COLS ||
        MAZE[z1][x1] === 1 || MAZE[z1][x2] === 1 ||
        MAZE[z2][x1] === 1 || MAZE[z2][x2] === 1
      );
    }

    _buildGothicExitGate() {
      const exitPos = this._cellToWorld(EXIT_CELL.gx, EXIT_CELL.gz);
      const group = new THREE.Group();

      const darkStone = new THREE.MeshLambertMaterial({ color: 0x3b3348 });
      const trimGold = new THREE.MeshLambertMaterial({ color: 0xd97706, emissive: 0x78350f, emissiveIntensity: 0.55 });
      const ironMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const gateFlameTex = makeGlowDotTexture('rgba(255, 250, 210, 1)', 'rgba(245, 158, 11, 0.85)');
      const gateFlameMat = new THREE.SpriteMaterial({
        map: gateFlameTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        fog: false,
        depthWrite: false
      });

      [-1.52, 1.52].forEach((px) => {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.45, 0.85), darkStone);
        base.position.set(px, 0.22, 0);
        group.add(base);

        const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.1, 0.68), darkStone);
        col.position.set(px, 1.85, 0);
        group.add(col);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.3, 0.84), trimGold);
        cap.position.set(px, 3.22, 0);
        group.add(cap);

        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.08, 0.22, 6), ironMat);
        bowl.position.set(px, 2.25, 0.46);
        group.add(bowl);

        const gFlame = new THREE.Sprite(gateFlameMat);
        gFlame.scale.set(0.75, 0.85, 1);
        gFlame.position.set(px, 2.62, 0.46);
        group.add(gFlame);
      });

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.52, 0.82), darkStone);
      lintel.position.set(0, 3.55, 0);
      group.add(lintel);

      const archRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.16, 6, 12, Math.PI), trimGold);
      archRing.position.set(0, 2.22, 0.12);
      group.add(archRing);

      const runes = [];
      [-0.78, 0, 0.78].forEach((rx, idx) => {
        const ry = idx === 1 ? 3.56 : 3.44;
        const rMat = new THREE.MeshLambertMaterial({ color: 0x7f1d1d, emissive: 0xdc2626, emissiveIntensity: 0.85 });
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), rMat);
        gem.position.set(rx, ry, 0.48);
        group.add(gem);
        runes.push(gem);
      });

      const portalTexLocked = makePortalTexture(false);
      const portalTexOpen = makePortalTexture(true);
      const portalMat = new THREE.MeshBasicMaterial({
        map: portalTexLocked,
        transparent: true,
        opacity: 0.96,
        fog: false,
        side: THREE.DoubleSide
      });
      const portalMesh = new THREE.Mesh(new THREE.CircleGeometry(1.42, 16), portalMat);
      portalMesh.position.set(0, 1.75, -0.05);
      group.add(portalMesh);

      const portcullis = new THREE.Group();
      const barGeo = new THREE.CylinderGeometry(0.055, 0.055, 3.2, 5);
      const spikeGeo = new THREE.ConeGeometry(0.09, 0.28, 4);
      for (let bx = -1.05; bx <= 1.06; bx += 0.42) {
        const bar = new THREE.Mesh(barGeo, ironMat);
        bar.position.set(bx, 1.65, 0.22);
        portcullis.add(bar);

        const spike = new THREE.Mesh(spikeGeo, ironMat);
        spike.rotation.x = Math.PI;
        spike.position.set(bx, 0.14, 0.22);
        portcullis.add(spike);
      }
      const crossGeo = new THREE.BoxGeometry(2.6, 0.12, 0.1);
      [0.85, 1.95, 2.9].forEach((hy) => {
        const cross = new THREE.Mesh(crossGeo, ironMat);
        cross.position.set(0, hy, 0.22);
        portcullis.add(cross);
      });
      group.add(portcullis);

      const beaconTex = makeGlowDotTexture('rgba(236, 253, 245, 0.95)', 'rgba(34, 197, 94, 0.6)');
      const beaconMat = new THREE.SpriteMaterial({
        map: beaconTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      });
      const beacons = [];
      for (let i = 0; i < 6; i++) {
        const sp = new THREE.Sprite(beaconMat);
        sp.scale.set(0.24, 0.24, 1);
        sp.visible = false;
        group.add(sp);
        beacons.push({ sprite: sp, angle: (i / 6) * Math.PI * 2, y: 0.45 + i * 0.42 });
      }

      group.position.set(exitPos.x + 1.35, 0, exitPos.z);
      group.rotation.y = -Math.PI / 2;
      this.scene.add(group);

      // Light #3 of 3: Exit Portal PointLight
      const exitLight = new THREE.PointLight(0xef4444, 5.2, 20);
      exitLight.position.set(exitPos.x - 0.5, 2.5, exitPos.z);
      this.scene.add(exitLight);

      this.exit = {
        group,
        portalMesh,
        portalTexLocked,
        portalTexOpen,
        portcullis,
        runes,
        light: exitLight,
        beacons
      };
    }

    _buildWallTorches() {
      // Zero dynamic PointLights here — pure zero-cost additive glowing sprites!
      const bracketMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
      const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.3, 5);
      const flameTex = makeGlowDotTexture('rgba(255, 245, 200, 0.95)', 'rgba(245, 130, 32, 0.8)');
      const haloTex = makeGlowDotTexture('rgba(255, 150, 50, 0.45)', 'rgba(220, 90, 20, 0.08)');
      const flameMat = new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
      const haloMat = new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });

      TORCH_CELLS.forEach((cell) => {
        const pos = this._cellToWorld(cell.gx, cell.gz);
        const pole = new THREE.Mesh(poleGeo, bracketMat);
        pole.position.set(pos.x, 0.65, pos.z);
        this.scene.add(pole);

        const flame = new THREE.Sprite(flameMat);
        flame.scale.set(0.55, 0.55, 1);
        flame.position.set(pos.x, 1.48, pos.z);
        this.scene.add(flame);

        const halo = new THREE.Sprite(haloMat);
        halo.scale.set(2.4, 2.4, 1);
        halo.position.set(pos.x, 1.5, pos.z);
        this.scene.add(halo);

        this.wallTorches.push({ flame, halo });
      });
    }

    _initThree() {
      if (this.renderer) return true;
      if (typeof window.THREE === 'undefined' || !this.dom.canvas) return false;

      try {
        // Ultra-fast WebGL settings: DPR 1.0, antialias false (crisp retro pixel horror + 4x faster!)
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.dom.canvas,
          antialias: false,
          powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(1);

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050208);
        this.scene.fog = new THREE.FogExp2(0x050208, 0.155);

        this.camera = new THREE.PerspectiveCamera(72, 16 / 9, 0.15, 42);

        const amb = new THREE.AmbientLight(0x302242, 0.72);
        this.scene.add(amb);

        // Light #1 of 3: Player Handheld Torch
        this.torchLight = new THREE.PointLight(0xffb454, 3.4, 17, 1.45);
        this.scene.add(this.torchLight);

        // Fast MeshLambertMaterial Floor & Ceiling
        const totalW = COLS * CELL;
        const totalD = ROWS * CELL;
        const floorMat = new THREE.MeshLambertMaterial({ map: makeFloorTexture() });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(totalW, totalD), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(totalW / 2, 0, totalD / 2);
        this.scene.add(floor);

        const ceilMat = new THREE.MeshBasicMaterial({ color: 0x09050e });
        const ceil = new THREE.Mesh(new THREE.PlaneGeometry(totalW, totalD), ceilMat);
        ceil.rotation.x = Math.PI / 2;
        ceil.position.set(totalW / 2, WALL_H, totalD / 2);
        this.scene.add(ceil);

        // SINGLE INSTANCED MESH FOR ALL ~175 STONE WALLS (1 DRAW CALL TOTAL!)
        let wallCount = 0;
        for (let gz = 0; gz < ROWS; gz++) {
          for (let gx = 0; gx < COLS; gx++) {
            if (MAZE[gz][gx] === 1) wallCount++;
          }
        }
        const wallGeo = new THREE.BoxGeometry(CELL, WALL_H, CELL);
        const wallMat = new THREE.MeshLambertMaterial({ map: makeStoneTexture('#362b42', '#120c18', '#09050d') });
        const instWalls = new THREE.InstancedMesh(wallGeo, wallMat, wallCount);
        const dummy = new THREE.Object3D();
        let idx = 0;
        for (let gz = 0; gz < ROWS; gz++) {
          for (let gx = 0; gx < COLS; gx++) {
            if (MAZE[gz][gx] === 1) {
              const pos = this._cellToWorld(gx, gz);
              dummy.position.set(pos.x, WALL_H / 2, pos.z);
              dummy.updateMatrix();
              instWalls.setMatrixAt(idx++, dummy.matrix);
            }
          }
        }
        instWalls.instanceMatrix.needsUpdate = true;
        this.scene.add(instWalls);
        this.wallInstancedMesh = instWalls;

        this._buildGothicExitGate();
        this._buildWallTorches();

        // Articulated 4-Layer Animated 3D Gothic Horror Executioner
        const wGroup = new THREE.Group();
        const hs = GK.HORROR_SPRITES || {};

        const makeMat = (uri, w, h) => new THREE.MeshBasicMaterial({
          map: makeLayerTexture(uri, w, h),
          transparent: true,
          alphaTest: 0.16,
          side: THREE.DoubleSide
        });

        const legsPivot = new THREE.Group();
        legsPivot.position.set(0, 0, -0.04);
        const legsMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 3.66), makeMat(hs.legs, 320, 427));
        legsMesh.position.set(0, 1.72, 0);
        legsPivot.add(legsMesh);
        wGroup.add(legsPivot);

        const torsoPivot = new THREE.Group();
        torsoPivot.position.set(0, 1.15, 0);
        const torsoMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 3.66), makeMat(hs.torso, 320, 427));
        torsoMesh.position.set(0, 0.57, 0);
        torsoPivot.add(torsoMesh);

        const axePivot = new THREE.Group();
        axePivot.position.set(-0.52, 0.47, 0.06);
        const axeMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 3.66), makeMat(hs.axeArm, 320, 427));
        axeMesh.position.set(0.52, 0.10, 0);
        axePivot.add(axeMesh);
        torsoPivot.add(axePivot);

        const headPivot = new THREE.Group();
        headPivot.position.set(0.05, 1.34, 0.025);
        const headMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.75), makeMat(hs.head, 162, 180));
        headMesh.position.set(0, 0.34, 0);
        headPivot.add(headMesh);

        const eyeGlowTex = makeGlowDotTexture('rgba(255, 220, 220, 1)', 'rgba(255, 18, 18, 0.94)');
        const eyeMat = new THREE.SpriteMaterial({
          map: eyeGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          fog: false,
          depthWrite: false
        });
        const leftEye = new THREE.Sprite(eyeMat);
        leftEye.scale.set(0.16, 0.16, 1);
        leftEye.position.set(-0.085, 0.36, 0.06);
        const rightEye = new THREE.Sprite(eyeMat);
        rightEye.scale.set(0.16, 0.16, 1);
        rightEye.position.set(0.085, 0.36, 0.06);
        headPivot.add(leftEye);
        headPivot.add(rightEye);
        torsoPivot.add(headPivot);
        wGroup.add(torsoPivot);

        // 6 lightweight orbiting crimson embers
        const emberTex = makeGlowDotTexture('rgba(255, 80, 50, 0.92)', 'rgba(180, 10, 15, 0.5)');
        const emberMat = new THREE.SpriteMaterial({
          map: emberTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false
        });
        const embers = [];
        for (let i = 0; i < 6; i++) {
          const sp = new THREE.Sprite(emberMat);
          const s = 0.18 + (i % 2) * 0.08;
          sp.scale.set(s, s, 1);
          wGroup.add(sp);
          embers.push({
            sprite: sp,
            angle: (i / 6) * Math.PI * 2,
            radius: 0.78 + (i % 3) * 0.25,
            speed: 0.9 + (i % 3) * 0.4,
            baseY: 0.5 + (i / 6) * 2.3
          });
        }

        // Light #2 of 3: Executioner Crimson Aura PointLight
        const wLight = new THREE.PointLight(0xff1414, 6.0, 19, 1.3);
        wLight.position.set(0, 2.25, 0.6);
        wGroup.add(wLight);

        this.scene.add(wGroup);
        this.warden.mesh = wGroup;
        this.warden.legsPivot = legsPivot;
        this.warden.torsoPivot = torsoPivot;
        this.warden.axePivot = axePivot;
        this.warden.headPivot = headPivot;
        this.warden.eyes = [leftEye, rightEye];
        this.warden.embers = embers;
        this.warden.light = wLight;

        this.dynamicLightCount = 3;
        this._buildKeyMeshes();
        return true;
      } catch (_) {
        return false;
      }
    }

    _buildKeyMeshes() {
      this.keys.forEach((k) => {
        if (k.group && this.scene) this.scene.remove(k.group);
      });
      this.keys = [];

      // Emissive golden keys + vertical glowing beam (ZERO extra PointLights!)
      const goldMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const haloTex = makeGlowDotTexture('rgba(254, 240, 138, 0.9)', 'rgba(234, 179, 8, 0.22)');
      const haloMat = new THREE.SpriteMaterial({
        map: haloTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        fog: false,
        depthWrite: false
      });

      const ringGeo = new THREE.TorusGeometry(0.24, 0.06, 6, 12);
      const shaftGeo = new THREE.BoxGeometry(0.08, 0.55, 0.08);
      const tooth1Geo = new THREE.BoxGeometry(0.2, 0.07, 0.08);
      const tooth2Geo = new THREE.BoxGeometry(0.16, 0.07, 0.08);
      const beamGeo = new THREE.CylinderGeometry(0.14, 0.38, 3.6, 6, 1, true);

      KEY_CELLS.forEach((cell) => {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(ringGeo, goldMat);
        ring.position.y = 0.35;
        g.add(ring);

        const shaft = new THREE.Mesh(shaftGeo, goldMat);
        shaft.position.y = -0.08;
        g.add(shaft);

        const tooth1 = new THREE.Mesh(tooth1Geo, goldMat);
        tooth1.position.set(0.11, -0.22, 0);
        g.add(tooth1);

        const tooth2 = new THREE.Mesh(tooth2Geo, goldMat);
        tooth2.position.set(0.09, -0.34, 0);
        g.add(tooth2);

        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 0.45;
        g.add(beam);

        const halo = new THREE.Sprite(haloMat);
        halo.scale.set(1.4, 1.4, 1);
        g.add(halo);

        const pos = this._cellToWorld(cell.gx, cell.gz);
        g.position.set(pos.x, 1.35, pos.z);
        this.scene.add(g);

        this.keys.push({ gx: cell.gx, gz: cell.gz, x: pos.x, z: pos.z, collected: false, group: g });
      });
    }

    start() {
      if (!this.dom.screen) return;
      if (this.jumpscareTimer) { clearTimeout(this.jumpscareTimer); this.jumpscareTimer = null; }
      this.dom.screen.classList.remove('hidden');
      if (this.dom.jumpscareStage) this.dom.jumpscareStage.classList.add('hidden');
      this.dom.caughtOverlay.classList.add('hidden');
      this.dom.escapedOverlay.classList.add('hidden');
      this.dom.vignette.style.opacity = '0';
      this._uiCache = { time: '', danger: '', stamina: -1, vig: '' };

      if (!this._initThree()) {
        this.dom.objective.textContent = 'WebGL 3D is not available in this browser.';
        return;
      }

      this._onResize();

      this.elapsedTime = 0;
      this.enraged = false;
      this.scene.background.setHex(0x050208);
      this.scene.fog.color.setHex(0x050208);
      this.scene.fog.density = 0.155;

      const pStart = this._cellToWorld(PLAYER_START.gx, PLAYER_START.gz);
      this.player.x = pStart.x;
      this.player.z = pStart.z;
      this.player.yaw = -Math.PI / 2;
      this.player.stamina = 100;
      this.player.bobPhase = 0;
      this.player.shake = 0;

      const wStart = this._cellToWorld(WARDEN_START.gx, WARDEN_START.gz);
      this.warden.x = wStart.x;
      this.warden.z = wStart.z;
      this.warden.stridePhase = 0;
      this.warden.twitchAngle = 0;
      this.warden.bfsTimer = 0;
      this.warden.cachedNextCell = { gx: WARDEN_START.gx, gz: WARDEN_START.gz };
      this.warden.mesh.position.set(wStart.x, 0, wStart.z);
      this.warden.eyes.forEach((eye) => eye.scale.set(0.16, 0.16, 1));

      this.keysCollected = 0;
      this.keys.forEach((k) => {
        k.collected = false;
        k.group.visible = true;
      });
      if (this.exit.portalMesh) {
        this.exit.portalMesh.material.map = this.exit.portalTexLocked;
        this.exit.portalMesh.material.needsUpdate = true;
      }
      if (this.exit.portcullis) this.exit.portcullis.position.y = 0;
      if (this.exit.light) {
        this.exit.light.color.setHex(0xef4444);
        this.exit.light.intensity = 5.2;
      }
      this.exit.runes.forEach((gem) => {
        gem.material.color.setHex(0x7f1d1d);
        gem.material.emissive.setHex(0xdc2626);
        gem.material.emissiveIntensity = 0.85;
      });
      this.exit.beacons.forEach((b) => { b.sprite.visible = false; });

      this.dom.keysTxt.textContent = '0 / 3';
      this.dom.dangerTxt.textContent = 'FAR';
      if (this.dom.timeTxt) this.dom.timeTxt.textContent = '00:00';
      if (this.dom.timePill) this.dom.timePill.classList.remove('enraged');
      this.dom.staminaFill.style.width = '100%';
      this.dom.objective.classList.remove('enraged');
      this.dom.objective.textContent = 'FIND 3 GOLDEN KEYS AND ESCAPE THROUGH THE GOTHIC EXIT GATE!';
      this.dom.objective.style.borderColor = '#f5b82e';
      this.dom.objective.style.color = '#fef08a';

      this.input = { fwd: false, back: false, left: false, right: false, sprint: false };
      this.outcome = 'running';
      this.active = true;
      this.heartbeatTimer = 0;
      this.stepTimer = 0;
      this.lastTime = performance.now();

      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('resize', this._onResize);

      if (GK.Audio) GK.Audio.startHorrorDrone();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame(this._loop);
    }

    stop() {
      this.active = false;
      if (this.jumpscareTimer) { clearTimeout(this.jumpscareTimer); this.jumpscareTimer = null; }
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('resize', this._onResize);
      if (GK.Audio) GK.Audio.stopHorrorDrone();
      if (this.dom.jumpscareStage) this.dom.jumpscareStage.classList.add('hidden');
      if (this.dom.screen) this.dom.screen.classList.add('hidden');
    }

    _onResize() {
      if (!this.renderer || !this.camera || !this.dom.screen) return;
      const w = Math.max(320, Math.min(1280, this.dom.screen.clientWidth));
      const h = Math.max(240, Math.min(720, this.dom.screen.clientHeight));
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    _onKeyDown(e) {
      if (!this.active || this.outcome !== 'running') return;
      const c = e.code;
      if (c === 'KeyW' || c === 'ArrowUp') { this.input.fwd = true; e.preventDefault(); }
      else if (c === 'KeyS' || c === 'ArrowDown') { this.input.back = true; e.preventDefault(); }
      else if (c === 'KeyA' || c === 'ArrowLeft') { this.input.left = true; e.preventDefault(); }
      else if (c === 'KeyD' || c === 'ArrowRight') { this.input.right = true; e.preventDefault(); }
      else if (c === 'ShiftLeft' || c === 'ShiftRight') { this.input.sprint = true; }
    }

    _onKeyUp(e) {
      const c = e.code;
      if (c === 'KeyW' || c === 'ArrowUp') this.input.fwd = false;
      else if (c === 'KeyS' || c === 'ArrowDown') this.input.back = false;
      else if (c === 'KeyA' || c === 'ArrowLeft') this.input.left = false;
      else if (c === 'KeyD' || c === 'ArrowRight') this.input.right = false;
      else if (c === 'ShiftLeft' || c === 'ShiftRight') this.input.sprint = false;
    }

    _triggerEnraged() {
      if (this.enraged) return;
      this.enraged = true;
      this.player.shake = 1.0;

      this.scene.background.setHex(0x1b0206);
      this.scene.fog.color.setHex(0x1b0206);
      this.scene.fog.density = 0.145;

      this.warden.eyes.forEach((eye) => eye.scale.set(0.27, 0.27, 1));

      if (this.dom.timePill) this.dom.timePill.classList.add('enraged');
      this.dom.objective.classList.add('enraged');
      this.dom.objective.textContent = '🔥 HE IS ENRAGED!! HE IS FASTER — RUN!!';

      if (GK.Audio) {
        GK.Audio.playRageRoar();
        GK.Audio.startEnragedChaseMusic();
      }
    }

    _loop(now) {
      if (!this.active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      if (this.outcome === 'running') {
        this.elapsedTime += dt;
        const mins = Math.floor(this.elapsedTime / 60);
        const secs = Math.floor(this.elapsedTime % 60);
        const tStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        if (tStr !== this._uiCache.time && this.dom.timeTxt) {
          this._uiCache.time = tStr;
          this.dom.timeTxt.textContent = tStr;
        }
        if (!this.enraged && this.elapsedTime >= this.rageTime) {
          this._triggerEnraged();
        }

        this._updatePlayer(dt);
        this._updateKeysAndExit(dt, now);
        this._updateWarden(dt, now);
      } else if (this.outcome === 'jumpscare') {
        if (this.warden.axePivot) this.warden.axePivot.rotation.z += 5.5 * dt;
        if (this.warden.headPivot) this.warden.headPivot.rotation.z = (Math.random() - 0.5) * 0.55;
        this.camera.lookAt(
          this.warden.x + (Math.random() - 0.5) * 0.3,
          2.45 + (Math.random() - 0.5) * 0.25,
          this.warden.z + (Math.random() - 0.5) * 0.3
        );
      }

      if (this.torchLight) {
        this.torchLight.intensity = 3.2 + Math.sin(now * 0.017) * 0.28 + Math.cos(now * 0.031) * 0.18;
      }
      for (let i = 0; i < this.wallTorches.length; i++) {
        const fs = 0.52 + Math.sin(now * 0.018 + i * 1.7) * 0.08;
        this.wallTorches[i].flame.scale.set(fs, fs, 1);
      }

      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }

      this.rafId = requestAnimationFrame(this._loop);
    }

    _updatePlayer(dt) {
      const turnSpeed = 2.25;
      if (this.input.left) this.player.yaw += turnSpeed * dt;
      if (this.input.right) this.player.yaw -= turnSpeed * dt;

      let moveDir = 0;
      if (this.input.fwd) moveDir += 1;
      if (this.input.back) moveDir -= 1;

      const sprinting = this.input.sprint && moveDir !== 0 && this.player.stamina > 2;
      if (sprinting) {
        this.player.stamina = Math.max(0, this.player.stamina - 30 * dt);
      } else {
        this.player.stamina = Math.min(100, this.player.stamina + 22 * dt);
      }
      const stamPct = Math.round(this.player.stamina);
      if (stamPct !== this._uiCache.stamina) {
        this._uiCache.stamina = stamPct;
        this.dom.staminaFill.style.width = `${stamPct}%`;
      }

      const speed = sprinting ? 8.3 : 5.4;
      if (moveDir !== 0) {
        const fx = -Math.sin(this.player.yaw) * moveDir * speed * dt;
        const fz = -Math.cos(this.player.yaw) * moveDir * speed * dt;
        const rad = 0.65;

        if (!this._isWallAt(this.player.x + fx, this.player.z, rad)) {
          this.player.x += fx;
        }
        if (!this._isWallAt(this.player.x, this.player.z + fz, rad)) {
          this.player.z += fz;
        }

        this.player.bobPhase += dt * (sprinting ? 13 : 8.5);
        this.stepTimer -= dt;
        if (this.stepTimer <= 0) {
          if (GK.Audio) GK.Audio.playStep();
          this.stepTimer = sprinting ? 0.3 : 0.44;
        }
      }

      const bobY = moveDir !== 0 ? Math.sin(this.player.bobPhase) * 0.08 : 0;
      this.player.shake = Math.max(0, this.player.shake - dt * 2.4);
      const sx = this.player.shake > 0.01 ? (Math.random() - 0.5) * this.player.shake * 0.18 : 0;
      const sy = this.player.shake > 0.01 ? (Math.random() - 0.5) * this.player.shake * 0.14 : 0;
      this.camera.position.set(this.player.x + sx, 1.72 + bobY + sy, this.player.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.player.yaw;
      this.camera.rotation.x = 0;

      if (this.torchLight) {
        this.torchLight.position.set(this.player.x, 2.0 + bobY, this.player.z);
      }
    }

    _updateKeysAndExit(dt, now) {
      for (let i = 0; i < this.keys.length; i++) {
        const k = this.keys[i];
        if (k.collected) continue;
        k.group.rotation.y += 2.2 * dt;
        k.group.position.y = 1.35 + Math.sin(now * 0.004 + i) * 0.16;

        const dist = Math.hypot(this.player.x - k.x, this.player.z - k.z);
        if (dist < 1.6) {
          k.collected = true;
          k.group.visible = false;
          this.keysCollected += 1;
          this.dom.keysTxt.textContent = `${this.keysCollected} / 3`;
          if (GK.Audio) GK.Audio.playKeyPickup();

          const rune = this.exit.runes[this.keysCollected - 1];
          if (rune) {
            rune.material.color.setHex(0xfef08a);
            rune.material.emissive.setHex(0x4ade80);
            rune.material.emissiveIntensity = 1.4;
          }

          if (this.keysCollected >= 3) {
            this.exit.portalMesh.material.map = this.exit.portalTexOpen;
            this.exit.portalMesh.material.needsUpdate = true;
            this.exit.light.color.setHex(0x4ade80);
            this.exit.light.intensity = 7.2;
            this.exit.beacons.forEach((b) => { b.sprite.visible = true; });
            if (!this.enraged) {
              this.dom.objective.textContent = 'ALL 3 KEYS FOUND! RUN TO THE GLOWING GREEN GOTHIC EXIT!';
              this.dom.objective.style.borderColor = '#4ade80';
              this.dom.objective.style.color = '#bbf7d0';
            }
          }
        }
      }

      if (this.exit.portalMesh) {
        this.exit.portalMesh.rotation.z += dt * (this.keysCollected >= 3 ? 2.4 : 0.45);
      }
      if (this.exit.portcullis && this.keysCollected >= 3 && this.exit.portcullis.position.y < 2.5) {
        this.exit.portcullis.position.y = Math.min(2.5, this.exit.portcullis.position.y + dt * 2.2);
      }
      for (let i = 0; i < this.exit.runes.length; i++) {
        this.exit.runes[i].rotation.y += dt * (1.8 + i * 0.4);
      }
      if (this.keysCollected >= 3) {
        for (let i = 0; i < this.exit.beacons.length; i++) {
          const b = this.exit.beacons[i];
          const a = b.angle + now * 0.0022;
          b.sprite.position.set(Math.cos(a) * 1.15, b.y + Math.sin(now * 0.005 + i) * 0.25, 0.35);
        }
        const exitPos = this._cellToWorld(EXIT_CELL.gx, EXIT_CELL.gz);
        const exitDist = Math.hypot(this.player.x - exitPos.x, this.player.z - exitPos.z);
        if (exitDist < 2.25) {
          this._triggerEscape();
        }
      }
    }

    _updateWarden(dt, now) {
      // Throttled Zero-GC BFS (recomputes max 4 times/sec instead of 60 times/sec!)
      this.warden.bfsTimer -= dt;
      const pCell = this._worldToCell(this.player.x, this.player.z);
      const wCell = this._worldToCell(this.warden.x, this.warden.z);
      if (this.warden.bfsTimer <= 0) {
        this.warden.bfsTimer = 0.24;
        this.warden.cachedNextCell = bfsNextCellFast(wCell.gx, wCell.gz, pCell.gx, pCell.gz);
      }
      const nextCell = this.warden.cachedNextCell;

      const target = (nextCell.gx === pCell.gx && nextCell.gz === pCell.gz)
        ? { x: this.player.x, z: this.player.z }
        : this._cellToWorld(nextCell.gx, nextCell.gz);

      const dx = target.x - this.warden.x;
      const dz = target.z - this.warden.z;
      const len = Math.hypot(dx, dz);

      const chaseSpeed = this.enraged
        ? (5.8 + this.keysCollected * 0.2)
        : (3.65 + this.keysCollected * 0.24);

      if (len > 0.05) {
        this.warden.x += (dx / len) * chaseSpeed * dt;
        this.warden.z += (dz / len) * chaseSpeed * dt;
      }

      const distToPlayer = Math.hypot(this.player.x - this.warden.x, this.player.z - this.warden.z);
      const proximity = Math.max(0, Math.min(1, 1 - (distToPlayer - 2) / 18));

      const strideSpeed = (this.enraged ? 9.5 : 5.4) + proximity * 4.2;
      this.warden.stridePhase += dt * strideSpeed;
      const s = Math.sin(this.warden.stridePhase);
      const stompBounce = Math.abs(s) * (this.enraged ? 0.21 : 0.14);

      const sign = s >= 0 ? 1 : -1;
      if (sign !== this.warden.lastStompSign) {
        this.warden.lastStompSign = sign;
        if (distToPlayer < 16) {
          if (GK.Audio) GK.Audio.playHeavyStomp(Math.min(1, proximity + (this.enraged ? 0.25 : 0)));
          if (distToPlayer < 11) {
            this.player.shake = Math.min(1, this.player.shake + proximity * (this.enraged ? 0.85 : 0.55));
          }
        }
      }

      this.warden.mesh.position.set(this.warden.x, stompBounce, this.warden.z);
      this.warden.mesh.lookAt(this.player.x, stompBounce, this.player.z);

      if (this.warden.legsPivot) this.warden.legsPivot.rotation.z = s * (this.enraged ? 0.13 : 0.085);
      if (this.warden.torsoPivot) {
        this.warden.torsoPivot.rotation.z = -s * (this.enraged ? 0.11 : 0.068);
        this.warden.torsoPivot.scale.y = 1 + Math.sin(now * (this.enraged ? 0.012 : 0.005)) * 0.032;
      }
      if (this.warden.axePivot) {
        const threatLift = (this.enraged || distToPlayer < 7.5)
          ? -(this.enraged ? 0.52 : ((7.5 - distToPlayer) / 6.0) * 0.72)
          : 0;
        this.warden.axePivot.rotation.z = threatLift + s * (this.enraged ? 0.42 : 0.24);
      }
      if (this.warden.headPivot) {
        this.warden.twitchTimer -= dt;
        if (this.warden.twitchTimer <= 0) {
          const intense = this.enraged || proximity > 0.35;
          this.warden.twitchAngle = (Math.random() < (intense ? 0.82 : 0.45))
            ? (Math.random() - 0.5) * (this.enraged ? 0.72 : (intense ? 0.52 : 0.32))
            : 0;
          this.warden.twitchTimer = this.enraged
            ? (0.05 + Math.random() * 0.12)
            : (intense ? (0.09 + Math.random() * 0.24) : (0.35 + Math.random() * 0.75));
        }
        this.warden.headPivot.rotation.z += (this.warden.twitchAngle - this.warden.headPivot.rotation.z) * Math.min(1, dt * 22);
      }
      if (this.warden.light) {
        this.warden.light.intensity = this.enraged
          ? (8.5 + Math.sin(now * 0.035) * 3.5)
          : (4.8 + Math.sin(now * 0.011) * 1.4 + proximity * 2.2);
      }
      const spdMult = this.enraged ? 2.6 : 1.0;
      for (let i = 0; i < this.warden.embers.length; i++) {
        const e = this.warden.embers[i];
        const a = e.angle + now * 0.0012 * e.speed * spdMult;
        e.sprite.position.set(
          Math.cos(a) * e.radius,
          e.baseY + Math.sin(now * 0.003 * spdMult + i) * 0.35,
          Math.sin(a) * e.radius * 0.45
        );
      }

      const vigStr = (this.enraged ? Math.max(0.32, proximity * 0.96) : (proximity * 0.92)).toFixed(2);
      if (vigStr !== this._uiCache.vig) {
        this._uiCache.vig = vigStr;
        this.dom.vignette.style.opacity = vigStr;
      }

      let dangerLabel;
      if (distToPlayer < 6.0) dangerLabel = this.enraged ? 'ENRAGED • RIGHT BEHIND!!' : 'RIGHT BEHIND YOU!!';
      else if (distToPlayer < 12) dangerLabel = this.enraged ? 'ENRAGED • CLOSE!' : 'VERY CLOSE!';
      else if (distToPlayer < 20) dangerLabel = this.enraged ? 'ENRAGED • HUNTING!' : 'NEARBY';
      else dangerLabel = this.enraged ? 'ENRAGED!!' : 'FAR';
      if (dangerLabel !== this._uiCache.danger) {
        this._uiCache.danger = dangerLabel;
        this.dom.dangerTxt.textContent = dangerLabel;
      }

      if (proximity > 0.12) {
        this.heartbeatTimer -= dt;
        if (this.heartbeatTimer <= 0) {
          if (GK.Audio) GK.Audio.playHeartbeat(proximity);
          this.heartbeatTimer = Math.max(0.26, 1.1 - proximity * 0.82);
        }
      }

      if (distToPlayer < 1.65) {
        this._triggerCaught();
      }
    }

    _triggerCaught() {
      if (this.outcome !== 'running') return;
      if (this.jumpscareTimer) { clearTimeout(this.jumpscareTimer); this.jumpscareTimer = null; }
      this.outcome = 'jumpscare';
      this.dom.vignette.style.opacity = '1';

      if (GK.Audio) {
        GK.Audio.stopHorrorDrone();
        GK.Audio.playJumpscare();
      }

      // Reset & force-restart BOTH the lunge animation and the background strobe on EVERY catch!
      if (this.dom.jumpscareStage) {
        this.dom.jumpscareStage.classList.remove('hidden');
      }
      if (this.dom.jumpscareRgbWrap) {
        this.dom.jumpscareRgbWrap.classList.remove('lunging');
        void this.dom.jumpscareRgbWrap.offsetWidth;
        this.dom.jumpscareRgbWrap.classList.add('lunging');
      }
      if (this.dom.strobeFlash) {
        this.dom.strobeFlash.classList.remove('active');
        void this.dom.strobeFlash.offsetWidth;
        this.dom.strobeFlash.classList.add('active');
      }

      this.jumpscareTimer = setTimeout(() => {
        if (!this.active) return;
        this.outcome = 'caught';
        if (this.dom.jumpscareStage) this.dom.jumpscareStage.classList.add('hidden');
        if (this.dom.jumpscareRgbWrap) this.dom.jumpscareRgbWrap.classList.remove('lunging');
        this.dom.caughtOverlay.classList.remove('hidden');
      }, 1100);
    }

    _triggerEscape() {
      this.outcome = 'escaped';
      this.dom.vignette.style.opacity = '0';
      if (GK.Audio) {
        GK.Audio.stopHorrorDrone();
        GK.Audio.playVictory();
      }
      this.dom.escapedOverlay.classList.remove('hidden');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    GK.Dungeon3D = new HorrorDungeon3D();
  });
})(window.Gatekeeper);
