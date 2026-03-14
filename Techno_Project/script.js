const BASE_SYSTEM_WATT = 55;
const IS_FILE_PROTOCOL = window.location.protocol === "file:";
// Keep procedural fallback visible while assets are being prepared.
const MODEL_ONLY_MODE = false;
const ASSET_LOADING_ENABLED = !IS_FILE_PROTOCOL;

const store = {
  case: [
    { id: "case1", name: "NZXT H6 Flow RGB", style: "dual-glass", price: 7900, watt: 10, perf: 30, modelUrl: "assets/models/nzxt_h6.glb" },
    { id: "case2", name: "Lian Li O11 Vision", style: "panoramic", price: 9800, watt: 12, perf: 36, modelUrl: "assets/models/lianli_o11.glb" },
    { id: "case3", name: "Corsair 4000D Airflow", style: "mesh-modern", price: 6400, watt: 8, perf: 24, modelUrl: "assets/models/corsair_4000d.glb" }
  ],
  cpu: [
    { id: "cpu1", name: "Intel Core i5-14600K", brand: "intel", price: 18500, watt: 125, perf: 95, modelUrl: "assets/models/cpu_intel_i5.glb" },
    { id: "cpu2", name: "Intel Core i7-14700K", brand: "intel", price: 25900, watt: 125, perf: 112, modelUrl: "assets/models/cpu_intel_i7.glb" },
    { id: "cpu3", name: "AMD Ryzen 5 7600X", brand: "amd", price: 14900, watt: 105, perf: 90, modelUrl: "assets/models/cpu_amd_r5.glb" },
    { id: "cpu4", name: "AMD Ryzen 7 7800X3D", brand: "amd", price: 23900, watt: 120, perf: 118, modelUrl: "assets/models/cpu_amd_r7.glb" }
  ],
  gpu: [
    { id: "gpu1", name: "NVIDIA RTX 4060 Ti", brand: "nvidia", tier: "mid", price: 25500, watt: 160, perf: 108, modelUrl: "assets/models/gpu_rtx_4060ti.glb" },
    { id: "gpu2", name: "NVIDIA RTX 4070 Super", brand: "nvidia", tier: "high", price: 39500, watt: 220, perf: 128, modelUrl: "assets/models/gpu_rtx_4070s.glb" },
    { id: "gpu3", name: "AMD RX 7700 XT", brand: "amd", tier: "mid", price: 28900, watt: 245, perf: 116, modelUrl: "assets/models/gpu_rx_7700xt.glb" },
    { id: "gpu4", name: "AMD RX 7800 XT", brand: "amd", tier: "high", price: 34900, watt: 263, perf: 124, modelUrl: "assets/models/gpu_rx_7800xt.glb" }
  ],
  ram: [
    { id: "ram1", name: "16GB DDR5 5600 (2x8)", size: 16, price: 5300, watt: 10, perf: 42, modelUrl: "assets/models/ram_ddr5.glb" },
    { id: "ram2", name: "32GB DDR5 6000 (2x16)", size: 32, price: 9200, watt: 12, perf: 62, modelUrl: "assets/models/ram_ddr5.glb" },
    { id: "ram3", name: "64GB DDR5 6000 (2x32)", size: 64, price: 17800, watt: 16, perf: 78, modelUrl: "assets/models/ram_ddr5.glb" }
  ],
  storage: [
    { id: "st1", name: "1TB NVMe Gen4", size: 1, price: 4900, watt: 6, perf: 44, modelUrl: "assets/models/nvme_ssd.glb" },
    { id: "st2", name: "2TB NVMe Gen4", size: 2, price: 8600, watt: 7, perf: 58, modelUrl: "assets/models/nvme_ssd.glb" },
    { id: "st3", name: "4TB NVMe Gen4", size: 4, price: 16900, watt: 9, perf: 72, modelUrl: "assets/models/nvme_ssd.glb" }
  ]
};

const dom = {
  case: document.getElementById("caseSelect"),
  cpu: document.getElementById("cpuSelect"),
  gpu: document.getElementById("gpuSelect"),
  ram: document.getElementById("ramSelect"),
  storage: document.getElementById("storageSelect"),
  showcase: document.getElementById("showcaseSelect"),
  brandSelect: document.getElementById("brandSelect"),
  budgetInput: document.getElementById("budgetInput"),
  randomizeBtn: document.getElementById("randomizeBtn"),
  autoBuildBtn: document.getElementById("autoBuildBtn"),
  partsList: document.getElementById("partsList"),
  totalPrice: document.getElementById("totalPrice"),
  totalPower: document.getElementById("totalPower"),
  psuRec: document.getElementById("psuRec"),
  buildName: document.getElementById("buildName")
};

const selection = { case: null, cpu: null, gpu: null, ram: null, storage: null };
const partKeys = ["cpu", "gpu", "ram", "storage"];
let showcaseMode = "cinematic-black";
const RIG_MODELS = {
  motherboard: "assets/models/motherboard_atx.glb",
  cpuCoolerAmd: "assets/models/cooler_amd_aio.glb",
  cpuCoolerIntel: "assets/models/cooler_intel_aio.glb",
  psu: "assets/models/psu_750w.glb",
  storage: "assets/models/nvme_ssd.glb",
  fan: "assets/models/rgb_fan_120.glb",
  monitor: "assets/models/monitor_27inch.glb"
};

const CASE_THEME = {
  case1: { frame: 0x2f3a4e, panel: 0x394663, tint: 0x8ec5ff, frontOpacity: 0.28 }, // NZXT style dark steel
  case2: { frame: 0xcfd5e4, panel: 0xc0c9dd, tint: 0xeaf2ff, frontOpacity: 0.2 },   // Lian Li style white/silver
  case3: { frame: 0x2f333c, panel: 0x2a2e37, tint: 0x8fa2c9, frontOpacity: 0.5 }     // Corsair mesh dark
};

const CPU_THEME = {
  cpu1: { color: 0x3f7cff },
  cpu2: { color: 0x2f6fff },
  cpu3: { color: 0xff7c3c },
  cpu4: { color: 0xff5e1f }
};

const GPU_THEME = {
  gpu1: { body: 0x232a35, backplate: 0x171c25, accent: 0x76b900, screen: 0x5bd0ff, screenGlow: 0x224db5 },
  gpu2: { body: 0x1f262f, backplate: 0x111720, accent: 0x76b900, screen: 0x47c5ff, screenGlow: 0x1f4bc4 },
  gpu3: { body: 0x2a1f24, backplate: 0x211319, accent: 0xed1c24, screen: 0xff9b56, screenGlow: 0x7d2d14 },
  gpu4: { body: 0x281d22, backplate: 0x1d1016, accent: 0xed1c24, screen: 0xff8744, screenGlow: 0x83290f }
};

const SHOWCASE_THEME = {
  "cinematic-black": {
    bg: 0x050914,
    fog: 0x050914,
    floor: 0x070d1b,
    gridOpacity: 0.42,
    ambient: 0.42,
    key: 1.25,
    rim: 0.65,
    fill: 0.5,
    panelBoost: 0x000000
  },
  "frost-white": {
    bg: 0x10141f,
    fog: 0x10141f,
    floor: 0x1a2234,
    gridOpacity: 0.34,
    ambient: 0.6,
    key: 1.35,
    rim: 0.5,
    fill: 0.65,
    panelBoost: 0x1e2433
  },
  "rgb-neon": {
    bg: 0x040712,
    fog: 0x040712,
    floor: 0x060c1e,
    gridOpacity: 0.52,
    ambient: 0.4,
    key: 1.2,
    rim: 0.85,
    fill: 0.55,
    panelBoost: 0x080716
  }
};

