(function () {
  "use strict";

  const BASE_WATT = 55;
  const store = {
    case: [
      { id: "c1", name: "NZXT H6 Flow", price: 7900, watt: 10, theme: { frame: 0x2a3142, glass: 0x3d4a6a, rgb: 0x5eb8ff } },
      { id: "c2", name: "Lian Li O11", price: 9800, watt: 12, theme: { frame: 0xd4dae8, glass: 0xb8c4dc, rgb: 0xffffff } },
      { id: "c3", name: "Corsair 4000D", price: 6400, watt: 8, theme: { frame: 0x252a32, glass: 0x353d48, rgb: 0x6eb5ff } }
    ],
    cpu: [
      { id: "u1", name: "i5-14600K", brand: "intel", price: 18500, watt: 125, color: 0x3f7cff },
      { id: "u2", name: "i7-14700K", brand: "intel", price: 25900, watt: 125, color: 0x2f6fff },
      { id: "u3", name: "R5 7600X", brand: "amd", price: 14900, watt: 105, color: 0xff7c3c },
      { id: "u4", name: "R7 7800X3D", brand: "amd", price: 23900, watt: 120, color: 0xff5e1f }
    ],
    gpu: [
      { id: "g1", name: "RTX 4060 Ti", brand: "nvidia", price: 25500, watt: 160, fans: 2, accent: 0x76b900 },
      { id: "g2", name: "RTX 4070 Super", brand: "nvidia", price: 39500, watt: 220, fans: 3, accent: 0x76b900 },
      { id: "g3", name: "RX 7700 XT", brand: "amd", price: 28900, watt: 245, fans: 2, accent: 0xed1c24 },
      { id: "g4", name: "RX 7800 XT", brand: "amd", price: 34900, watt: 263, fans: 3, accent: 0xed1c24 }
    ],
    ram: [
      { id: "r1", name: "16GB DDR5", size: 16, price: 5300, watt: 10 },
      { id: "r2", name: "32GB DDR5", size: 32, price: 9200, watt: 12 },
      { id: "r3", name: "64GB DDR5", size: 64, price: 17800, watt: 16 }
    ],
    storage: [
      { id: "s1", name: "1TB NVMe", price: 4900, watt: 6, count: 1 },
      { id: "s2", name: "2TB NVMe", price: 8600, watt: 7, count: 1 },
      { id: "s3", name: "4TB NVMe", price: 16900, watt: 9, count: 2 }
    ]
  };

  let selection = {
    case: store.case[0],
    cpu: store.cpu[0],
    gpu: store.gpu[0],
    ram: store.ram[0],
    storage: store.storage[0]
  };

  const money = (v) => "PHP " + v.toLocaleString("en-PH");
  const byId = (type, id) => store[type].find((x) => x.id === id);

  function totals() {
    const items = Object.values(selection).filter(Boolean);
    const power = items.reduce((s, i) => s + i.watt, 0) + BASE_WATT;
    const price = items.reduce((s, i) => s + i.price, 0);
    const psu = Math.ceil((power + 180) / 50) * 50;
    return { power, price, psu, items };
  }

  // --- Canvas UI ---
  const glCanvas = document.getElementById("gl");
  const uiCanvas = document.getElementById("ui");
  const gl = glCanvas.getContext("webgl2") || glCanvas.getContext("webgl");
  if (!gl) {
    document.body.innerHTML = "<p style='color:#fff;padding:20px'>WebGL not supported</p>";
    return;
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    glCanvas.width = w;
    glCanvas.height = h;
    const uiW = 260;
    uiCanvas.width = uiW;
    uiCanvas.height = h;
    uiCanvas.style.width = uiW + "px";
    uiCanvas.style.height = h + "px";
    uiCanvas.style.position = "absolute";
    uiCanvas.style.left = "0";
    uiCanvas.style.top = "0";
    uiCanvas.style.pointerEvents = "auto";
  }
  resize();
  window.addEventListener("resize", resize);

  const ui = uiCanvas.getContext("2d");
  const uiState = {
    hover: null,
    openDropdown: null,
    panelX: 24,
    panelY: 24,
    rowH: 36,
    btnW: 140,
    btnH: 32,
    dropdownW: 200
  };

  const uiElements = [];
  function addUi(type, x, y, w, h, data) {
    uiElements.push({ type, x, y, w, h, ...data });
  }

  function hitTest(mx, my) {
    for (let i = uiElements.length - 1; i >= 0; i--) {
      const e = uiElements[i];
      if (mx >= e.x && mx <= e.x + e.w && my >= e.y && my <= e.y + e.h) return e;
    }
    return null;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  }

  function drawUi() {
    ui.clearRect(0, 0, uiCanvas.width, uiCanvas.height);
    uiElements.length = 0;
    const { panelX, panelY, rowH, btnW, btnH, dropdownW } = uiState;
    let y = panelY;

    ui.fillStyle = "rgba(8,12,24,0.85)";
    ui.strokeStyle = "rgba(80,120,200,0.4)";
    ui.lineWidth = 1;
    const panelW = dropdownW + 20;
    const panelH = 320;
    ui.beginPath();
    roundRectPath(ui, panelX, panelY, panelW, panelH, 12);
    ui.fill();
    ui.stroke();

    ui.fillStyle = "#e8f0ff";
    ui.font = "600 14px system-ui, sans-serif";
    ui.fillText("PC Builder", panelX + 14, y + 22);
    y += 44;

    const types = ["case", "cpu", "gpu", "ram", "storage"];
    types.forEach((t) => {
      const items = store[t];
      const cur = selection[t];
      const idx = items.indexOf(cur);
      const id = "dd-" + t;
      addUi("dropdown", panelX + 10, y, dropdownW, 28, { type: t, items, idx, id });
      ui.fillStyle = "rgba(255,255,255,0.15)";
      ui.fillRect(panelX + 10, y, dropdownW, 28);
      ui.fillStyle = "#c8d8ff";
      ui.font = "12px system-ui";
      ui.fillText((cur && cur.name) || "Select", panelX + 18, y + 18);
      ui.fillStyle = "#6b8cff";
      ui.fillText("▼", panelX + dropdownW - 20, y + 18);
      y += 36;
    });

    y += 8;
    addUi("button", panelX + 10, y, btnW, btnH, { action: "random" });
    const isHover = uiState.hover && uiState.hover.action === "random";
    ui.fillStyle = isHover ? "#4a6fd4" : "#2a4a9a";
    ui.fillRect(panelX + 10, y, btnW, btnH);
    ui.fillStyle = "#fff";
    ui.font = "600 12px system-ui";
    ui.fillText("Random Build", panelX + 10 + btnW / 2 - 42, y + 20);
    y += btnH + 20;

    const { price, power, psu } = totals();
    ui.fillStyle = "#8ab4ff";
    ui.font = "11px system-ui";
    ui.fillText("Total: " + money(price), panelX + 14, y);
    y += 18;
    ui.fillText("Power: " + power + "W | PSU: " + psu + "W+", panelX + 14, y);

    // Dropdown overlay
    if (uiState.openDropdown) {
      const dd = uiState.openDropdown;
      const items = dd.items;
      const ddY = dd.y + dd.h;
      const ddH = Math.min(items.length * 28, 180);
      ui.fillStyle = "rgba(12,18,32,0.98)";
      ui.strokeStyle = "rgba(100,140,220,0.5)";
      ui.beginPath();
      roundRectPath(ui, dd.x, ddY, dd.w, ddH, 8);
      ui.fill();
      ui.stroke();
      items.forEach((item, i) => {
        const ry = ddY + i * 28;
        addUi("option", dd.x, ry, dd.w, 28, { type: dd.type, item, idx: i });
        if (i === dd.idx) ui.fillStyle = "rgba(60,100,180,0.5)";
        else ui.fillStyle = "transparent";
        ui.fillRect(dd.x, ry, dd.w, 28);
        ui.fillStyle = "#e0ecff";
        ui.font = "12px system-ui";
        ui.fillText(item.name + " - " + money(item.price), dd.x + 10, ry + 18);
      });
    }
  }

  uiCanvas.addEventListener("mousedown", (e) => {
    const rect = uiCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const el = hitTest(mx, my);
    if (!el) {
      uiState.openDropdown = null;
      drawUi();
      return;
    }
    if (el.type === "dropdown") {
      uiState.openDropdown = el;
      drawUi();
      return;
    }
    if (el.type === "option") {
      selection[el.type] = el.item;
      uiState.openDropdown = null;
      updateScene();
      drawUi();
      return;
    }
    if (el.action === "random") {
      selection.case = store.case[Math.floor(Math.random() * store.case.length)];
      selection.cpu = store.cpu[Math.floor(Math.random() * store.cpu.length)];
      selection.gpu = store.gpu[Math.floor(Math.random() * store.gpu.length)];
      selection.ram = store.ram[Math.floor(Math.random() * store.ram.length)];
      selection.storage = store.storage[Math.floor(Math.random() * store.storage.length)];
      uiState.openDropdown = null;
      updateScene();
      drawUi();
    }
  });

  uiCanvas.addEventListener("mousemove", (e) => {
    const rect = uiCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    uiState.hover = hitTest(mx, my);
    drawUi();
  });

  uiCanvas.addEventListener("click", (e) => {
    const rect = uiCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (!hitTest(mx, my) && uiState.openDropdown) {
      uiState.openDropdown = null;
      drawUi();
    }
  });

  // --- Three.js ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050a14);
  scene.fog = new THREE.Fog(0x050a14, 12, 28);

  const camera = new THREE.PerspectiveCamera(42, glCanvas.width / glCanvas.height, 0.1, 100);
  camera.position.set(5, 2, 6);

  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
  }
  if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.6;
  controls.target.set(0, 0, 0);

  const ambient = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambient);
  const hemi = new THREE.HemisphereLight(0x88aaff, 0x0a0e18, 0.6);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(4, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 25;
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 6;
  key.shadow.camera.bottom = -6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x4dd8ff, 0.5);
  rim.position.set(-4, 3, -3);
  scene.add(rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
      color: 0x0c1220,
      roughness: 0.15,
      metalness: 0.12,
      envMapIntensity: 0.8
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(32, 32, 0x1a2540, 0x0d1428);
  grid.position.y = -1.98;
  grid.material.opacity = 0.35;
  grid.material.transparent = true;
  scene.add(grid);

  const pcRoot = new THREE.Group();
  scene.add(pcRoot);

  const model = {};
  let fanTime = 0;

  function mesh(geo, mat, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    return m;
  }

  function buildPc() {
    pcRoot.clear();
    const c = selection.case;
    const theme = c ? c.theme : { frame: 0x2a3142, glass: 0x3d4a6a, rgb: 0x5eb8ff };
    const frameColor = theme.frame;
    const glassTint = theme.glass;
    const rgbColor = theme.rgb;

    const frameMat = new THREE.MeshStandardMaterial({
      color: frameColor,
      metalness: 0.72,
      roughness: 0.22,
      envMapIntensity: 1.2
    });

    const caseW = 4.2, caseH = 4, caseD = 2.4;
    const thick = 0.06;

    const back = mesh(new THREE.BoxGeometry(caseW, caseH, thick), frameMat);
    back.position.z = -caseD / 2 - thick / 2;
    pcRoot.add(back);

    const top = mesh(new THREE.BoxGeometry(caseW + thick * 2, thick, caseD + thick * 2), frameMat);
    top.position.y = caseH / 2 + thick / 2;
    pcRoot.add(top);
    const bottom = mesh(new THREE.BoxGeometry(caseW + thick * 2, thick, caseD + thick * 2), frameMat);
    bottom.position.y = -caseH / 2 - thick / 2;
    pcRoot.add(bottom);
    const right = mesh(new THREE.BoxGeometry(thick, caseH, caseD), frameMat);
    right.position.x = caseW / 2 + thick / 2;
    pcRoot.add(right);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: glassTint,
      transparent: true,
      opacity: 0.12,
      transmission: 0.92,
      roughness: 0.04,
      thickness: 0.02
    });
    const frontGlass = mesh(
      new THREE.BoxGeometry(caseW - 0.2, caseH - 0.2, 0.04),
      glassMat,
      false
    );
    frontGlass.position.z = caseD / 2 + 0.02;
    pcRoot.add(frontGlass);

    const sideGlass = mesh(
      new THREE.BoxGeometry(0.04, caseH - 0.2, caseD - 0.1),
      glassMat,
      false
    );
    sideGlass.position.set(-caseW / 2 - 0.02, 0, 0);
    pcRoot.add(sideGlass);

    const mb = mesh(
      new THREE.BoxGeometry(2.8, 2.3, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x0a1228, roughness: 0.7, metalness: 0.25 })
    );
    mb.position.set(-0.3, 0.2, 0.9);
    pcRoot.add(mb);

    const cpuColor = selection.cpu ? selection.cpu.color : 0x4a7cff;
    const cpuBlock = mesh(
      new THREE.BoxGeometry(0.8, 0.36, 0.8),
      new THREE.MeshStandardMaterial({
        color: cpuColor,
        metalness: 0.65,
        roughness: 0.2,
        emissive: cpuColor,
        emissiveIntensity: 0.08
      })
    );
    cpuBlock.position.set(-0.55, 0.55, 1);
    pcRoot.add(cpuBlock);

    const rad = mesh(
      new THREE.BoxGeometry(2.7, 0.28, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x0f1828, metalness: 0.5, roughness: 0.4 })
    );
    rad.position.set(-0.5, 1.6, 0.85);
    pcRoot.add(rad);

    function addFan(x, y, z, color) {
      const f = new THREE.Group();
      const ring = mesh(
        new THREE.TorusGeometry(0.32, 0.06, 12, 32),
        new THREE.MeshStandardMaterial({
          color: color || rgbColor,
          emissive: color || rgbColor,
          emissiveIntensity: 0.6,
          metalness: 0.2,
          roughness: 0.3
        }),
        false
      );
      ring.rotation.x = Math.PI / 2;
      f.add(ring);
      const hub = mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 0.04, 20),
        new THREE.MeshStandardMaterial({ color: 0xe0ecff, metalness: 0.4, roughness: 0.2 }),
        false
      );
      hub.rotation.x = Math.PI / 2;
      f.add(hub);
      const blades = new THREE.Group();
      for (let i = 0; i < 7; i++) {
        const b = mesh(
          new THREE.BoxGeometry(0.5, 0.02, 0.08),
          new THREE.MeshStandardMaterial({
            color: 0xd0e0ff,
            transparent: true,
            opacity: 0.9,
            roughness: 0.2
          }),
          false
        );
        b.position.x = 0.2;
        b.rotation.y = (i / 7) * Math.PI * 2;
        blades.add(b);
      }
      f.add(blades);
      f.position.set(x, y, z);
      f.rotation.x = Math.PI / 2;
      f.userData.blades = blades;
      pcRoot.add(f);
      return f;
    }

    addFan(-1, 1.6, 0.85, rgbColor);
    addFan(0, 1.6, 0.85, rgbColor);
    addFan(1, 1.6, 0.85, rgbColor);
    addFan(1.5, -1, 0.2, rgbColor);
    addFan(1.5, 0, 0.2, rgbColor);
    addFan(1.5, 1, 0.2, rgbColor);
    const rearFan = addFan(-1.85, 0.9, 0.1, rgbColor);
    rearFan.rotation.x = 0;
    rearFan.rotation.z = Math.PI / 2;

    const gpuAccent = selection.gpu ? selection.gpu.accent : 0x76b900;
    const gpuFans = selection.gpu ? selection.gpu.fans : 2;
    const gpuBody = mesh(
      new THREE.BoxGeometry(2.6, 0.5, 0.75),
      new THREE.MeshStandardMaterial({
        color: 0x1a2230,
        metalness: 0.6,
        roughness: 0.28,
        emissive: gpuAccent,
        emissiveIntensity: 0.05
      })
    );
    gpuBody.position.set(-0.2, -0.55, 1);
    pcRoot.add(gpuBody);

    const backplate = mesh(
      new THREE.BoxGeometry(2.62, 0.04, 0.77),
      new THREE.MeshStandardMaterial({ color: 0x0d121c, metalness: 0.55, roughness: 0.35 })
    );
    backplate.position.set(-0.2, -0.28, 1);
    pcRoot.add(backplate);

    const fanStart = gpuFans === 3 ? -0.9 : -0.6;
    const fanStep = gpuFans === 3 ? 0.7 : 0.95;
    for (let i = 0; i < gpuFans; i++) {
      const gf = mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20),
        new THREE.MeshStandardMaterial({
          color: 0xf0f8ff,
          emissive: gpuAccent,
          emissiveIntensity: 0.15,
          metalness: 0.3,
          roughness: 0.4
        }),
        false
      );
      gf.rotation.x = Math.PI / 2;
      gf.position.set(-0.2 + fanStart + i * fanStep, -0.56, 1.2);
      pcRoot.add(gf);
    }

    const ramCount = selection.ram ? (selection.ram.size >= 32 ? 2 : 2) : 2;
    for (let i = 0; i < Math.min(ramCount, 2); i++) {
      const stick = mesh(
        new THREE.BoxGeometry(0.13, 0.98, 0.22),
        new THREE.MeshStandardMaterial({
          color: 0xd8e8ff,
          metalness: 0.5,
          roughness: 0.3
        })
      );
      stick.position.set(-0.1 + i * 0.2, 0.35, 1.05);
      pcRoot.add(stick);
    }

    const stCount = selection.storage ? selection.storage.count : 1;
    for (let i = 0; i < stCount; i++) {
      const ssd = mesh(
        new THREE.BoxGeometry(1.05, 0.12, 0.58),
        new THREE.MeshStandardMaterial({ color: 0x2a3a5a, metalness: 0.4, roughness: 0.4 })
      );
      ssd.position.set(1, -0.15 - i * 0.18, 0.95);
      pcRoot.add(ssd);
    }

    const psu = mesh(
      new THREE.BoxGeometry(1.75, 0.75, 2),
      new THREE.MeshStandardMaterial({ color: 0x0a0f1a, metalness: 0.45, roughness: 0.55 })
    );
    psu.position.set(0.9, -1.15, 0.2);
    pcRoot.add(psu);

    const rgbStrip = mesh(
      new THREE.BoxGeometry(0.08, 3.5, 0.06),
      new THREE.MeshStandardMaterial({
        color: rgbColor,
        emissive: rgbColor,
        emissiveIntensity: 1.5,
        metalness: 0.1,
        roughness: 0.2
      }),
      false
    );
    rgbStrip.position.set(1.95, 0, 0.95);
    pcRoot.add(rgbStrip);

    const pointLight = new THREE.PointLight(rgbColor, 1.5, 6);
    pointLight.position.set(-0.2, 0.3, 1.3);
    pcRoot.add(pointLight);

    const desk = mesh(
      new THREE.BoxGeometry(11, 0.14, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x0f141c, roughness: 0.65, metalness: 0.3 }),
      false
    );
    desk.position.set(-1.5, -1.78, 0.2);
    desk.receiveShadow = true;
    pcRoot.add(desk);

    const monitor = mesh(
      new THREE.BoxGeometry(3.8, 2.15, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x0c1018, metalness: 0.4, roughness: 0.45 })
    );
    monitor.position.set(-5.5, 0.2, -0.5);
    monitor.rotation.y = 0.18;
    pcRoot.add(monitor);

    const screen = mesh(
      new THREE.PlaneGeometry(3.4, 1.9),
      new THREE.MeshStandardMaterial({
        color: 0x2a5fff,
        emissive: 0x1a3fcc,
        emissiveIntensity: 1.2
      }),
      false
    );
    screen.position.set(-5.5, 0.2, -0.38);
    screen.rotation.y = 0.18;
    pcRoot.add(screen);

    const stand = mesh(
      new THREE.CylinderGeometry(0.5, 0.6, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x8a95a8, metalness: 0.7, roughness: 0.25 })
    );
    stand.position.set(-5.5, -1.15, -0.5);
    stand.rotation.y = 0.18;
    pcRoot.add(stand);

    const keyboard = mesh(
      new THREE.BoxGeometry(1.65, 0.05, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x0a0e14, metalness: 0.35, roughness: 0.7 })
    );
    keyboard.position.set(-3.6, -1.62, 0.95);
    pcRoot.add(keyboard);

    const mouse = mesh(
      new THREE.BoxGeometry(0.22, 0.07, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x0d1118, metalness: 0.4, roughness: 0.5 })
    );
    mouse.position.set(-2.4, -1.61, 0.9);
    pcRoot.add(mouse);

    model.fans = [];
    pcRoot.traverse((o) => {
      if (o.userData && o.userData.blades) model.fans.push(o.userData.blades);
    });
  }

  function updateScene() {
    buildPc();
    drawUi();
  }

  buildPc();
  drawUi();

  function animate() {
    requestAnimationFrame(animate);
    const dt = 0.016;
    fanTime += dt * 12;
    if (model.fans) {
      model.fans.forEach((blades) => {
        if (blades) blades.rotation.z = fanTime;
      });
    }
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
})();
