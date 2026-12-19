/**
 * Interactive 3D Development Studio — Homepage Hero (#home)
 * Pure Three.js r160 ES module using existing importmap (zero new dependencies).
 *
 * Features:
 * - Architectural deep-navy & walnut developer workstation studio
 * - Multi-part procedural standing desk, ergonomic accessories, PC tower, plant & lamp
 * - Triple monitors displaying ACTUAL portfolio screenshots (cover-fit CanvasTextures)
 * - Framed real portrait of Bacha Hussain (bacha-portrait-avatar.png) with gallery light
 * - Floating holographic code editor canvas with subtle breathing motion
 * - Realistic PBR lighting, shadows, and RoomEnvironment reflections
 * - Smooth camera transitions + OrbitControls + projected interactive hotspots
 * - Software-WebGL guard, IntersectionObserver pause, mobile/no-WebGL fallback
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Verified project records matching existing #portfolio cards in index.html
const STUDIO_PROJECTS = {
  center: {
    id: 'punj-afg',
    kicker: 'Full Stack Platform',
    title: 'PUNJ-AFG Connect',
    image: 'afg_community_project.png',
    desc: 'Community platform connecting students across Punjab and Afghanistan with admission mentorship, resources, and real-time updates.',
    tech: 'Next.js · TypeScript · Firebase · Gemini AI',
    liveUrl: 'https://afg-student-community.vercel.app',
  },
  left: {
    id: 'stats-dashboard',
    kicker: 'Analytics & UI Engineering',
    title: 'Statistics & Analytics Dashboard',
    image: 'dashboard.png',
    desc: 'Interactive dashboard presenting real-time metrics, trend charts, and responsive data tables built for quick decision making.',
    tech: 'React.js · Chart.js · TypeScript · CSS',
    liveUrl: 'https://statistic-dishboard-kv315wp6v-bachahussains-projects.vercel.app/',
  },
  right: {
    id: 'gem-store',
    kicker: 'E-Commerce Showcase',
    title: 'Gemstone Online Store',
    image: 'gemstone.jpg.png',
    desc: 'Online store crafted for a gemstone retailer with crisp product galleries, category browsing, and direct customer enquiries.',
    tech: 'HTML5 · CSS3 · JavaScript · Bootstrap',
    liveUrl: 'https://bachahussain.github.io/gem_store/',
  },
  portrait: {
    id: 'about-portrait',
    kicker: 'Creative Full-Stack Developer',
    title: 'Bacha Hussain',
    image: 'bacha-portrait-avatar.png',
    desc: 'Based in Lahore, Pakistan. Designing and building modern web applications, e-commerce platforms, and interactive 3D experiences.',
    tech: 'React · Next.js · Node.js · MongoDB · Three.js',
    liveUrl: '#about',
    isAnchor: true,
    ctaLabel: 'About Me',
  },
  code: {
    id: 'code-stack',
    kicker: 'Engineering Stack',
    title: 'Code & Architecture',
    image: '',
    isCode: true,
    desc: 'From responsive UI interfaces and WebGL scenes to Node.js REST APIs, MongoDB schemas, and reliable production deployments.',
    tech: 'TypeScript · Express · MySQL · Three.js',
    liveUrl: '#skills',
    isAnchor: true,
    ctaLabel: 'Tech Stack',
  },
};

// Camera presets inside the studio coordinate system
const CAMERA_PRESETS = {
  overview: {
    pos: new THREE.Vector3(1.95, 2.08, 5.85),
    target: new THREE.Vector3(0.05, 1.38, -0.78),
  },
  projects: {
    pos: new THREE.Vector3(0.0, 1.5, 2.85),
    target: new THREE.Vector3(0.0, 1.38, -0.82),
  },
  portrait: {
    pos: new THREE.Vector3(2.18, 2.0, 2.28),
    target: new THREE.Vector3(2.18, 2.0, -1.82),
  },
  code: {
    pos: new THREE.Vector3(-1.42, 1.92, 1.95),
    target: new THREE.Vector3(-2.15, 1.92, -0.72),
  },
};

// Detect software WebGL strictly by GPU renderer string
function detectSoftwareWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function isWebGLSupported() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

// Create a crisp cover-fit CanvasTexture from an image URL so screens never stretch
function createImageScreenTexture(url, width, height, focusTop = false, fallbackLabel = '') {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep navy loading frame
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  if (fallbackLabel) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = '600 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fallbackLabel, width / 2, height / 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const srcRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const dstRatio = width / height;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;

    if (srcRatio > dstRatio) {
      sw = img.naturalHeight * dstRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / dstRatio;
      sy = focusTop ? 0 : (img.naturalHeight - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
    // Subtle dark screen bevel gloss
    const sheen = ctx.createLinearGradient(0, 0, width, height);
    sheen.addColorStop(0, 'rgba(255,255,255,0.06)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);
    tex.needsUpdate = true;
  };
  img.src = url;
  return tex;
}

// Procedural dark walnut wood grain texture for desk tabletop
function createWoodTexture(baseHex, grainHex, width = 512, height = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * height;
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.08 + Math.random() * 0.14;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= width; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.015 + i * 0.4) * 3.5);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

// Procedural dark architectural floor planks texture
function createFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f141e';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const tone = 16 + (row % 3) * 4;
    ctx.fillStyle = `rgb(${tone}, ${tone + 5}, ${tone + 14})`;
    ctx.fillRect(0, y + 1, 512, plankH - 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const seamX = ((row * 173) % 440) + 36;
    ctx.beginPath();
    ctx.moveTo(seamX, y);
    ctx.lineTo(seamX, y + plankH);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

// Floating holographic code editor panel rendered via CanvasTexture
function createCodeEditorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  // Dark translucent glass background
  ctx.fillStyle = 'rgba(8, 13, 25, 0.94)';
  ctx.beginPath();
  ctx.roundRect(0, 0, 640, 420, 24);
  ctx.fill();

  // Warm amber accent border
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(2, 2, 636, 416, 22);
  ctx.stroke();

  // Window header
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(2, 2, 636, 48);
  const dotColors = ['#ef4444', '#f59e0b', '#10b981'];
  dotColors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(32 + i * 22, 26, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px "Fira Code", monospace';
  ctx.fillText('portfolio.ts — Bacha Hussain', 112, 32);

  // Clean code lines representing real stack
  const lines = [
    [['const ', '#c084fc'], ['developer', '#fbbf24'], [' = {', '#e2e8f0']],
    [['  name: ', '#94a3b8'], ["'Bacha Hussain'", '#86efac'], [',', '#e2e8f0']],
    [['  role: ', '#94a3b8'], ["'Creative Full-Stack Developer'", '#86efac'], [',', '#e2e8f0']],
    [['  base: ', '#94a3b8'], ["'Lahore, Pakistan'", '#86efac'], [',', '#e2e8f0']],
    [['  stack: [', '#94a3b8'], ["'React'", '#fde68a'], [', ', '#e2e8f0'], ["'Next.js'", '#fde68a'], [', ', '#e2e8f0'], ["'Node.js'", '#fde68a'], ['],', '#e2e8f0']],
    [['  graphics: [', '#94a3b8'], ["'Three.js'", '#38bdf8'], [', ', '#e2e8f0'], ["'WebGL'", '#38bdf8'], ['],', '#e2e8f0']],
    [['  data: [', '#94a3b8'], ["'MongoDB'", '#86efac'], [', ', '#e2e8f0'], ["'MySQL'", '#86efac'], [', ', '#e2e8f0'], ["'Firebase'", '#86efac'], ['],', '#e2e8f0']],
    [['};', '#e2e8f0']],
    [['', '#e2e8f0']],
    [['export function ', '#c084fc'], ['buildExperience', '#fbbf24'], ['(idea: string) {', '#e2e8f0']],
    [['  return ', '#c084fc'], ['launch', '#38bdf8'], ['(design(idea), engineer(idea));', '#e2e8f0']],
    [['}', '#e2e8f0']],
  ];

  ctx.font = '500 18px "Fira Code", monospace';
  lines.forEach((tokens, idx) => {
    const y = 92 + idx * 26;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.fillText(String(idx + 1).padStart(2, ' '), 20, y);
    let x = 62;
    tokens.forEach(([txt, color]) => {
      ctx.fillStyle = color;
      ctx.fillText(txt, x, y);
      x += ctx.measureText(txt).width;
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Build composite architectural workstation monitor group
function buildMonitorGroup(w, h, screenTex, interactiveKey, metalMat, darkMat) {
  const group = new THREE.Group();
  const bezel = 0.04;

  // Main chassis
  const body = new THREE.Mesh(new THREE.BoxGeometry(w + bezel * 2, h + bezel * 2, 0.055), darkMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Subtle brushed chamfer backing plate
  const back = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, h * 0.55, 0.03), metalMat);
  back.position.z = -0.04;
  group.add(back);

  // Glowing actual project screen
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.z = 0.03;
  screen.userData.interactiveKey = interactiveKey;
  group.add(screen);

  // Thin amber indicator LED on bottom bezel
  const led = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.009, 0.008),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b })
  );
  led.position.set(0, -(h / 2 + bezel * 0.55), 0.03);
  group.add(led);

  return { group, clickable: screen };
}

function initHeroStudio() {
  const stage = document.getElementById('heroStudioStage');
  const canvasWrap = document.getElementById('heroStudioCanvasWrap');
  const loader = document.getElementById('heroStudioLoader');
  const enterBtn = document.getElementById('enter3DStudioBtn');
  const exitBtn = document.getElementById('exit3DStudioBtn');
  const zoomOutBtn = document.getElementById('heroZoomOutBtn');
  const hotspotsWrap = document.getElementById('heroStudioHotspots');
  const camButtons = document.querySelectorAll('.hero-studio-cam-btn');

  // Inspection info card elements
  const infoCard = document.getElementById('heroStudioInfoCard');
  const infoKicker = document.getElementById('heroInfoKicker');
  const infoTitle = document.getElementById('heroInfoTitle');
  const infoThumb = document.getElementById('heroInfoThumb');
  const infoCodeBlock = document.getElementById('heroInfoCodeBlock');
  const infoDesc = document.getElementById('heroInfoDesc');
  const infoTech = document.getElementById('heroInfoTech');
  const infoPrimaryLink = document.getElementById('heroInfoPrimaryLink');
  const infoAllProjectsLink = document.getElementById('heroInfoAllProjectsLink');
  const infoCloseBtn = document.getElementById('heroInfoCloseBtn');
  const infoProjectTabsWrap = document.getElementById('heroInfoProjectTabs');
  const infoProjectTabs = infoProjectTabsWrap ? infoProjectTabsWrap.querySelectorAll('.hero-info-tab') : [];

  // Mobile floating contact dock toggle (runs on all viewports, with or without WebGL)
  const contactDock = document.getElementById('floatingContactDock');
  const contactDockToggle = document.getElementById('contactDockToggle');
  if (contactDock && contactDockToggle) {
    const closeDock = () => {
      contactDock.classList.remove('is-open');
      contactDockToggle.setAttribute('aria-expanded', 'false');
      contactDockToggle.innerHTML = '<i class="fas fa-comment-dots" aria-hidden="true"></i>';
    };
    contactDockToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !contactDock.classList.contains('is-open');
      contactDock.classList.toggle('is-open', willOpen);
      contactDockToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      contactDockToggle.innerHTML = willOpen
        ? '<i class="fas fa-times" aria-hidden="true"></i>'
        : '<i class="fas fa-comment-dots" aria-hidden="true"></i>';
    });
    document.addEventListener('click', (e) => {
      if (contactDock.classList.contains('is-open') && !contactDock.contains(e.target)) {
        closeDock();
      }
    });
    contactDock.querySelectorAll('.whatsapp-float, .chatbot-toggle').forEach((el) => {
      el.addEventListener('click', closeDock);
    });
  }

  if (!stage || !canvasWrap) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmallMobile = window.matchMedia('(max-width: 767px)').matches;

  function enableFallback() {
    stage.classList.add('is-fallback');
    if (loader) loader.classList.add('is-hidden');
  }

  // Mobile-friendly fallback unless user explicitly taps "Enter 3D Studio"
  if (!isWebGLSupported()) {
    enableFallback();
    if (enterBtn) {
      enterBtn.addEventListener('click', () => {
        const port = document.getElementById('portfolio');
        if (port) port.scrollIntoView({ behavior: 'smooth' });
      });
    }
    return;
  }

  let studioStarted = false;
  let isExpanded = false;
  let onResizeFn = null;
  let setExpandedFn = null;

  // Move #heroStudioStage directly onto document.body while expanded so no ancestor stacking context hides ← Back
  const stageHomeMarker = document.createComment('hero-studio-home-slot');
  function portalStage(expand) {
    if (expand) {
      if (stage.parentNode && stage.parentNode !== document.body) {
        stage.parentNode.insertBefore(stageHomeMarker, stage);
        document.body.appendChild(stage);
      }
    } else if (stageHomeMarker.parentNode && stage.parentNode === document.body) {
      stageHomeMarker.parentNode.insertBefore(stage, stageHomeMarker);
      stageHomeMarker.parentNode.removeChild(stageHomeMarker);
    }
  }

  if (isSmallMobile) {
    enableFallback();
    if (enterBtn) {
      enterBtn.addEventListener('click', () => {
        stage.classList.remove('is-fallback');
        portalStage(true);
        isExpanded = true;
        stage.classList.add('is-expanded');
        document.body.classList.add('studio-3d-open');
        document.body.style.overflow = 'hidden';
        if (!studioStarted) startThreeScene();
        else if (setExpandedFn) setExpandedFn(true);
        else if (onResizeFn) onResizeFn();
      });
    }
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        if (setExpandedFn) setExpandedFn(false);
        else {
          isExpanded = false;
          stage.classList.remove('is-expanded');
          portalStage(false);
          document.body.classList.remove('studio-3d-open');
          document.body.style.overflow = '';
        }
        enableFallback();
      });
    }
    return;
  }

  startThreeScene();

  function startThreeScene() {
    if (studioStarted) return;
    studioStarted = true;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = canvasWrap.clientWidth || 640;
    const height = canvasWrap.clientHeight || 480;

    // 1. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    const mobileDprCap = window.matchMedia('(max-width: 767px)').matches ? 1.5 : 2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, mobileDprCap));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvasWrap.innerHTML = '';
    canvasWrap.appendChild(renderer.domElement);

    // 2. Scene, Fog & Studio Environment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.036);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3. Camera & Controls (telephoto 35deg FOV on desktop, widened gracefully on narrow/portrait screens)
    const initAspect = width / Math.max(1, height);
    const computeResponsiveFov = (aspect) => {
      if (aspect < 0.72) return 54;
      if (aspect < 0.95) return 46;
      if (aspect < 1.2) return 40;
      return 35;
    };
    const camera = new THREE.PerspectiveCamera(computeResponsiveFov(initAspect), initAspect, 0.1, 60);
    camera.position.copy(CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // Enabled in expanded studio mode so page scroll stays smooth
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minAzimuthAngle = -Math.PI * 0.28;
    controls.maxAzimuthAngle = Math.PI * 0.28;
    controls.minDistance = 2.1;
    controls.maxDistance = 7.4;
    controls.target.copy(CAMERA_PRESETS.overview.target);
    controls.update();

    // 4. Lighting Rig (Cinematic warm amber key + cool navy fill + rim)
    scene.add(new THREE.HemisphereLight(0x475e8a, 0x111827, 0.72));

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.9);
    keyLight.position.set(4.2, 5.8, 4.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -4.8;
      keyLight.shadow.camera.right = 4.8;
      keyLight.shadow.camera.top = 4.8;
      keyLight.shadow.camera.bottom = -2;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Cool architectural rim light from left rear
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.95);
    rimLight.position.set(-4.8, 3.6, -1.6);
    scene.add(rimLight);

    // Warm amber desk bias light
    const deskLampLight = new THREE.PointLight(0xf59e0b, 3.1, 6.8, 2);
    deskLampLight.position.set(-1.32, 1.44, -0.44);
    scene.add(deskLampLight);

    // Portrait gallery spotlight
    const portraitLight = new THREE.SpotLight(0xffe8c2, 6.4, 6.5, Math.PI / 5, 0.55, 2);
    portraitLight.position.set(2.18, 3.2, -0.68);
    portraitLight.target.position.set(2.18, 2.02, -1.82);
    scene.add(portraitLight);
    scene.add(portraitLight.target);

    // 5. Materials Palette
    const floorMat = new THREE.MeshStandardMaterial({
      map: createFloorTexture(),
      roughness: 0.72,
      metalness: 0.08,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x0c1322,
      roughness: 0.88,
      metalness: 0.05,
    });
    const slatMat = new THREE.MeshStandardMaterial({
      color: 0x261d17,
      roughness: 0.68,
      metalness: 0.1,
    });
    const deskWoodMat = new THREE.MeshStandardMaterial({
      map: createWoodTexture('#2e2118', '#1a120d'),
      roughness: 0.48,
      metalness: 0.05,
    });
    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1f2735,
      roughness: 0.3,
      metalness: 0.85,
    });
    const matteDarkMat = new THREE.MeshStandardMaterial({
      color: 0x11151d,
      roughness: 0.65,
      metalness: 0.25,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd99b26,
      roughness: 0.28,
      metalness: 0.9,
    });
    const amberGlowMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    // 6. Architectural Room Shell
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 16), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.8, 0.16), wallMat);
    backWall.position.set(0.3, 2.4, -1.96);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Baseboard trim
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 0.2), matteDarkMat);
    baseboard.position.set(0.3, 0.06, -1.92);
    scene.add(baseboard);

    // Left acoustic vertical walnut slats
    const slatGeo = new THREE.BoxGeometry(0.08, 4.4, 0.07);
    const slatCount = 16;
    const slatInst = new THREE.InstancedMesh(slatGeo, slatMat, slatCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i++) {
      dummy.position.set(-2.35 + i * 0.2, 2.26, -1.84);
      dummy.updateMatrix();
      slatInst.setMatrixAt(i, dummy.matrix);
    }
    slatInst.receiveShadow = true;
    scene.add(slatInst);

    // Subtle amber LED cove strip along upper back wall
    const topLedStrip = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.028, 0.028), amberGlowMat);
    topLedStrip.position.set(0.35, 3.85, -1.85);
    scene.add(topLedStrip);

    // Floating shelf left of portrait
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.055, 0.28), deskWoodMat);
    shelf.position.set(-0.55, 2.45, -1.74);
    shelf.castShadow = true;
    shelf.receiveShadow = true;
    scene.add(shelf);

    // Minimal decorative books on shelf
    const bookColors = [0x1e293b, 0x334155, 0xb45309, 0x0f766e, 0x1f2937];
    bookColors.forEach((col, i) => {
      const bh = 0.24 + (i % 2) * 0.06;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, bh, 0.19),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.78 })
      );
      book.position.set(-1.12 + i * 0.07, 2.478 + bh / 2, -1.74);
      book.castShadow = true;
      scene.add(book);
    });

    // Subtle warm rug beneath workstation
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.015, 2.7),
      new THREE.MeshStandardMaterial({ color: 0x141a26, roughness: 0.96, metalness: 0 })
    );
    rug.position.set(0.05, 0.008, -0.35);
    rug.receiveShadow = true;
    scene.add(rug);

    // 7. Standing Workstation Desk (wider, cleaner executive proportions)
    const deskGroup = new THREE.Group();
    const deskTopY = 0.86;
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.075, 1.32), deskWoodMat);
    deskTop.position.set(0, deskTopY - 0.0375, -0.58);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    // Dual brushed-steel T-legs with feet
    [-1.42, 1.42].forEach((x) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.08, deskTopY - 0.1, 0.08), brushedMetalMat);
      col.position.set(x, (deskTopY - 0.1) / 2 + 0.04, -0.58);
      col.castShadow = true;
      deskGroup.add(col);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.96), brushedMetalMat);
      foot.position.set(x, 0.02, -0.58);
      foot.castShadow = true;
      foot.receiveShadow = true;
      deskGroup.add(foot);
    });

    // Under-desk cable bar + warm amber rear bias glow
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.05, 0.06), matteDarkMat);
    beam.position.set(0, deskTopY - 0.11, -0.92);
    deskGroup.add(beam);

    const underGlow = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.014, 0.014), amberGlowMat);
    underGlow.position.set(0, deskTopY - 0.085, -1.22);
    deskGroup.add(underGlow);

    scene.add(deskGroup);

    // 8. Triple Monitors displaying ACTUAL project screenshots on grounded steel arm
    const clickableMeshes = [];
    const monitorStandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.04, 24), brushedMetalMat);
    monitorStandBase.position.set(0, deskTopY + 0.02, -1.08);
    scene.add(monitorStandBase);

    const monitorArmPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 16), brushedMetalMat);
    monitorArmPost.position.set(0, deskTopY + 0.31, -1.08);
    scene.add(monitorArmPost);

    // Horizontal steel crossbar uniting the three monitors visually
    const monitorCrossbar = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.042, 0.042), brushedMetalMat);
    monitorCrossbar.position.set(0, deskTopY + 0.51, -1.02);
    scene.add(monitorCrossbar);

    // Center Monitor — PUNJ-AFG Connect
    const centerTex = createImageScreenTexture(STUDIO_PROJECTS.center.image, 768, 440, true, 'PUNJ-AFG Connect');
    const centerMon = buildMonitorGroup(1.18, 0.66, centerTex, 'center', brushedMetalMat, matteDarkMat);
    centerMon.group.position.set(0, deskTopY + 0.56, -0.96);
    scene.add(centerMon.group);
    clickableMeshes.push(centerMon.clickable);

    // Left Angled Monitor — Statistics & Analytics Dashboard
    const leftTex = createImageScreenTexture(STUDIO_PROJECTS.left.image, 640, 400, true, 'Analytics');
    const leftMon = buildMonitorGroup(0.86, 0.54, leftTex, 'left', brushedMetalMat, matteDarkMat);
    leftMon.group.position.set(-1.05, deskTopY + 0.51, -0.76);
    leftMon.group.rotation.y = 0.42;
    scene.add(leftMon.group);
    clickableMeshes.push(leftMon.clickable);

    // Right Angled Monitor — Gemstone Online Store
    const rightTex = createImageScreenTexture(STUDIO_PROJECTS.right.image, 640, 400, false, 'Gemstone Store');
    const rightMon = buildMonitorGroup(0.86, 0.54, rightTex, 'right', brushedMetalMat, matteDarkMat);
    rightMon.group.position.set(1.05, deskTopY + 0.51, -0.76);
    rightMon.group.rotation.y = -0.42;
    scene.add(rightMon.group);
    clickableMeshes.push(rightMon.clickable);

    // 9. Desk Accessories (flush on deskTopY)
    const deskMat = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.008, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.92 })
    );
    deskMat.position.set(0, deskTopY + 0.004, -0.25);
    deskMat.receiveShadow = true;
    scene.add(deskMat);

    // Keyboard chassis + amber accent esc/enter bar
    const kbGroup = new THREE.Group();
    const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.19), matteDarkMat);
    kbBody.position.y = 0.011;
    kbBody.castShadow = true;
    kbGroup.add(kbBody);

    const keyPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.012, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x222938, roughness: 0.58 })
    );
    keyPlate.position.y = 0.025;
    kbGroup.add(keyPlate);

    const escKey = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.016, 0.028), amberGlowMat);
    escKey.position.set(-0.23, 0.028, -0.05);
    kbGroup.add(escKey);

    kbGroup.position.set(-0.04, deskTopY + 0.008, -0.22);
    scene.add(kbGroup);

    // Wireless mouse
    const mouse = new THREE.Mesh(
      new THREE.SphereGeometry(0.046, 18, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.42, metalness: 0.2 })
    );
    mouse.scale.set(0.85, 0.45, 1.3);
    mouse.position.set(0.4, deskTopY + 0.019, -0.21);
    mouse.castShadow = true;
    scene.add(mouse);

    // Architect Desk Lamp (left side)
    const lampGroup = new THREE.Group();
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.025, 24), brassMat);
    lampBase.position.y = 0.0125;
    lampGroup.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 12), matteDarkMat);
    lampStem.position.set(0, 0.26, 0);
    lampStem.rotation.z = -0.14;
    lampGroup.add(lampStem);

    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 12), matteDarkMat);
    lampArm.position.set(0.14, 0.56, 0.04);
    lampArm.rotation.z = -1.12;
    lampGroup.add(lampArm);

    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 24, 1, true), matteDarkMat);
    lampShade.position.set(0.26, 0.59, 0.06);
    lampShade.rotation.z = 0.3;
    lampShade.material.side = THREE.DoubleSide;
    lampGroup.add(lampShade);

    const lampBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    lampBulb.position.set(0.27, 0.55, 0.06);
    lampGroup.add(lampBulb);

    // Positioned cleanly on left edge of desk so Analytics monitor stays unobstructed
    lampGroup.position.set(-1.48, deskTopY, -0.46);
    scene.add(lampGroup);

    // Ceramic coffee mug (right side, keeps Gemstone monitor clear)
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.048, 0.115, 20),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.45 })
    );
    mug.position.set(0.96, deskTopY + 0.0575, -0.18);
    mug.castShadow = true;
    scene.add(mug);

    // Workstation PC Tower placed cleanly beside desk on floor pedestal (zero monitor occlusion)
    const pcGroup = new THREE.Group();
    const pcStand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.62), brushedMetalMat);
    pcStand.position.y = 0.02;
    pcStand.receiveShadow = true;
    pcGroup.add(pcStand);

    const pcBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.54), matteDarkMat);
    pcBody.position.y = 0.35;
    pcBody.castShadow = true;
    pcBody.receiveShadow = true;
    pcGroup.add(pcBody);

    const pcRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 12, 24), amberGlowMat);
    pcRing1.position.set(0, 0.46, 0.275);
    pcGroup.add(pcRing1);

    const pcRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.008, 12, 24), amberGlowMat);
    pcRing2.position.set(0, 0.28, 0.275);
    pcGroup.add(pcRing2);

    pcGroup.position.set(1.92, 0, -0.72);
    scene.add(pcGroup);

    // Ergonomic Studio Chair with backrest (offset left-front so desk & monitors stay wide open)
    const chairGroup = new THREE.Group();
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.52), matteDarkMat);
    chairSeat.position.y = 0.46;
    chairSeat.castShadow = true;
    chairGroup.add(chairSeat);

    const chairBackSpine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.04), brushedMetalMat);
    chairBackSpine.position.set(0, 0.64, 0.24);
    chairGroup.add(chairBackSpine);

    const chairBackrest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.07), matteDarkMat);
    chairBackrest.position.set(0, 0.82, 0.24);
    chairBackrest.rotation.x = 0.08;
    chairBackrest.castShadow = true;
    chairGroup.add(chairBackrest);

    [-0.29, 0.29].forEach((ax) => {
      const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.04), brushedMetalMat);
      armPost.position.set(ax, 0.56, 0.04);
      chairGroup.add(armPost);
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.28), matteDarkMat);
      armPad.position.set(ax, 0.67, 0.04);
      chairGroup.add(armPad);
    });

    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.4, 16), brushedMetalMat);
    chairStem.position.y = 0.24;
    chairGroup.add(chairStem);

    const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 5), brushedMetalMat);
    chairBase.position.y = 0.05;
    chairGroup.add(chairBase);

    chairGroup.position.set(-0.38, 0, 0.72);
    chairGroup.rotation.y = 0.36;
    scene.add(chairGroup);

    // Architectural Potted Plant (far right framing corner, clear of portrait sightline)
    const plantGroup = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.17, 0.44, 24),
      new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.78 })
    );
    pot.position.y = 0.22;
    pot.castShadow = true;
    plantGroup.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.03, 20),
      new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 1 })
    );
    soil.position.y = 0.43;
    plantGroup.add(soil);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.038, 0.92, 12),
      new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.92 })
    );
    trunk.position.y = 0.85;
    plantGroup.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2a4f3f, roughness: 0.68 });
    const leafGeo = new THREE.DodecahedronGeometry(0.2, 0);
    const crownOffsets = [
      [0, 1.38, 0, 1.1],
      [0.18, 1.18, 0.12, 0.8],
      [-0.17, 1.24, -0.09, 0.82],
      [0.1, 1.48, -0.14, 0.7],
      [-0.12, 1.08, 0.16, 0.62],
    ];
    crownOffsets.forEach(([x, y, z, s]) => {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(x, y, z);
      leaf.scale.set(s, s * 0.85, s);
      leaf.castShadow = true;
      plantGroup.add(leaf);
    });
    plantGroup.position.set(2.96, 0, -1.25);
    plantGroup.scale.setScalar(0.92);
    scene.add(plantGroup);

    // 10. Framed REAL Portrait of Bacha Hussain on Back Wall (prominent gallery focal point)
    const portraitGroup = new THREE.Group();
    const pW = 1.14;
    const pH = 1.46;
    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(pW + 0.14, pH + 0.14, 0.07), brassMat);
    frameOuter.castShadow = true;
    portraitGroup.add(frameOuter);

    const frameMatte = new THREE.Mesh(
      new THREE.BoxGeometry(pW + 0.06, pH + 0.06, 0.075),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
    );
    portraitGroup.add(frameMatte);

    const portraitTex = createImageScreenTexture(STUDIO_PROJECTS.portrait.image, 640, 820, true, 'Bacha Hussain');
    const portraitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(pW, pH),
      new THREE.MeshBasicMaterial({ map: portraitTex })
    );
    portraitPlane.position.z = 0.042;
    portraitPlane.userData.interactiveKey = 'portrait';
    portraitGroup.add(portraitPlane);
    clickableMeshes.push(portraitPlane);

    // Small museum gallery picture light above portrait
    const picLightBar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.032, 0.045), brassMat);
    picLightBar.position.set(0, pH / 2 + 0.22, 0.14);
    portraitGroup.add(picLightBar);

    const picLightGlow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.02), amberGlowMat);
    picLightGlow.position.set(0, pH / 2 + 0.2, 0.14);
    portraitGroup.add(picLightGlow);

    portraitGroup.position.set(2.18, 2.02, -1.82);
    scene.add(portraitGroup);

    // 11. Floating Glass Code Editor Display (grounded visually in left architectural wing)
    const codeTex = createCodeEditorTexture();
    const codeGroup = new THREE.Group();
    const codeBackplate = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.92, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x0b101b, roughness: 0.4, metalness: 0.55 })
    );
    codeBackplate.position.z = -0.014;
    codeGroup.add(codeBackplate);

    const codePanelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.34, 0.88),
      new THREE.MeshBasicMaterial({ map: codeTex, transparent: true })
    );
    codePanelMesh.userData.interactiveKey = 'code';
    codeGroup.add(codePanelMesh);
    codeGroup.position.set(-2.15, 1.92, -0.72);
    codeGroup.rotation.y = 0.36;
    scene.add(codeGroup);
    const codePanel = codeGroup;
    clickableMeshes.push(codePanelMesh);

    // 12. Quiet Ambient Dust Particles
    const particleCount = 70;
    const pGeom = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pPositions[i] = (Math.random() - 0.5) * 7.2;
      pPositions[i + 1] = 0.5 + Math.random() * 3.1;
      pPositions[i + 2] = -1.6 + Math.random() * 3.8;
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xfbbf24,
      size: 0.026,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);

    // 13. Keep desk & monitors free of overlapping floating text labels
    const hotspotEls = [];
    if (hotspotsWrap) {
      hotspotsWrap.innerHTML = '';
    }

    // 14. Info Card Inspection, Section Navigation & Smooth Camera Tweening
    let camTween = null;
    let activeKey = null;
    let currentPreset = 'overview';

    function navigateToSection(selector) {
      const targetEl = document.querySelector(selector);
      closeInfoCard();
      if (isExpanded) {
        setExpandedMode(false);
        if (isSmallMobile) enableFallback();
      }
      if (targetEl) {
        window.setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }

    function openInfoCard(key) {
      const data = STUDIO_PROJECTS[key];
      if (!data || !infoCard) return;
      activeKey = key;
      const isProject = key === 'center' || key === 'left' || key === 'right';
      if (infoProjectTabsWrap) {
        infoProjectTabsWrap.hidden = !isProject;
        if (isProject) {
          infoProjectTabs.forEach((tab) => {
            const active = tab.getAttribute('data-project') === key;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
          });
        }
      }
      infoKicker.textContent = data.kicker;
      infoTitle.textContent = data.title;
      if (data.isCode) {
        if (infoThumb) infoThumb.hidden = true;
        if (infoCodeBlock) infoCodeBlock.hidden = false;
      } else {
        if (infoCodeBlock) infoCodeBlock.hidden = true;
        if (infoThumb) {
          infoThumb.hidden = false;
          infoThumb.src = data.image;
          infoThumb.alt = data.title;
          infoThumb.classList.toggle('is-portrait', key === 'portrait');
        }
      }
      infoDesc.textContent = data.desc;
      infoTech.textContent = data.tech;
      infoPrimaryLink.href = data.liveUrl;
      infoPrimaryLink.textContent = data.ctaLabel || 'Live Project';
      if (data.isAnchor) {
        infoPrimaryLink.removeAttribute('target');
        infoPrimaryLink.removeAttribute('rel');
      } else {
        infoPrimaryLink.setAttribute('target', '_blank');
        infoPrimaryLink.setAttribute('rel', 'noopener noreferrer');
      }
      infoCard.classList.add('is-open');
      stage.classList.add('has-info-open');
      document.body.classList.add('hero-info-open');
    }

    function closeInfoCard() {
      activeKey = null;
      if (infoCard) infoCard.classList.remove('is-open');
      stage.classList.remove('has-info-open');
      document.body.classList.remove('hero-info-open');
    }

    function flyToPreset(presetName) {
      const preset = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.overview;
      currentPreset = CAMERA_PRESETS[presetName] ? presetName : 'overview';
      stage.classList.toggle('is-zoomed', currentPreset !== 'overview');
      camButtons.forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-cam') === currentPreset);
      });
      if (prefersReducedMotion || isSoftwareGl) {
        camera.position.copy(preset.pos);
        controls.target.copy(preset.target);
        controls.update();
        camTween = null;
        return;
      }
      camTween = {
        startPos: camera.position.clone(),
        endPos: preset.pos.clone(),
        startTarget: controls.target.clone(),
        endTarget: preset.target.clone(),
        elapsed: 0,
        duration: 0.85,
      };
    }

    function resetToOverview() {
      closeInfoCard();
      flyToPreset('overview');
    }

    function selectInteractiveItem(key) {
      if (key === 'center' || key === 'left' || key === 'right') flyToPreset('projects');
      else if (key === 'portrait') flyToPreset('portrait');
      else if (key === 'code') flyToPreset('code');
      openInfoCard(key);
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        resetToOverview();
      });
    }

    if (infoAllProjectsLink) {
      infoAllProjectsLink.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigateToSection('#portfolio');
      });
    }

    if (infoPrimaryLink) {
      infoPrimaryLink.addEventListener('click', (e) => {
        const href = infoPrimaryLink.getAttribute('href') || '';
        if (href.startsWith('#')) {
          e.preventDefault();
          e.stopPropagation();
          navigateToSection(href);
        }
      });
    }

    infoProjectTabs.forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        const projectKey = tab.getAttribute('data-project');
        if (projectKey) openInfoCard(projectKey);
      });
    });

    if (infoCloseBtn) {
      infoCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeInfoCard();
      });
    }

    camButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-cam');
        flyToPreset(preset);
        if (preset === 'overview') closeInfoCard();
        else if (preset === 'projects') openInfoCard(activeKey === 'left' || activeKey === 'right' ? activeKey : 'center');
        else if (preset === 'portrait') openInfoCard('portrait');
        else if (preset === 'code') openInfoCard('code');
      });
    });

    // Raycasting for direct clicks on 3D monitors, portrait, and floating code panel
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0, downY = 0;

    renderer.domElement.addEventListener('pointerdown', (e) => {
      downX = e.clientX;
      downY = e.clientY;
    });

    renderer.domElement.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // ignore drags
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.interactiveKey) {
        selectInteractiveItem(hits[0].object.userData.interactiveKey);
      }
    });

    renderer.domElement.addEventListener('pointermove', (e) => {
      if (isSoftwareGl) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      canvasWrap.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    });

    // Cancel camera tween if user manually drags; show Zoom Out when zoomed closer
    controls.addEventListener('start', () => {
      camTween = null;
    });
    const overviewDist = CAMERA_PRESETS.overview.pos.distanceTo(CAMERA_PRESETS.overview.target);
    controls.addEventListener('change', () => {
      const dist = camera.position.distanceTo(controls.target);
      if (currentPreset === 'overview' && dist < overviewDist - 1.1) {
        stage.classList.add('is-zoomed');
      } else if (currentPreset === 'overview' && dist >= overviewDist - 0.6) {
        stage.classList.remove('is-zoomed');
      }
    });

    // Expanded 3D Studio mode ("Enter 3D Studio") — portaled to body so ← Back is always visible
    function setExpandedMode(expand) {
      isExpanded = expand;
      if (expand) stage.classList.remove('is-fallback');
      portalStage(expand);
      stage.classList.toggle('is-expanded', expand);
      document.body.classList.toggle('studio-3d-open', expand);
      controls.enableZoom = expand;
      document.body.style.overflow = expand ? 'hidden' : '';
      handleResize();
      if (expand) {
        if (!isVisible) {
          isVisible = true;
          clock.getDelta();
          tick();
        }
        flyToPreset('overview');
      }
    }
    setExpandedFn = setExpandedMode;

    if (!isSmallMobile) {
      if (enterBtn) {
        enterBtn.addEventListener('click', () => setExpandedMode(true));
      }
      if (exitBtn) {
        exitBtn.addEventListener('click', () => setExpandedMode(false));
      }
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (infoCard && infoCard.classList.contains('is-open')) closeInfoCard();
        else if (isExpanded) {
          setExpandedMode(false);
          if (isSmallMobile) enableFallback();
        }
      }
    });

    // Sync with existing Scene Settings popover 3D Motion switch
    let motionEnabled = !prefersReducedMotion;
    window.addEventListener('studio-motion-toggle', (e) => {
      motionEnabled = !!(e.detail && e.detail.enabled);
    });

    // Resize handler
    function handleResize() {
      const w = canvasWrap.clientWidth || 640;
      const h = canvasWrap.clientHeight || 480;
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.fov = computeResponsiveFov(aspect);
      camera.updateProjectionMatrix();
      const dprCap = window.matchMedia('(max-width: 767px)').matches ? 1.5 : 2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(w, h);
    }
    onResizeFn = handleResize;
    window.addEventListener('resize', handleResize);

    // Project 3D hotspot coordinates onto viewport overlay (progressive disclosure: 3 primary initially)
    const projVec = new THREE.Vector3();
    function updateHotspots() {
      if (hotspotEls.length === 0) return;
      const w = canvasWrap.clientWidth;
      const h = canvasWrap.clientHeight;
      hotspotEls.forEach((item) => {
        const allowed = item.tier === 'primary'
          ? (currentPreset === 'overview' || item.key === 'center' && currentPreset === 'projects' || item.key === 'portrait' && currentPreset === 'portrait' || item.key === 'code' && currentPreset === 'code')
          : currentPreset === 'projects';
        if (!allowed) {
          item.el.classList.remove('is-visible');
          return;
        }
        projVec.copy(item.pos);
        if (item.key === 'code') projVec.y += codePanel.position.y - 1.92;
        projVec.project(camera);
        const visible = projVec.z >= -1 && projVec.z <= 1 && Math.abs(projVec.x) <= 0.92 && Math.abs(projVec.y) <= 0.88;
        if (visible) {
          const sx = Math.max(56, Math.min(w - 56, (projVec.x * 0.5 + 0.5) * w));
          const sy = Math.max(54, Math.min(h - 68, (-projVec.y * 0.5 + 0.5) * h));
          item.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%)`;
          item.el.classList.add('is-visible');
        } else {
          item.el.classList.remove('is-visible');
        }
      });
    }

    // 15. Animation Loop with IntersectionObserver pause & software-WebGL pacing
    let isVisible = true;
    let rafId = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb) {
      const gl = renderer.getContext();
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            rafId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            rafId = window.setTimeout(cb, 80);
          }
        };
        rafId = window.setTimeout(poll, 5);
      } else {
        rafId = window.setTimeout(cb, 120);
      }
    }

    function tick() {
      if (!isVisible && !isExpanded) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (camTween) {
        camTween.elapsed += delta;
        const p = Math.min(camTween.elapsed / camTween.duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        camera.position.lerpVectors(camTween.startPos, camTween.endPos, eased);
        controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, eased);
        if (p >= 1) camTween = null;
      }

      if (motionEnabled) {
        codePanel.position.y = 1.92 + Math.sin(t * 1.1) * 0.032;
        particles.rotation.y = t * 0.025;
        deskLampLight.intensity = 3.05 + Math.sin(t * 1.5) * 0.1;
      }

      controls.update();
      renderer.render(scene, camera);
      updateHotspots();

      if (loader && !loader.classList.contains('is-hidden')) {
        loader.classList.add('is-hidden');
      }

      if (isSoftwareGl) afterDraw(tick);
      else rafId = window.requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0].isIntersecting;
        if (nowVisible && !isVisible) {
          isVisible = true;
          clock.getDelta();
          tick();
        } else if (!nowVisible && !isExpanded) {
          isVisible = false;
          if (rafId) {
            cancelAnimationFrame(rafId);
            clearTimeout(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(stage);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isVisible = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          clearTimeout(rafId);
          rafId = 0;
        }
      } else if (!isVisible) {
        isVisible = true;
        clock.getDelta();
        tick();
      }
    });

    // Clean start
    tick();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroStudio);
} else {
  initHeroStudio();
}