const money = (value) => `PHP ${value.toLocaleString("en-PH")}`;
const byId = (type, id) => store[type].find((item) => item.id === id);

function fillSelect(type) {
  const select = dom[type];
  select.innerHTML = "";
  if (type === "case") {
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select case first";
    select.appendChild(placeholder);
    select.value = "";
    selection.case = null;
  }
  store[type].forEach((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = `${item.name} - ${money(item.price)}`;
    select.appendChild(option);
  });
  if (type !== "case") selection[type] = store[type][0];
}

function totals() {
  const items = Object.values(selection).filter(Boolean);
  const itemPower = items.reduce((sum, item) => sum + item.watt, 0);
  const totalPower = itemPower + BASE_SYSTEM_WATT;
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
  const recommendedPsu = Math.ceil((totalPower + 180) / 50) * 50;
  return { items, totalPrice, totalPower, recommendedPsu };
}

function setPartsLocked(locked) {
  partKeys.forEach((key) => {
    dom[key].disabled = locked;
  });
}

function renderSummary() {
  const { items, totalPrice, totalPower, recommendedPsu } = totals();
  dom.partsList.innerHTML = "";
  if (items.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.innerHTML = "<span>Select case first to start build.</span><strong>...</strong>";
    dom.partsList.appendChild(emptyLi);
  }
  items.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${item.name}</span><strong>${money(item.price)}</strong>`;
    dom.partsList.appendChild(li);
  });
  if (items.length > 0) {
    const hiddenLi = document.createElement("li");
    hiddenLi.innerHTML = `<span>Board + Fans + Pump (auto)</span><strong>${BASE_SYSTEM_WATT}W</strong>`;
    dom.partsList.appendChild(hiddenLi);
  }

  dom.totalPrice.textContent = money(totalPrice);
  dom.totalPower.textContent = items.length ? `${totalPower}W` : "0W";
  dom.psuRec.textContent = items.length ? `${recommendedPsu}W+` : "650W+";
}

let scene;
let camera;
let renderer;
let controls;
let gltfLoader = null;
let rgbeLoader = null;
let pmremGenerator = null;
let loadedCaseUrl = "";
let loadedCpuUrl = "";
let loadedGpuUrl = "";
let loadedRamUrl = "";
let loadedCoolerUrl = "";
let loadedRamCount = 0;
let autoRotateTimer = null;
let hasWebGL = false;
const model = {};
const missingModelPaths = new Set();

let fallbackCase = null;
let fallbackGpu = null;
let fallbackGlow = null;
let gpuLabelCanvas = null;
let gpuLabelCtx = null;
let gpuLabelTexture = null;

function setupFallback(message) {
  const box = document.getElementById("pc3d");
  box.innerHTML = `
    <div class="fallback-wrap">
      <div class="fallback-cube" id="fallbackCase">
        <div class="fallback-side front"></div>
        <div class="fallback-side back"></div>
        <div class="fallback-side left"></div>
        <div class="fallback-side right"></div>
        <div class="fallback-side top"></div>
        <div class="fallback-side bottom"></div>
      </div>
      <div class="fallback-gpu" id="fallbackGpu"></div>
      <div class="fallback-glow" id="fallbackGlow"></div>
      <p class="fallback-text">${message}</p>
    </div>
  `;
  fallbackCase = document.getElementById("fallbackCase");
  fallbackGpu = document.getElementById("fallbackGpu");
  fallbackGlow = document.getElementById("fallbackGlow");
}

function createMesh(geo, mat, cast = true) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = cast;
  return mesh;
}

function applyPBRTuning(root, options = {}) {
  const {
    envMapIntensity = 1.35,
    metalnessBoost = 0.04,
    roughnessClampMin = 0.04,
    roughnessClampMax = 0.92
  } = options;

  root.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
    materials.forEach((mat) => {
      if (mat.envMapIntensity !== undefined) mat.envMapIntensity = envMapIntensity;
      if (mat.metalness !== undefined) mat.metalness = Math.min(1, Math.max(0, mat.metalness + metalnessBoost));
      if (mat.roughness !== undefined) mat.roughness = Math.max(roughnessClampMin, Math.min(roughnessClampMax, mat.roughness));
      if (mat.isMeshPhysicalMaterial) {
        mat.ior = mat.ior || 1.5;
        mat.clearcoat = Math.max(0.2, mat.clearcoat || 0.35);
        mat.clearcoatRoughness = Math.min(0.18, mat.clearcoatRoughness || 0.1);
      }
      mat.needsUpdate = true;
    });
  });
}

function createTube(points, radius, color) {
  const curve = new THREE.CatmullRomCurve3(points);
  return createMesh(
    new THREE.TubeGeometry(curve, 24, radius, 16, false),
    new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.32 })
  );
}

function createRgbFan(size = 0.34, ringColor = 0x8fb4ff) {
  const fan = new THREE.Group();
  const frame = createMesh(
    new THREE.CylinderGeometry(size, size, 0.11, 26),
    new THREE.MeshStandardMaterial({ color: 0x0f1628, metalness: 0.55, roughness: 0.42 })
  );
  fan.add(frame);

  const ring = createMesh(
    new THREE.TorusGeometry(size * 0.82, size * 0.12, 14, 40),
    new THREE.MeshStandardMaterial({ color: ringColor, emissive: ringColor, emissiveIntensity: 0.55, metalness: 0.22, roughness: 0.25 }),
    false
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.z = 0.03;
  fan.add(ring);

  const hub = createMesh(
    new THREE.CylinderGeometry(size * 0.2, size * 0.2, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xe9f2ff, metalness: 0.35, roughness: 0.22 })
  );
  hub.rotation.x = Math.PI / 2;
  fan.add(hub);

  const blades = new THREE.Group();
  for (let i = 0; i < 7; i += 1) {
    const blade = createMesh(
      new THREE.BoxGeometry(size * 0.58, 0.03, size * 0.11),
      new THREE.MeshStandardMaterial({ color: 0xd8e8ff, transparent: true, opacity: 0.88, roughness: 0.22, metalness: 0.12 }),
      false
    );
    blade.position.x = size * 0.26;
    blade.rotation.y = i * (Math.PI * 2 / 7);
    blades.add(blade);
  }
  fan.add(blades);
  fan.userData = { blades, ring };
  return fan;
}

function drawGpuLabel(text, accentHex) {
  if (!gpuLabelCtx || !gpuLabelTexture) return;
  const accent = `#${accentHex.toString(16).padStart(6, "0")}`;
  gpuLabelCtx.clearRect(0, 0, gpuLabelCanvas.width, gpuLabelCanvas.height);
  gpuLabelCtx.fillStyle = "rgba(8,12,18,0.95)";
  gpuLabelCtx.fillRect(0, 0, gpuLabelCanvas.width, gpuLabelCanvas.height);
  gpuLabelCtx.fillStyle = accent;
  gpuLabelCtx.fillRect(0, 0, gpuLabelCanvas.width, 12);
  gpuLabelCtx.fillStyle = "#dce8ff";
  gpuLabelCtx.font = "bold 46px Inter, Arial";
  gpuLabelCtx.textAlign = "center";
  gpuLabelCtx.textBaseline = "middle";
  gpuLabelCtx.fillText(text, gpuLabelCanvas.width / 2, gpuLabelCanvas.height / 2 + 8);
  gpuLabelTexture.needsUpdate = true;
}

function noteMissingModel(path) {
  missingModelPaths.add(path);
  if (dom.buildName && missingModelPaths.size > 0) {
    dom.buildName.textContent = `Current Build: Missing model assets (${missingModelPaths.size})`;
  }
}

function createSceneBase() {
  const preset = SHOWCASE_THEME[showcaseMode] || SHOWCASE_THEME["cinematic-black"];
  scene.background = new THREE.Color(preset.bg);
  scene.fog = new THREE.Fog(preset.fog, 11, 30);

  const ambient = new THREE.AmbientLight(0xffffff, preset.ambient);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0x99b8ff, 0x050811, 0.7);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffffff, preset.key);
  key.position.set(4, 6, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x4bd7ff, preset.rim);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const frontFill = new THREE.DirectionalLight(0x9cc2ff, preset.fill);
  frontFill.position.set(-1.5, 2.5, 5);
  scene.add(frontFill);

  const floor = createMesh(
    new THREE.PlaneGeometry(45, 45),
    new THREE.MeshPhysicalMaterial({
      color: preset.floor,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      reflectivity: 0.88
    }),
    false
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.85;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(35, 35, 0x2d3859, 0x141c2f);
  grid.position.y = -1.84;
  grid.material.opacity = preset.gridOpacity;
  grid.material.transparent = true;
  scene.add(grid);

  model.ambient = ambient;
  model.keyLight = key;
  model.rimLight = rim;
  model.frontFill = frontFill;
  model.floor = floor;
  model.grid = grid;
}

function setupEnvironmentLighting() {
  if (!pmremGenerator) return;
  const fallbackEnv = () => {
    if (typeof THREE.RoomEnvironment !== "function") return;
    const envTexture = pmremGenerator.fromScene(new THREE.RoomEnvironment(), 0.05).texture;
    scene.environment = envTexture;
    applyPBRTuning(scene, { envMapIntensity: 1.1, metalnessBoost: 0.02 });
  };

  if (!rgbeLoader) {
    fallbackEnv();
    return;
  }

  // file:// cannot XHR local HDR assets due to browser CORS restrictions.
  if (!ASSET_LOADING_ENABLED) {
    fallbackEnv();
    return;
  }

  const applyHdri = (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    const envMap = pmremGenerator.fromEquirectangular(texture).texture;
    scene.environment = envMap;
    texture.dispose();
    applyPBRTuning(scene, { envMapIntensity: 1.45, metalnessBoost: 0.05 });
  };

  const localHdr = "assets/hdr/studio_small_09.hdr";
  const remoteHdr = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr";

  // Tries local HDR first, then remote HDR, then RoomEnvironment fallback.
  rgbeLoader.load(
    localHdr,
    (texture) => applyHdri(texture),
    undefined,
    () => {
      rgbeLoader.load(
        remoteHdr,
        (texture) => applyHdri(texture),
        undefined,
        () => fallbackEnv()
      );
    }
  );
}

function buildPcAndMonitor() {
  const root = new THREE.Group();

  const caseGroup = new THREE.Group();
  root.add(caseGroup);
  const importedCaseGroup = new THREE.Group();
  importedCaseGroup.visible = false;
  caseGroup.add(importedCaseGroup);

  const caseFrame = new THREE.Group();
  caseGroup.add(caseFrame);

  const panelMat = new THREE.MeshStandardMaterial({ color: 0x2e3f7f, metalness: 0.68, roughness: 0.24 });
  const caseBody = createMesh(new THREE.BoxGeometry(3.9, 3.8, 0.09), panelMat); // back panel
  caseBody.position.z = -1.12;
  caseFrame.add(caseBody);

  const topPanel = createMesh(new THREE.BoxGeometry(3.9, 0.09, 2.3), panelMat);
  topPanel.position.y = 1.85;
  caseFrame.add(topPanel);
  const bottomPanel = createMesh(new THREE.BoxGeometry(3.9, 0.09, 2.3), panelMat);
  bottomPanel.position.y = -1.85;
  caseFrame.add(bottomPanel);
  const rightPanel = createMesh(new THREE.BoxGeometry(0.09, 3.8, 2.3), panelMat);
  rightPanel.position.x = 1.95;
  caseFrame.add(rightPanel);

  const frontTop = createMesh(new THREE.BoxGeometry(3.9, 0.08, 0.08), panelMat);
  frontTop.position.set(0, 1.82, 1.18);
  caseFrame.add(frontTop);
  const frontBottom = createMesh(new THREE.BoxGeometry(3.9, 0.08, 0.08), panelMat);
  frontBottom.position.set(0, -1.82, 1.18);
  caseFrame.add(frontBottom);
  const frontLeft = createMesh(new THREE.BoxGeometry(0.08, 3.62, 0.08), panelMat);
  frontLeft.position.set(-1.95, 0, 1.18);
  caseFrame.add(frontLeft);
  const frontRight = createMesh(new THREE.BoxGeometry(0.08, 3.62, 0.08), panelMat);
  frontRight.position.set(1.95, 0, 1.18);
  caseFrame.add(frontRight);

  const frontPanel = createMesh(
    new THREE.BoxGeometry(3.92, 3.82, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x2a3658, metalness: 0.62, roughness: 0.32, transparent: true, opacity: 0.42 })
  );
  frontPanel.position.z = 1.18;
  caseGroup.add(frontPanel);

  const glass = createMesh(
    new THREE.BoxGeometry(3.72, 3.62, 0.05),
    new THREE.MeshPhysicalMaterial({ color: 0x8db2ff, transparent: true, opacity: 0.16, transmission: 0.94, roughness: 0.04 }),
    false
  );
  glass.position.z = 1.21;
  caseGroup.add(glass);

  const sideGlass = createMesh(
    new THREE.BoxGeometry(0.05, 3.62, 2.24),
    new THREE.MeshPhysicalMaterial({ color: 0xa0bfff, transparent: true, opacity: 0.14, transmission: 0.9, roughness: 0.06 }),
    false
  );
  sideGlass.position.set(-1.93, 0, 0);
  caseGroup.add(sideGlass);

  const motherboard = createMesh(
    new THREE.BoxGeometry(2.7, 2.2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0b1633, roughness: 0.72, metalness: 0.22 })
  );
  motherboard.position.set(-0.28, 0.24, 0.74);
  caseGroup.add(motherboard);

  const cpuBlock = createMesh(
    new THREE.BoxGeometry(0.76, 0.34, 0.76),
    new THREE.MeshStandardMaterial({ color: 0x6d8dff, roughness: 0.25, metalness: 0.6 })
  );
  cpuBlock.position.set(-0.6, 0.56, 0.8);
  caseGroup.add(cpuBlock);
  const importedCpuGroup = new THREE.Group();
  importedCpuGroup.position.copy(cpuBlock.position);
  importedCpuGroup.visible = false;
  caseGroup.add(importedCpuGroup);

  const radiator = createMesh(
    new THREE.BoxGeometry(2.65, 0.32, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x121a2c, roughness: 0.58, metalness: 0.38 })
  );
  radiator.position.set(-0.52, 1.53, 0.66);
  caseGroup.add(radiator);

  const aioFanGroup = new THREE.Group();
  for (let i = 0; i < 2; i += 1) {
    const topFan = createRgbFan(0.31, 0x90b3ff);
    topFan.rotation.x = Math.PI / 2;
    topFan.position.set(-1.02 + i * 1.02, 1.53, 0.66);
    aioFanGroup.add(topFan);
  }
  caseGroup.add(aioFanGroup);

  const aioTubeA = createTube(
    [
      new THREE.Vector3(-0.84, 0.7, 0.74),
      new THREE.Vector3(-1.05, 0.96, 0.76),
      new THREE.Vector3(-1.18, 1.22, 0.71),
      new THREE.Vector3(-1.14, 1.5, 0.67)
    ],
    0.045,
    0x1c2438
  );
  caseGroup.add(aioTubeA);

  const aioTubeB = createTube(
    [
      new THREE.Vector3(-0.36, 0.7, 0.74),
      new THREE.Vector3(-0.44, 0.98, 0.73),
      new THREE.Vector3(-0.46, 1.24, 0.71),
      new THREE.Vector3(-0.12, 1.5, 0.67)
    ],
    0.045,
    0x1c2438
  );
  caseGroup.add(aioTubeB);

  const gpuPowerCable = createTube(
    [
      new THREE.Vector3(0.42, 1.42, 0.7),
      new THREE.Vector3(0.28, 1.08, 0.76),
      new THREE.Vector3(0.18, 0.62, 0.79),
      new THREE.Vector3(0.22, -0.15, 0.82)
    ],
    0.038,
    0x11192d
  );
  caseGroup.add(gpuPowerCable);

  const ramGroup = new THREE.Group();
  caseGroup.add(ramGroup);
  const importedRamGroup = new THREE.Group();
  importedRamGroup.visible = false;
  caseGroup.add(importedRamGroup);

  const gpu = createMesh(
    new THREE.BoxGeometry(2.5, 0.48, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.3, metalness: 0.54 })
  );
  gpu.position.set(-0.24, -0.56, 0.8);
  caseGroup.add(gpu);
  const importedGpuGroup = new THREE.Group();
  importedGpuGroup.position.copy(gpu.position);
  importedGpuGroup.visible = false;
  caseGroup.add(importedGpuGroup);

  const gpuBackplate = createMesh(
    new THREE.BoxGeometry(2.52, 0.05, 0.74),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.58 })
  );
  gpuBackplate.position.set(-0.24, -0.3, 0.8);
  caseGroup.add(gpuBackplate);

  gpuLabelCanvas = document.createElement("canvas");
  gpuLabelCanvas.width = 512;
  gpuLabelCanvas.height = 128;
  gpuLabelCtx = gpuLabelCanvas.getContext("2d");
  gpuLabelTexture = new THREE.CanvasTexture(gpuLabelCanvas);
  const gpuLabel = createMesh(
    new THREE.PlaneGeometry(1.68, 0.34),
    new THREE.MeshStandardMaterial({ map: gpuLabelTexture, transparent: true, emissive: 0x111111, emissiveIntensity: 0.22 }),
    false
  );
  gpuLabel.position.set(-0.24, -0.31, 1.17);
  caseGroup.add(gpuLabel);

  const gpuFans = new THREE.Group();
  caseGroup.add(gpuFans);

  const storageGroup = new THREE.Group();
  caseGroup.add(storageGroup);

  const psu = createMesh(
    new THREE.BoxGeometry(1.7, 0.72, 1.95),
    new THREE.MeshStandardMaterial({ color: 0x0d1529, roughness: 0.6, metalness: 0.4 })
  );
  psu.position.set(0.8, -1.1, 0.22);
  caseGroup.add(psu);

  const caseFans = new THREE.Group();
  for (let i = 0; i < 3; i += 1) {
    const fan = createRgbFan(0.34, 0x8fb4ff);
    fan.rotation.x = Math.PI / 2;
    fan.position.set(1.46, -0.95 + i * 0.88, 0.16);
    caseFans.add(fan);
  }
  caseGroup.add(caseFans);

  const rearFan = createRgbFan(0.29, 0xb4c5ff);
  rearFan.rotation.z = Math.PI / 2;
  rearFan.position.set(-1.78, 0.86, 0.1);
  caseGroup.add(rearFan);

  const caseFeet = new THREE.Group();
  for (let i = 0; i < 4; i += 1) {
    const foot = createMesh(
      new THREE.BoxGeometry(0.28, 0.16, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x0b1120, roughness: 0.85, metalness: 0.1 })
    );
    foot.position.set(i < 2 ? -1.3 : 1.3, -1.98, i % 2 === 0 ? -0.85 : 0.85);
    caseFeet.add(foot);
  }
  caseGroup.add(caseFeet);

  const rgb = new THREE.PointLight(0x4bc2ff, 2.1, 7);
  rgb.position.set(-0.3, 0.2, 1.2);
  caseGroup.add(rgb);

  const insideFill = new THREE.PointLight(0xb7cfff, 0.85, 5.5);
  insideFill.position.set(-0.45, 0.4, 0.5);
  caseGroup.add(insideFill);

  const rgbStrip = createMesh(
    new THREE.BoxGeometry(0.1, 3.2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x7aa5ff, emissive: 0x294ea8, emissiveIntensity: 1.2 })
  );
  rgbStrip.position.set(1.58, 0, 0.93);
  caseGroup.add(rgbStrip);

  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-5.25, 0.15, -0.62);
  monitorGroup.rotation.y = 0.2;
  root.add(monitorGroup);
  const importedMonitorGroup = new THREE.Group();
  importedMonitorGroup.position.copy(monitorGroup.position);
  importedMonitorGroup.rotation.copy(monitorGroup.rotation);
  root.add(importedMonitorGroup);

  const monitorPanel = createMesh(
    new THREE.BoxGeometry(3.6, 2.1, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x121622, metalness: 0.42, roughness: 0.42 })
  );
  monitorGroup.add(monitorPanel);

  const bezel = createMesh(
    new THREE.BoxGeometry(3.42, 1.92, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x04060b, roughness: 0.85, metalness: 0.05 })
  );
  bezel.position.z = 0.06;
  monitorGroup.add(bezel);

  const screen = createMesh(
    new THREE.PlaneGeometry(3.28, 1.84),
    new THREE.MeshStandardMaterial({ color: 0x4f87ff, emissive: 0x1f4cd4, emissiveIntensity: 1 }),
    false
  );
  screen.position.z = 0.08;
  monitorGroup.add(screen);

  const wallpaperGlow = createMesh(
    new THREE.PlaneGeometry(2.5, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xff8a3d, emissive: 0xff8a3d, emissiveIntensity: 0.7 }),
    false
  );
  wallpaperGlow.position.z = 0.085;
  monitorGroup.add(wallpaperGlow);

  const standNeck = createMesh(
    new THREE.BoxGeometry(0.18, 0.9, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xa8b1c4, metalness: 0.75, roughness: 0.24 })
  );
  standNeck.position.set(0, -1.35, 0);
  monitorGroup.add(standNeck);

  const standBase = createMesh(
    new THREE.CylinderGeometry(0.46, 0.58, 0.08, 30),
    new THREE.MeshStandardMaterial({ color: 0x8f98ab, metalness: 0.78, roughness: 0.2 })
  );
  standBase.position.set(0, -1.83, 0.12);
  monitorGroup.add(standBase);

  const desk = createMesh(
    new THREE.BoxGeometry(10, 0.15, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x131826, roughness: 0.72, metalness: 0.35 }),
    false
  );
  desk.position.set(-1.2, -1.72, 0.1);
  desk.receiveShadow = true;
  root.add(desk);

  const keyboard = createMesh(
    new THREE.BoxGeometry(1.6, 0.06, 0.54),
    new THREE.MeshStandardMaterial({ color: 0x0a101d, metalness: 0.35, roughness: 0.75 })
  );
  keyboard.position.set(-3.45, -1.6, 0.95);
  root.add(keyboard);

  const mouse = createMesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x0f1728, metalness: 0.4, roughness: 0.55 })
  );
  mouse.position.set(-2.35, -1.59, 0.9);
  root.add(mouse);

  const importedMotherboardGroup = new THREE.Group();
  importedMotherboardGroup.position.copy(motherboard.position);
  caseGroup.add(importedMotherboardGroup);

  const importedCoolerGroup = new THREE.Group();
  importedCoolerGroup.position.copy(cpuBlock.position);
  caseGroup.add(importedCoolerGroup);

  const importedPsuGroup = new THREE.Group();
  importedPsuGroup.position.copy(psu.position);
  caseGroup.add(importedPsuGroup);

  const importedStorageGroup = new THREE.Group();
  caseGroup.add(importedStorageGroup);

  const importedCaseFansGroup = new THREE.Group();
  caseGroup.add(importedCaseFansGroup);

  const importedAioFansGroup = new THREE.Group();
  caseGroup.add(importedAioFansGroup);

  const importedRearFanGroup = new THREE.Group();
  caseGroup.add(importedRearFanGroup);

  scene.add(root);

  model.root = root;
  model.caseGroup = caseGroup;
  model.caseFrame = caseFrame;
  model.casePanels = [caseBody, topPanel, bottomPanel, rightPanel, frontTop, frontBottom, frontLeft, frontRight];
  model.importedCaseGroup = importedCaseGroup;
  model.importedMotherboardGroup = importedMotherboardGroup;
  model.importedCoolerGroup = importedCoolerGroup;
  model.importedPsuGroup = importedPsuGroup;
  model.importedStorageGroup = importedStorageGroup;
  model.importedCaseFansGroup = importedCaseFansGroup;
  model.importedAioFansGroup = importedAioFansGroup;
  model.importedRearFanGroup = importedRearFanGroup;
  model.importedMonitorGroup = importedMonitorGroup;
  model.caseBody = caseBody;
  model.frontPanel = frontPanel;
  model.glass = glass;
  model.sideGlass = sideGlass;
  model.motherboard = motherboard;
  model.cpuBlock = cpuBlock;
  model.importedCpuGroup = importedCpuGroup;
  model.ramGroup = ramGroup;
  model.importedRamGroup = importedRamGroup;
  model.gpu = gpu;
  model.importedGpuGroup = importedGpuGroup;
  model.gpuBackplate = gpuBackplate;
  model.gpuLabel = gpuLabel;
  model.gpuFans = gpuFans;
  model.storageGroup = storageGroup;
  model.psu = psu;
  model.caseFans = caseFans;
  model.aioFanGroup = aioFanGroup;
  model.rearFan = rearFan;
  model.rgb = rgb;
  model.insideFill = insideFill;
  model.rgbStrip = rgbStrip;
  model.monitorPanel = monitorPanel;
  model.monitorBezel = bezel;
  model.monitorScreen = screen;
  model.wallpaperGlow = wallpaperGlow;
  model.monitorStandNeck = standNeck;
  model.monitorStandBase = standBase;
  model.monitorGroup = monitorGroup;
}

function rebuildRam(count) {
  model.ramGroup.clear();
  for (let i = 0; i < count; i += 1) {
    const stick = createMesh(
      new THREE.BoxGeometry(0.14, 0.95, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xdce7ff, roughness: 0.35, metalness: 0.5 })
    );
    stick.position.set(-0.08 + i * 0.22, 0.4, 0.8);
    model.ramGroup.add(stick);
  }
}

function rebuildGpuFans(count) {
  model.gpuFans.clear();
  const start = count === 3 ? -1.02 : -0.72;
  const step = count === 3 ? 0.74 : 0.95;
  for (let i = 0; i < count; i += 1) {
    const fan = createMesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fbff, emissive: 0x152342, emissiveIntensity: 0.3 })
    );
    fan.rotation.x = Math.PI / 2;
    fan.position.set(model.gpu.position.x + start + i * step, -0.57, 1.12);
    model.gpuFans.add(fan);
  }
}

function rebuildStorage(count) {
  model.storageGroup.clear();
  for (let i = 0; i < count; i += 1) {
    const drive = createMesh(
      new THREE.BoxGeometry(1.02, 0.14, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x2f446f, roughness: 0.45, metalness: 0.35 })
    );
    drive.position.set(1.03, -0.12 - i * 0.2, 0.74);
    model.storageGroup.add(drive);
  }
}

function clearImportedCase() {
  if (!model.importedCaseGroup) return;
  model.importedCaseGroup.clear();
  model.importedCaseGroup.visible = false;
}

function clearGroup(group) {
  if (!group) return;
  group.clear();
  group.visible = false;
}

function fitModelToSize(targetGroup, imported, targetSize) {
  const box = new THREE.Box3().setFromObject(imported);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxSize = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetSize / maxSize;
  imported.scale.setScalar(scale);
  box.setFromObject(imported);
  const center = new THREE.Vector3();
  box.getCenter(center);
  imported.position.sub(center);
  targetGroup.add(imported);
}

function loadSinglePartModel(url, targetGroup, targetSize, onFallback) {
  if (!ASSET_LOADING_ENABLED || !hasWebGL || !gltfLoader || !url || !targetGroup) {
    clearGroup(targetGroup);
    onFallback(true);
    if (url && ASSET_LOADING_ENABLED) noteMissingModel(url);
    return;
  }

  onFallback(true);
  gltfLoader.load(
    url,
    (gltf) => {
      clearGroup(targetGroup);
      const imported = gltf.scene;
      imported.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      applyPBRTuning(imported, { envMapIntensity: 1.5, metalnessBoost: 0.03 });
      fitModelToSize(targetGroup, imported, targetSize);
      targetGroup.visible = true;
      onFallback(false);
    },
    undefined,
    () => {
      clearGroup(targetGroup);
      onFallback(true);
      noteMissingModel(url);
    }
  );
}

function loadCaseModel(url) {
  if (!ASSET_LOADING_ENABLED || !hasWebGL || !gltfLoader || !url) {
    clearImportedCase();
    setProceduralCaseVisible(!MODEL_ONLY_MODE);
    if (url && ASSET_LOADING_ENABLED) noteMissingModel(url);
    return;
  }
  setProceduralCaseVisible(!MODEL_ONLY_MODE);
  gltfLoader.load(
    url,
    (gltf) => {
      clearImportedCase();
      const imported = gltf.scene;
      imported.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      applyPBRTuning(imported, { envMapIntensity: 1.55, metalnessBoost: 0.03 });
      fitModelToSize(model.importedCaseGroup, imported, 3.6);
      imported.position.y -= 0.05;
      model.importedCaseGroup.visible = true;
      setProceduralCaseVisible(false);
    },
    undefined,
    () => {
      clearImportedCase();
      setProceduralCaseVisible(!MODEL_ONLY_MODE);
      noteMissingModel(url);
    }
  );
}

function loadCpuModel(url) {
  loadSinglePartModel(url, model.importedCpuGroup, 0.75, (showFallback) => {
    if (model.cpuBlock) model.cpuBlock.visible = showFallback;
  });
}

function loadGpuModel(url) {
  loadSinglePartModel(url, model.importedGpuGroup, 2.6, (showFallback) => {
    if (model.gpu) model.gpu.visible = showFallback;
    if (model.gpuBackplate) model.gpuBackplate.visible = showFallback;
    if (model.gpuLabel) model.gpuLabel.visible = showFallback;
    if (model.gpuFans) model.gpuFans.visible = showFallback;
  });
}

function loadRamModel(url, count) {
  if (!ASSET_LOADING_ENABLED || !hasWebGL || !gltfLoader || !url || !model.importedRamGroup) {
    clearGroup(model.importedRamGroup);
    if (model.ramGroup) model.ramGroup.visible = !MODEL_ONLY_MODE;
    if (url && ASSET_LOADING_ENABLED) noteMissingModel(url);
    return;
  }

  if (model.ramGroup) model.ramGroup.visible = !MODEL_ONLY_MODE;
  gltfLoader.load(
    url,
    (gltf) => {
      clearGroup(model.importedRamGroup);
      const base = gltf.scene;
      base.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      applyPBRTuning(base, { envMapIntensity: 1.5, metalnessBoost: 0.03 });

      for (let i = 0; i < count; i += 1) {
        const ramModel = i === 0 ? base : base.clone(true);
        fitModelToSize(model.importedRamGroup, ramModel, 0.95);
        ramModel.position.set(-0.08 + i * 0.22, 0.4, 0.8);
      }
      model.importedRamGroup.visible = true;
      if (model.ramGroup) model.ramGroup.visible = false;
    },
    undefined,
    () => {
      clearGroup(model.importedRamGroup);
      if (model.ramGroup) model.ramGroup.visible = !MODEL_ONLY_MODE;
      noteMissingModel(url);
    }
  );
}

function loadStorageModel(url, count) {
  if (!ASSET_LOADING_ENABLED || !hasWebGL || !gltfLoader || !url || !model.importedStorageGroup) {
    clearGroup(model.importedStorageGroup);
    if (model.storageGroup) model.storageGroup.visible = !MODEL_ONLY_MODE;
    if (url && ASSET_LOADING_ENABLED) noteMissingModel(url);
    return;
  }

  gltfLoader.load(
    url,
    (gltf) => {
      clearGroup(model.importedStorageGroup);
      const base = gltf.scene;
      applyPBRTuning(base, { envMapIntensity: 1.5, metalnessBoost: 0.03 });
      for (let i = 0; i < count; i += 1) {
        const ssd = i === 0 ? base : base.clone(true);
        fitModelToSize(model.importedStorageGroup, ssd, 0.9);
        ssd.position.set(1.03, -0.12 - i * 0.2, 0.74);
      }
      model.importedStorageGroup.visible = true;
      if (model.storageGroup) model.storageGroup.visible = false;
    },
    undefined,
    () => {
      clearGroup(model.importedStorageGroup);
      if (model.storageGroup) model.storageGroup.visible = !MODEL_ONLY_MODE;
      noteMissingModel(url);
    }
  );
}

function loadFanSet(url, targetGroup, positions, size) {
  if (!ASSET_LOADING_ENABLED || !hasWebGL || !gltfLoader || !url || !targetGroup) {
    clearGroup(targetGroup);
    if (url && ASSET_LOADING_ENABLED) noteMissingModel(url);
    return;
  }

  gltfLoader.load(
    url,
    (gltf) => {
      clearGroup(targetGroup);
      const base = gltf.scene;
      applyPBRTuning(base, { envMapIntensity: 1.45, metalnessBoost: 0.02 });
      positions.forEach((p, i) => {
        const fan = i === 0 ? base : base.clone(true);
        fitModelToSize(targetGroup, fan, size);
        fan.position.copy(p.position);
        fan.rotation.set(p.rotation.x, p.rotation.y, p.rotation.z);
      });
      targetGroup.visible = true;
    },
    undefined,
    () => {
      clearGroup(targetGroup);
      noteMissingModel(url);
    }
  );
}

function loadStaticRigModels(cpuItem) {
  loadSinglePartModel(RIG_MODELS.motherboard, model.importedMotherboardGroup, 2.8, (showFallback) => {
    if (model.motherboard) model.motherboard.visible = showFallback;
  });
  const coolerUrl = cpuItem.brand === "amd" ? RIG_MODELS.cpuCoolerAmd : RIG_MODELS.cpuCoolerIntel;
  loadSinglePartModel(coolerUrl, model.importedCoolerGroup, 0.95, (showFallback) => {
    if (model.cpuBlock) model.cpuBlock.visible = showFallback;
  });
  loadSinglePartModel(RIG_MODELS.psu, model.importedPsuGroup, 1.9, (showFallback) => {
    if (model.psu) model.psu.visible = showFallback;
  });
  loadSinglePartModel(RIG_MODELS.monitor, model.importedMonitorGroup, 3.8, (showFallback) => {
    if (model.monitorPanel) model.monitorPanel.visible = showFallback;
    if (model.monitorBezel) model.monitorBezel.visible = showFallback;
    if (model.monitorScreen) model.monitorScreen.visible = showFallback;
    if (model.wallpaperGlow) model.wallpaperGlow.visible = showFallback;
    if (model.monitorStandNeck) model.monitorStandNeck.visible = showFallback;
    if (model.monitorStandBase) model.monitorStandBase.visible = showFallback;
  });

  const caseFanPositions = [
    { position: new THREE.Vector3(1.46, -0.95, 0.16), rotation: new THREE.Vector3(Math.PI / 2, 0, 0) },
    { position: new THREE.Vector3(1.46, -0.07, 0.16), rotation: new THREE.Vector3(Math.PI / 2, 0, 0) },
    { position: new THREE.Vector3(1.46, 0.81, 0.16), rotation: new THREE.Vector3(Math.PI / 2, 0, 0) }
  ];
  loadFanSet(RIG_MODELS.fan, model.importedCaseFansGroup, caseFanPositions, 0.7);

  const aioFanPositions = [
    { position: new THREE.Vector3(-1.02, 1.53, 0.66), rotation: new THREE.Vector3(Math.PI / 2, 0, 0) },
    { position: new THREE.Vector3(0.0, 1.53, 0.66), rotation: new THREE.Vector3(Math.PI / 2, 0, 0) }
  ];
  loadFanSet(RIG_MODELS.fan, model.importedAioFansGroup, aioFanPositions, 0.66);

  const rearFanPositions = [
    { position: new THREE.Vector3(-1.78, 0.86, 0.1), rotation: new THREE.Vector3(0, 0, Math.PI / 2) }
  ];
  loadFanSet(RIG_MODELS.fan, model.importedRearFanGroup, rearFanPositions, 0.58);
}

function setProceduralCaseVisible(visible) {
  const keys = [
    "caseBody", "caseFrame", "frontPanel", "glass", "sideGlass", "motherboard", "cpuBlock", "ramGroup",
    "gpu", "gpuBackplate", "gpuLabel", "gpuFans", "storageGroup", "psu", "caseFans", "aioFanGroup", "rearFan", "rgb", "insideFill", "rgbStrip"
  ];
  keys.forEach((k) => {
    if (model[k]) model[k].visible = visible;
  });
}

function setup3D() {
  if (typeof THREE === "undefined") {
    setupFallback("3D engine missing. Local script not loaded.");
    return;
  }

  const box = document.getElementById("pc3d");
  try {
    scene = new THREE.Scene();
    gltfLoader = typeof THREE.GLTFLoader === "function" ? new THREE.GLTFLoader() : null;
    rgbeLoader = typeof THREE.RGBELoader === "function" ? new THREE.RGBELoader() : null;
    camera = new THREE.PerspectiveCamera(55, box.clientWidth / box.clientHeight, 0.1, 100);
    camera.position.set(-6.4, 2.8, 7.2);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(box.clientWidth, box.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.physicallyCorrectLights = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    box.innerHTML = "";
    box.appendChild(renderer.domElement);

    createSceneBase();
    pmremGenerator = new THREE.PMREMGenerator(renderer);
    setupEnvironmentLighting();
    buildPcAndMonitor();
    loadStaticRigModels(selection.cpu || store.cpu[0]);
    applyPBRTuning(model.root, { envMapIntensity: 1.38, metalnessBoost: 0.04 });

    if (typeof THREE.OrbitControls === "function") {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.target.set(-0.35, -0.08, 0.52);
      controls.minDistance = 4.2;
      controls.maxDistance = 12.5;
      controls.maxPolarAngle = 1.42;
      controls.enablePan = true;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.38;
      const resumeIdleOrbit = () => {
        if (!controls) return;
        controls.autoRotate = false;
        if (autoRotateTimer) clearTimeout(autoRotateTimer);
        autoRotateTimer = setTimeout(() => {
          if (controls) controls.autoRotate = true;
        }, 2000);
      };
      renderer.domElement.addEventListener("pointerdown", resumeIdleOrbit);
      renderer.domElement.addEventListener("wheel", resumeIdleOrbit, { passive: true });
      controls.update();
    }

    window.addEventListener("resize", () => {
      camera.aspect = box.clientWidth / box.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(box.clientWidth, box.clientHeight);
    });

    hasWebGL = true;
    animate();
  } catch (error) {
    hasWebGL = false;
    setupFallback("WebGL blocked by browser/device.");
    console.warn("3D setup failed:", error);
  }
}

function animate() {
  if (!hasWebGL) return;
  requestAnimationFrame(animate);
  if (controls) controls.update();
  model.caseFans.children.forEach((fan) => {
    if (fan.userData?.blades) fan.userData.blades.rotation.z += 0.26;
  });
  model.aioFanGroup.children.forEach((fan) => {
    if (fan.userData?.blades) fan.userData.blades.rotation.z += 0.22;
  });
  if (model.rearFan?.userData?.blades) model.rearFan.userData.blades.rotation.z += 0.2;
  model.gpuFans.children.forEach((fan) => { fan.rotation.z += 0.29; });
  if (model.importedCaseFansGroup) model.importedCaseFansGroup.children.forEach((fan) => { fan.rotation.z += 0.23; });
  if (model.importedAioFansGroup) model.importedAioFansGroup.children.forEach((fan) => { fan.rotation.z += 0.2; });
  if (model.importedRearFanGroup) model.importedRearFanGroup.children.forEach((fan) => { fan.rotation.z += 0.2; });
  renderer.render(scene, camera);
}

function updateCaseVisual(caseItem) {
  const isPanoramic = caseItem.style === "panoramic";
  const isDualGlass = caseItem.style === "dual-glass";
  const caseTheme = CASE_THEME[caseItem.id] || CASE_THEME.case1;
  const preset = SHOWCASE_THEME[showcaseMode] || SHOWCASE_THEME["cinematic-black"];
  const caseScaleX = isPanoramic ? 1.18 : isDualGlass ? 1.07 : 1;
  const caseScaleZ = isPanoramic ? 1.06 : isDualGlass ? 1.03 : 0.95;

  model.caseFrame.scale.set(caseScaleX, 1, caseScaleZ);
  model.frontPanel.scale.set(caseScaleX, 1, 1);
  model.glass.scale.set(caseScaleX, 1, 1);
  model.sideGlass.visible = caseItem.style !== "mesh-modern";
  model.frontPanel.visible = caseItem.style !== "panoramic";
  model.sideGlass.material.opacity = caseItem.style === "panoramic" ? 0.18 : 0.1;
  const boostedFrame = caseTheme.frame + preset.panelBoost;
  const boostedPanel = caseTheme.panel + preset.panelBoost;
  model.casePanels.forEach((panel) => panel.material.color.setHex(Math.min(0xffffff, boostedFrame)));
  model.frontPanel.material.color.setHex(Math.min(0xffffff, boostedPanel));
  model.frontPanel.material.opacity = caseTheme.frontOpacity;
  model.glass.material.color.setHex(caseTheme.tint);
  model.glass.material.opacity = isPanoramic ? 0.09 : 0.12;
  model.sideGlass.material.opacity = 0.1;
}

function updateCpuVisual(cpuItem) {
  const cpuTheme = CPU_THEME[cpuItem.id] || CPU_THEME.cpu1;
  if (cpuItem.modelUrl !== loadedCpuUrl) {
    loadedCpuUrl = cpuItem.modelUrl || "";
    loadCpuModel(loadedCpuUrl);
  }
  const coolerUrl = cpuItem.brand === "amd" ? RIG_MODELS.cpuCoolerAmd : RIG_MODELS.cpuCoolerIntel;
  if (coolerUrl !== loadedCoolerUrl) {
    loadedCoolerUrl = coolerUrl;
    loadSinglePartModel(coolerUrl, model.importedCoolerGroup, 0.95, (showFallback) => {
      if (model.cpuBlock) model.cpuBlock.visible = showFallback;
    });
  }
  model.cpuBlock.scale.set(1, cpuItem.brand === "intel" ? 1.16 : 1, 1);
  model.cpuBlock.material.color.setHex(cpuTheme.color);
}

function updateGpuVisual(gpuItem) {
  const gpuTheme = GPU_THEME[gpuItem.id] || GPU_THEME.gpu1;
  if (gpuItem.modelUrl !== loadedGpuUrl) {
    loadedGpuUrl = gpuItem.modelUrl || "";
    loadGpuModel(loadedGpuUrl);
  }
  const gpuLong = gpuItem.tier === "high";
  model.gpu.scale.set(gpuLong ? 1.18 : 1, gpuLong ? 1.18 : 1, 1);
  model.gpu.material.color.setHex(gpuTheme.body);
  model.gpuBackplate.material.color.setHex(gpuTheme.backplate);
  drawGpuLabel(gpuItem.name.toUpperCase(), gpuTheme.accent);
  rebuildGpuFans(gpuLong ? 3 : 2);
}

function updateMemoryVisual(ramItem) {
  const ramCount = ramItem.size >= 64 ? 4 : 2;
  rebuildRam(ramCount);
  if (ramItem.modelUrl !== loadedRamUrl || ramCount !== loadedRamCount || !model.importedRamGroup?.visible) {
    loadedRamUrl = ramItem.modelUrl || "";
    loadedRamCount = ramCount;
    loadRamModel(loadedRamUrl, ramCount);
  }
}

function updateStorageVisual(storageItem) {
  const driveCount = storageItem.size >= 4 ? 3 : storageItem.size >= 2 ? 2 : 1;
  rebuildStorage(driveCount);
  loadStorageModel(storageItem.modelUrl || RIG_MODELS.storage, driveCount);
}

function updateLightingAndScreenVisual(caseItem, cpuItem, gpuItem, totalPower) {
  const caseTheme = CASE_THEME[caseItem.id] || CASE_THEME.case1;
  const cpuTheme = CPU_THEME[cpuItem.id] || CPU_THEME.cpu1;
  const gpuTheme = GPU_THEME[gpuItem.id] || GPU_THEME.gpu1;
  const preset = SHOWCASE_THEME[showcaseMode] || SHOWCASE_THEME["cinematic-black"];

  model.psu.scale.set(totalPower >= 560 ? 1.08 : 0.95, 1, 1);
  const baseAccent = showcaseMode === "rgb-neon" ? 0xff4fd8 : totalPower >= 560 ? gpuTheme.accent : caseTheme.tint;
  model.rgb.color.setHex(baseAccent);
  model.rgb.intensity = Math.min(2.9, 1.5 + totalPower / 280);
  model.insideFill.intensity = totalPower >= 560 ? 0.95 : 0.75;
  model.rgbStrip.material.emissive.setHex(totalPower >= 560 ? gpuTheme.accent : cpuTheme.color);
  model.aioFanGroup.children.forEach((fan) => {
    if (fan.userData?.ring?.material?.emissive) {
      fan.userData.ring.material.emissive.setHex(totalPower >= 560 ? gpuTheme.accent : cpuTheme.color);
    }
  });
  model.caseFans.children.forEach((fan) => {
    if (fan.userData?.ring?.material?.emissive) {
      fan.userData.ring.material.emissive.setHex(showcaseMode === "rgb-neon" ? 0x69d2ff : totalPower >= 560 ? gpuTheme.accent : caseTheme.tint);
    }
  });
  if (model.rearFan?.userData?.ring?.material?.emissive) {
    model.rearFan.userData.ring.material.emissive.setHex(totalPower >= 560 ? gpuTheme.accent : cpuTheme.color);
  }
  model.monitorScreen.material.color.setHex(gpuTheme.screen);
  model.monitorScreen.material.emissive.setHex(gpuTheme.screenGlow);
  model.wallpaperGlow.material.color.setHex(gpuTheme.screen);
  model.wallpaperGlow.material.emissive.setHex(gpuTheme.accent);
  model.monitorGroup.rotation.y = gpuItem.tier === "high" ? 0.06 : 0.02;

  if (model.ambient) model.ambient.intensity = preset.ambient;
  if (model.keyLight) model.keyLight.intensity = preset.key;
  if (model.rimLight) model.rimLight.intensity = preset.rim;
  if (model.frontFill) model.frontFill.intensity = preset.fill;
  if (model.floor?.material) model.floor.material.color.setHex(preset.floor);
  if (model.grid?.material) model.grid.material.opacity = preset.gridOpacity;
}

function applyStyleFromBuild() {
  const caseItem = selection.case || store.case[0];
  const cpuItem = selection.cpu || store.cpu[0];
  const gpuItem = selection.gpu || store.gpu[0];
  const ramItem = selection.ram || store.ram[0];
  const storageItem = selection.storage || store.storage[0];
  const preset = SHOWCASE_THEME[showcaseMode] || SHOWCASE_THEME["cinematic-black"];
  const hasFullBuild = !!(selection.case && selection.cpu && selection.gpu && selection.ram && selection.storage);
  const totalPower = hasFullBuild
    ? totals().totalPower
    : BASE_SYSTEM_WATT + caseItem.watt + cpuItem.watt + gpuItem.watt + ramItem.watt + storageItem.watt;

  if (caseItem.modelUrl !== loadedCaseUrl) {
    loadedCaseUrl = caseItem.modelUrl || "";
    loadCaseModel(loadedCaseUrl);
  }

  if (!hasWebGL) {
    const caseTheme = CASE_THEME[caseItem.id] || CASE_THEME.case1;
    const gpuTheme = GPU_THEME[gpuItem.id] || GPU_THEME.gpu1;
    if (fallbackCase) fallbackCase.style.setProperty("--caseColor", `#${caseTheme.frame.toString(16).padStart(6, "0")}`);
    if (fallbackGpu) fallbackGpu.style.background = `#${gpuTheme.accent.toString(16).padStart(6, "0")}`;
    if (fallbackGlow) fallbackGlow.style.background = totalPower > 520 ? "rgba(249,115,22,0.8)" : "rgba(75,194,255,0.8)";
    return;
  }

  if (scene?.background) scene.background.setHex(preset.bg);
  if (scene?.fog) scene.fog.color.setHex(preset.fog);
  updateCaseVisual(caseItem);
  updateCpuVisual(cpuItem);
  updateGpuVisual(gpuItem);
  updateMemoryVisual(ramItem);
  updateStorageVisual(storageItem);
  updateLightingAndScreenVisual(caseItem, cpuItem, gpuItem, totalPower);
}

function applyBuild(build, name) {
  Object.keys(selection).forEach((type) => {
    selection[type] = build[type];
    dom[type].value = build[type].id;
  });
  setPartsLocked(false);
  dom.buildName.textContent = `Current Build: ${name}`;
  renderSummary();
  applyStyleFromBuild();
}

function randomBuild() {
  const build = {
    case: store.case[Math.floor(Math.random() * store.case.length)],
    cpu: store.cpu[Math.floor(Math.random() * store.cpu.length)],
    gpu: store.gpu[Math.floor(Math.random() * store.gpu.length)],
    ram: store.ram[Math.floor(Math.random() * store.ram.length)],
    storage: store.storage[Math.floor(Math.random() * store.storage.length)]
  };
  applyBuild(build, "Random Modern");
}

function autoBuild() {
  const brand = dom.brandSelect.value;
  const budget = Number(dom.budgetInput.value || 0);

  const cpuPool = store.cpu.filter((cpu) => brand === "any" || cpu.brand === brand || brand === "nvidia");
  const gpuPool = store.gpu.filter((gpu) => brand === "any" || gpu.brand === brand || brand === "intel");

  let best = null;
  store.case.forEach((caseItem) => {
    cpuPool.forEach((cpu) => {
      gpuPool.forEach((gpu) => {
        store.ram.forEach((ram) => {
          store.storage.forEach((storage) => {
            const items = [caseItem, cpu, gpu, ram, storage];
            const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
            if (totalPrice > budget) return;
            const score = items.reduce((sum, item) => sum + item.perf, 0) + (budget - totalPrice) / 1400;
            if (!best || score > best.score) {
              best = { score, totalPrice, build: { case: caseItem, cpu, gpu, ram, storage } };
            }
          });
        });
      });
    });
  });

  if (!best) {
    alert("No build matches this budget. Please increase your budget.");
    return;
  }

  applyBuild(best.build, `Auto ${brand.toUpperCase()} - ${money(best.totalPrice)}`);
}

function wireManualChanges() {
  setPartsLocked(true);

  Object.keys(selection).forEach((type) => {
    dom[type].addEventListener("change", (event) => {
      if (type === "case" && !event.target.value) {
        selection.case = null;
        setPartsLocked(true);
        partKeys.forEach((key) => { selection[key] = null; });
        dom.buildName.textContent = "Current Build: Select Case First";
        renderSummary();
        applyStyleFromBuild();
        return;
      }
      if (type === "case") {
        setPartsLocked(false);
        partKeys.forEach((key) => {
          if (!selection[key]) selection[key] = byId(key, dom[key].value);
        });
      }
      selection[type] = byId(type, event.target.value);
      dom.buildName.textContent = "Current Build: Manual Modern";
      renderSummary();
      applyStyleFromBuild();
    });
  });

  if (dom.showcase) {
    dom.showcase.addEventListener("change", (event) => {
      showcaseMode = event.target.value;

      // Auto-match case colorway with selected showcase style.
      if (showcaseMode === "frost-white") {
        selection.case = store.case.find((c) => c.id === "case2") || selection.case;
      } else if (showcaseMode === "cinematic-black") {
        selection.case = store.case.find((c) => c.id === "case1") || selection.case;
      } else if (showcaseMode === "rgb-neon") {
        selection.case = store.case.find((c) => c.id === "case3") || selection.case;
      }
      if (selection.case) dom.case.value = selection.case.id;

      renderSummary();
      applyStyleFromBuild();
    });
  }
}

function init() {
  Object.keys(selection).forEach(fillSelect);
  partKeys.forEach((key) => { selection[key] = null; });
  setup3D();
  wireManualChanges();
  if (dom.showcase) dom.showcase.value = showcaseMode;
  dom.buildName.textContent = IS_FILE_PROTOCOL
    ? "Current Build: Open using http://localhost/Techno_Project/ for full GLB/HDR mode"
    : "Current Build: Demo Preview (Select Case First)";
  renderSummary();
  applyStyleFromBuild();

  dom.randomizeBtn.addEventListener("click", randomBuild);
  dom.autoBuildBtn.addEventListener("click", autoBuild);
}

init();
