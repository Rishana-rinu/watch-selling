/**
 * Seiko SRPH89K1 "Antigravity Exploded Assembly" WebGL Animation
 * Built with Three.js and GSAP
 */

// Scene Variables
let scene, camera, renderer, controls;
let watchParts = [];
let isAssembled = false;
let floatSpeed = 1.0;
let time = 0;

// Exploded configuration values (maximum offsets)
const floatOffsets = {
    glass: { x: 0, y: 0, z: 6, rx: 0.2, ry: 0.5, rz: 0.1 },
    bezel: { x: 0, y: 0, z: 4, rx: 0.1, ry: -0.3, rz: 0 },
    hands: { x: 0, y: 0, z: 2.5, rx: 0, ry: 0, rz: 1.5 },
    dial: { x: 0, y: 0, z: 1, rx: 0.05, ry: 0.1, rz: -0.2 },
    gears: [
        { x: -1.2, y: 0.8, z: -1, rx: 0.5, ry: 0.8, rz: 2.0 },
        { x: 1.0, y: -0.6, z: -1.5, rx: -0.4, ry: 0.6, rz: -1.5 },
        { x: 0.2, y: 1.2, z: -2, rx: 0.8, ry: -0.5, rz: 0.9 },
        { x: -0.8, y: -1.0, z: -2.5, rx: -0.6, ry: -0.6, rz: 3.0 }
    ],
    case: { x: 0, y: 0, z: -0.5, rx: -0.05, ry: -0.05, rz: 0.1 },
    strapTop: { x: 0, y: 4, z: -2, rx: 0.4, ry: 0, rz: 0 },
    strapBottom: { x: 0, y: -4, z: -2, rx: -0.4, ry: 0, rz: 0 }
};

// Initialize the 3D Experience
function init3D() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;

    // Create Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.04);

    // Create Camera
    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Create Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // Add Orbit Controls (disabled initially)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 4;
    controls.maxDistance = 15;
    controls.enabled = false; // Disable user control during intro loading

    // Setup Lights
    setupLighting();

    // Build Watch Components
    createWatch();

    // Handle Window Resize
    window.addEventListener('resize', onWindowResize);

    // Begin Animation Loop
    animate();

    // Start Mock Page Loading Progress
    simulateLoading();
}

// ==========================================================================
// Lighting Setup
// ==========================================================================
function setupLighting() {
    // Ambient fill
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    // Main studio light (cool key)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 5, 8);
    scene.add(keyLight);

    // Warm secondary fill
    const fillLight = new THREE.DirectionalLight(0x10b981, 0.8); // Emerald tinted fill
    fillLight.position.set(-5, -3, 2);
    scene.add(fillLight);

    // Ethereal Rim Light (Backlight pointing towards camera for silhouettes)
    const rimLight = new THREE.DirectionalLight(0xffffff, 3.0);
    rimLight.position.set(0, 0, -8);
    scene.add(rimLight);

    // Additional glowing point light in the center
    const glowLight = new THREE.PointLight(0x10b981, 0.5, 8);
    glowLight.position.set(0, 0, 0);
    scene.add(glowLight);
}

// ==========================================================================
// Procedural Watch Geometry Builders
// ==========================================================================
function createWatch() {
    // Material presets
    const brushedSteel = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.95,
        roughness: 0.25,
        bumpScale: 0.05
    });

    const polishedSteel = new THREE.MeshStandardMaterial({
        color: 0xdde2eb,
        metalness: 0.98,
        roughness: 0.08
    });

    const brassGold = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.9,
        roughness: 0.15
    });

    const darkSteel = new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.95,
        roughness: 0.3
    });

    // Sunburst Green Dial Canvas Map
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = 512;
    dialCanvas.height = 512;
    const ctx = dialCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    grad.addColorStop(0, '#10b981');
    grad.addColorStop(0.3, '#0f766e');
    grad.addColorStop(0.7, '#064e3b');
    grad.addColorStop(1, '#022c22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Add radial metallic lines effect
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 360; i += 2) {
        const rad = (i * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(256, 256);
        ctx.lineTo(256 + Math.cos(rad) * 256, 256 + Math.sin(rad) * 256);
        ctx.stroke();
    }

    const dialTexture = new THREE.CanvasTexture(dialCanvas);

    const dialMaterial = new THREE.MeshStandardMaterial({
        map: dialTexture,
        metalness: 0.6,
        roughness: 0.15,
        bumpScale: 0.02
    });

    const crystalMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.28,
        metalness: 0.1,
        roughness: 0.01,
        transmission: 0.9,
        ior: 1.5,
        thickness: 0.5,
        depthWrite: false
    });

    // --- 1. STAINLESS STEEL CASE ---
    const caseGroup = new THREE.Group();
    
    // Main ring
    const caseRingGeo = new THREE.CylinderGeometry(2.1, 2.1, 0.6, 64, 1, true);
    const caseRing = new THREE.Mesh(caseRingGeo, brushedSteel);
    caseRing.rotation.x = Math.PI / 2;
    caseGroup.add(caseRing);
    
    // Bezel ring
    const bezelGeo = new THREE.TorusGeometry(2.05, 0.08, 16, 100);
    const bezel = new THREE.Mesh(bezelGeo, polishedSteel);
    bezel.position.z = 0.3;
    caseGroup.add(bezel);

    // Lugs (Top/Bottom attachments for strap)
    const lugGeo = new THREE.BoxGeometry(0.3, 0.7, 0.4);
    const lug1 = new THREE.Mesh(lugGeo, brushedSteel);
    lug1.position.set(-1.2, 2.1, -0.1);
    lug1.rotation.set(-0.2, 0, 0.3);
    
    const lug2 = lug1.clone();
    lug2.position.x = 1.2;
    lug2.rotation.z = -0.3;
    
    const lug3 = lug1.clone();
    lug3.position.y = -2.1;
    lug3.rotation.x = 0.2;
    lug3.rotation.z = -0.3;
    
    const lug4 = lug2.clone();
    lug4.position.y = -2.1;
    lug4.rotation.x = 0.2;
    lug4.rotation.z = 0.3;
    
    caseGroup.add(lug1, lug2, lug3, lug4);

    // Crown (Knob at 3 o'clock)
    const crownGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 24);
    const crown = new THREE.Mesh(crownGeo, polishedSteel);
    crown.rotation.z = Math.PI / 2;
    crown.position.set(2.2, 0, 0);
    
    const crownCapGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.05, 24);
    const crownCap = new THREE.Mesh(crownCapGeo, polishedSteel);
    crownCap.rotation.z = Math.PI / 2;
    crownCap.position.set(2.35, 0, 0);
    caseGroup.add(crown, crownCap);

    caseGroup.userData = { id: 'case', targetPos: new THREE.Vector3(0, 0, 0), targetRot: new THREE.Euler(0, 0, 0) };
    scene.add(caseGroup);
    watchParts.push(caseGroup);

    // --- 2. DEEP GREEN DIAL WITH HOUR MARKERS ---
    const dialGroup = new THREE.Group();
    
    // Dial face
    const dialFaceGeo = new THREE.CylinderGeometry(1.95, 1.95, 0.05, 64);
    const dialFace = new THREE.Mesh(dialFaceGeo, dialMaterial);
    dialFace.rotation.x = Math.PI / 2;
    dialGroup.add(dialFace);

    // Sticks/Hour Markers (Seiko radial style)
    for (let i = 0; i < 12; i++) {
        const markerGeo = new THREE.BoxGeometry(0.06, 0.25, 0.04);
        const marker = new THREE.Mesh(markerGeo, polishedSteel);
        const angle = (i * Math.PI) / 6;
        marker.position.x = Math.cos(angle) * 1.7;
        marker.position.y = Math.sin(angle) * 1.7;
        marker.position.z = 0.04;
        marker.rotation.z = angle + Math.PI / 2;
        dialGroup.add(marker);
    }
    
    // Tiny brand plate (Seiko placeholder shape)
    const logoPlateGeo = new THREE.BoxGeometry(0.4, 0.1, 0.02);
    const logoPlate = new THREE.Mesh(logoPlateGeo, polishedSteel);
    logoPlate.position.set(0, 0.9, 0.03);
    dialGroup.add(logoPlate);

    dialGroup.userData = { id: 'dial', targetPos: new THREE.Vector3(0, 0, 0.2), targetRot: new THREE.Euler(0, 0, 0) };
    scene.add(dialGroup);
    watchParts.push(dialGroup);

    // --- 3. ROTATING INTERNAL MOVEMENT GEARS ---
    // We will place multiple spinning gear sets that represent the automatic calibre
    const gearColors = [brassGold, polishedSteel, brassGold, darkSteel];
    const gearRadii = [0.8, 0.5, 1.1, 0.6];
    const gearThickness = 0.08;

    floatOffsets.gears.forEach((offset, idx) => {
        const gearGroup = new THREE.Group();
        const r = gearRadii[idx];
        
        // Inner wheel
        const innerGeo = new THREE.TorusGeometry(r - 0.1, 0.04, 8, 32);
        const inner = new THREE.Mesh(innerGeo, gearColors[idx]);
        gearGroup.add(inner);

        // Spokes
        const spokeGeo = new THREE.BoxGeometry(0.05, r * 2, gearThickness - 0.02);
        const spoke1 = new THREE.Mesh(spokeGeo, gearColors[idx]);
        const spoke2 = spoke1.clone();
        spoke2.rotation.z = Math.PI / 3;
        const spoke3 = spoke1.clone();
        spoke3.rotation.z = -Math.PI / 3;
        gearGroup.add(spoke1, spoke2, spoke3);

        // Gear Teeth
        const teethCount = Math.floor(r * 22);
        for (let t = 0; t < teethCount; t++) {
            const toothGeo = new THREE.BoxGeometry(0.06, 0.08, gearThickness);
            const tooth = new THREE.Mesh(toothGeo, gearColors[idx]);
            const angle = (t / teethCount) * Math.PI * 2;
            tooth.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
            tooth.rotation.z = angle;
            gearGroup.add(tooth);
        }

        // Central axis pivot
        const axisGeo = new THREE.CylinderGeometry(0.1, 0.1, gearThickness + 0.05, 16);
        const axis = new THREE.Mesh(axisGeo, polishedSteel);
        axis.rotation.x = Math.PI / 2;
        gearGroup.add(axis);

        // Set alignment targets nested behind dial
        const zOffset = -0.2 - (idx * 0.12);
        gearGroup.userData = { 
            id: `gear_${idx}`, 
            targetPos: new THREE.Vector3(0.3 * Math.cos(idx), 0.3 * Math.sin(idx), zOffset), 
            targetRot: new THREE.Euler(0, 0, idx * 0.5),
            spinDirection: idx % 2 === 0 ? 1 : -1,
            spinSpeed: 0.8 + (1.2 / r)
        };
        scene.add(gearGroup);
        watchParts.push(gearGroup);
    });

    // --- 4. WATCH HANDS ---
    const handsGroup = new THREE.Group();

    // Hour hand
    const hourHandGeo = new THREE.BoxGeometry(0.08, 0.9, 0.02);
    hourHandGeo.translate(0, 0.35, 0); // Offset pivot
    const hourHand = new THREE.Mesh(hourHandGeo, polishedSteel);
    hourHand.position.z = 0.03;
    hourHand.rotation.z = -Math.PI / 4; // Arbitrary starting position
    handsGroup.add(hourHand);

    // Minute hand
    const minHandGeo = new THREE.BoxGeometry(0.06, 1.4, 0.02);
    minHandGeo.translate(0, 0.6, 0);
    const minHand = new THREE.Mesh(minHandGeo, polishedSteel);
    minHand.position.z = 0.06;
    minHand.rotation.z = Math.PI / 3;
    handsGroup.add(minHand);

    // Seconds hand (Ultra-thin steel hand)
    const secHandGeo = new THREE.BoxGeometry(0.02, 1.6, 0.01);
    secHandGeo.translate(0, 0.65, 0);
    const secHand = new THREE.Mesh(secHandGeo, polishedSteel);
    secHand.position.z = 0.09;
    secHand.rotation.z = -Math.PI / 6;
    handsGroup.add(secHand);

    // Central cap
    const capGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16);
    const cap = new THREE.Mesh(capGeo, polishedSteel);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.1;
    handsGroup.add(cap);

    handsGroup.userData = { id: 'hands', targetPos: new THREE.Vector3(0, 0, 0.25), targetRot: new THREE.Euler(0, 0, 0) };
    scene.add(handsGroup);
    watchParts.push(handsGroup);

    // --- 5. CRYSTAL GLASS ---
    const glassGroup = new THREE.Group();
    const glassGeo = new THREE.CylinderGeometry(1.98, 1.98, 0.08, 64);
    const glassMesh = new THREE.Mesh(glassGeo, crystalMaterial);
    glassMesh.rotation.x = Math.PI / 2;
    glassGroup.add(glassMesh);

    glassGroup.userData = { id: 'glass', targetPos: new THREE.Vector3(0, 0, 0.4), targetRot: new THREE.Euler(0, 0, 0) };
    scene.add(glassGroup);
    watchParts.push(glassGroup);

    // --- 6. STRAP LINKS (TOP & BOTTOM) ---
    // Setup Top Strap Links
    const topStrapGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
        const linkGeo = new THREE.BoxGeometry(1.5, 0.6, 0.15);
        const link = new THREE.Mesh(linkGeo, brushedSteel);
        // Position links sequentially
        link.position.set(0, 0.6 * i + 2.3, -0.15 * i);
        // Slightly curve links
        link.rotation.x = 0.08 * i;
        topStrapGroup.add(link);
    }
    topStrapGroup.userData = { id: 'strapTop', targetPos: new THREE.Vector3(0, 0, 0), targetRot: new THREE.Euler(0, 0, 0) };
    scene.add(topStrapGroup);
    watchParts.push(topStrapGroup);

    // Setup Bottom Strap Links
    const bottomStrapGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
        const linkGeo = new THREE.BoxGeometry(1.5, 0.6, 0.15);
        const link = new THREE.Mesh(linkGeo, brushedSteel);
        link.position.set(0, -(0.6 * i + 2.3), -0.15 * i);
        link.rotation.x = -0.08 * i;
        bottomStrapGroup.add(link);
    }
    bottomStrapGroup.userData = { id: 'strapBottom', targetPos: new THREE.Vector3(0, 0, 0), targetRot: new THREE.Euler(0, 0, 0) };
    scene.add(bottomStrapGroup);
    watchParts.push(bottomStrapGroup);

    // INITIAL EXPLODED FLOATING STATE SETUP
    setExplodedPositions(100);
}

// ==========================================================================
// Explode / Assemble Layout Logic
// ==========================================================================
function setExplodedPositions(factor) {
    // factor is a value from 0 (fully assembled) to 100 (fully exploded)
    const ratio = factor / 100;
    floatSpeed = 0.2 + 0.8 * ratio; // Faster float when exploded, slower when snapped

    watchParts.forEach(part => {
        const id = part.userData.id;

        // Base Target Coordinates when completely snapped together (ratio = 0)
        const basePos = part.userData.targetPos;
        const baseRot = part.userData.targetRot;

        // Fetch Maximum Offset Values (ratio = 1)
        let maxOffsetPos = new THREE.Vector3();
        let maxOffsetRot = new THREE.Euler();

        if (id === 'glass') {
            maxOffsetPos.set(floatOffsets.glass.x, floatOffsets.glass.y, floatOffsets.glass.z);
            maxOffsetRot.set(floatOffsets.glass.rx, floatOffsets.glass.ry, floatOffsets.glass.rz);
        } else if (id === 'hands') {
            maxOffsetPos.set(floatOffsets.hands.x, floatOffsets.hands.y, floatOffsets.hands.z);
            maxOffsetRot.set(floatOffsets.hands.rx, floatOffsets.hands.ry, floatOffsets.hands.rz);
        } else if (id === 'dial') {
            maxOffsetPos.set(floatOffsets.dial.x, floatOffsets.dial.y, floatOffsets.dial.z);
            maxOffsetRot.set(floatOffsets.dial.rx, floatOffsets.dial.ry, floatOffsets.dial.rz);
        } else if (id.startsWith('gear_')) {
            const idx = parseInt(id.split('_')[1]);
            const gearOffset = floatOffsets.gears[idx];
            maxOffsetPos.set(gearOffset.x, gearOffset.y, gearOffset.z);
            maxOffsetRot.set(gearOffset.rx, gearOffset.ry, gearOffset.rz);
        } else if (id === 'case') {
            maxOffsetPos.set(floatOffsets.case.x, floatOffsets.case.y, floatOffsets.case.z);
            maxOffsetRot.set(floatOffsets.case.rx, floatOffsets.case.ry, floatOffsets.case.rz);
        } else if (id === 'strapTop') {
            maxOffsetPos.set(floatOffsets.strapTop.x, floatOffsets.strapTop.y, floatOffsets.strapTop.z);
            maxOffsetRot.set(floatOffsets.strapTop.rx, floatOffsets.strapTop.ry, floatOffsets.strapTop.rz);
        } else if (id === 'strapBottom') {
            maxOffsetPos.set(floatOffsets.strapBottom.x, floatOffsets.strapBottom.y, floatOffsets.strapBottom.z);
            maxOffsetRot.set(floatOffsets.strapBottom.rx, floatOffsets.strapBottom.ry, floatOffsets.strapBottom.rz);
        }

        // Linearly interpolate positions and rotations
        part.position.lerpVectors(basePos, maxOffsetPos, ratio);
        
        // Setup initial float pivot vectors (for zero-g weightless drift offset)
        part.userData.driftPos = part.position.clone();
        
        // Handle rotation mapping
        part.rotation.set(
            baseRot.x + (maxOffsetRot.x - baseRot.x) * ratio,
            baseRot.y + (maxOffsetRot.y - baseRot.y) * ratio,
            baseRot.z + (maxOffsetRot.z - baseRot.z) * ratio
        );
    });
}

// ==========================================================================
// Intro Magnetic Assembly Animation (via GSAP)
// ==========================================================================
function triggerMagneticAssembly() {
    isAssembled = true;

    // Reset controls input slider to 0 (assembled)
    const slider = document.getElementById('assemblySlider');
    if (slider) slider.value = 0;

    // Pulse loading progress bar glow before transition
    const progressBar = document.getElementById('progressBar');
    if (progressBar) {
        progressBar.style.boxShadow = '0 0 25px #fff, 0 0 50px var(--emerald-bright)';
    }

    // Delay visual transition slightly for cinema build-up
    setTimeout(() => {
        // Fade out Loading Screen overlay
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.opacity = '0';
            overlay.style.visibility = 'hidden';
        }

        // GSAP animate each component into exact assembled positions
        watchParts.forEach((part) => {
            const basePos = part.userData.targetPos;
            const baseRot = part.userData.targetRot;

            // Stop manual drift during magnetic snapping
            gsap.to(part.position, {
                x: basePos.x,
                y: basePos.y,
                z: basePos.z,
                duration: 2.2,
                ease: 'power3.out',
                onUpdate: () => {
                    // Update current drift baseline so drift resumes from target
                    part.userData.driftPos.copy(part.position);
                }
            });

            gsap.to(part.rotation, {
                x: baseRot.x,
                y: baseRot.y,
                z: baseRot.z,
                duration: 2.2,
                ease: 'power3.out'
            });
        });

        // Trigger Lens Flare Glint when assembly snaps shut
        gsap.delayedCall(1.8, () => {
            const flare = document.getElementById('lensFlare');
            if (flare) {
                gsap.timeline()
                    .to(flare, { opacity: 0.95, scale: 22, duration: 0.15, ease: 'power2.out' })
                    .to(flare, { opacity: 0, scale: 1, duration: 0.9, ease: 'power2.inOut' });
            }
        });

        // Animate Viewer Controls panel in after transition finishes
        gsap.delayedCall(2.2, () => {
            const controlsPanel = document.getElementById('viewerControls');
            if (controlsPanel) {
                controlsPanel.classList.add('active');
            }
            // Unlock camera orbit controls for interactive explore mode
            controls.enabled = true;
            floatSpeed = 0.18; // Make weightless float very subtle while inspecting assembled watch
        });

    }, 350);
}

// Explode components programmatically via UI Button/Slider
function animateExplosion(factor, duration = 1.0) {
    isAssembled = factor === 0;
    floatSpeed = 0.2 + 0.8 * (factor / 100);

    watchParts.forEach((part) => {
        const id = part.userData.id;
        const basePos = part.userData.targetPos;
        const baseRot = part.userData.targetRot;

        let maxOffsetPos = new THREE.Vector3();
        let maxOffsetRot = new THREE.Euler();

        if (id === 'glass') {
            maxOffsetPos.set(floatOffsets.glass.x, floatOffsets.glass.y, floatOffsets.glass.z);
            maxOffsetRot.set(floatOffsets.glass.rx, floatOffsets.glass.ry, floatOffsets.glass.rz);
        } else if (id === 'hands') {
            maxOffsetPos.set(floatOffsets.hands.x, floatOffsets.hands.y, floatOffsets.hands.z);
            maxOffsetRot.set(floatOffsets.hands.rx, floatOffsets.hands.ry, floatOffsets.hands.rz);
        } else if (id === 'dial') {
            maxOffsetPos.set(floatOffsets.dial.x, floatOffsets.dial.y, floatOffsets.dial.z);
            maxOffsetRot.set(floatOffsets.dial.rx, floatOffsets.dial.ry, floatOffsets.dial.rz);
        } else if (id.startsWith('gear_')) {
            const idx = parseInt(id.split('_')[1]);
            const gearOffset = floatOffsets.gears[idx];
            maxOffsetPos.set(gearOffset.x, gearOffset.y, gearOffset.z);
            maxOffsetRot.set(gearOffset.rx, gearOffset.ry, gearOffset.rz);
        } else if (id === 'case') {
            maxOffsetPos.set(floatOffsets.case.x, floatOffsets.case.y, floatOffsets.case.z);
            maxOffsetRot.set(floatOffsets.case.rx, floatOffsets.case.ry, floatOffsets.case.rz);
        } else if (id === 'strapTop') {
            maxOffsetPos.set(floatOffsets.strapTop.x, floatOffsets.strapTop.y, floatOffsets.strapTop.z);
            maxOffsetRot.set(floatOffsets.strapTop.rx, floatOffsets.strapTop.ry, floatOffsets.strapTop.rz);
        } else if (id === 'strapBottom') {
            maxOffsetPos.set(floatOffsets.strapBottom.x, floatOffsets.strapBottom.y, floatOffsets.strapBottom.z);
            maxOffsetRot.set(floatOffsets.strapBottom.rx, floatOffsets.strapBottom.ry, floatOffsets.strapBottom.rz);
        }

        const ratio = factor / 100;
        const targetX = basePos.x + (maxOffsetPos.x - basePos.x) * ratio;
        const targetY = basePos.y + (maxOffsetPos.y - basePos.y) * ratio;
        const targetZ = basePos.z + (maxOffsetPos.z - basePos.z) * ratio;

        const targetRX = baseRot.x + (maxOffsetRot.x - baseRot.x) * ratio;
        const targetRY = baseRot.y + (maxOffsetRot.y - baseRot.y) * ratio;
        const targetRZ = baseRot.z + (maxOffsetRot.z - baseRot.z) * ratio;

        gsap.to(part.position, {
            x: targetX,
            y: targetY,
            z: targetZ,
            duration: duration,
            ease: 'power2.out',
            onUpdate: () => {
                part.userData.driftPos.copy(part.position);
            }
        });

        gsap.to(part.rotation, {
            x: targetRX,
            y: targetRY,
            z: targetRZ,
            duration: duration,
            ease: 'power2.out'
        });
    });
}

// ==========================================================================
// Simulation Loading Progress Loop
// ==========================================================================
function simulateLoading() {
    let progress = 0;
    const progressText = document.getElementById('progressText');
    const progressBar = document.getElementById('progressBar');

    const interval = setInterval(() => {
        // Gradually speed up loading, simulate files fetch
        const increment = Math.floor(Math.random() * 8) + 4;
        progress = Math.min(100, progress + increment);

        if (progressText) progressText.innerText = `${progress}%`;
        if (progressBar) progressBar.style.width = `${progress}%`;

        if (progress >= 100) {
            clearInterval(interval);
            // Complete assembly sequence
            triggerMagneticAssembly();
        }
    }, 180);
}

// ==========================================================================
// Core Animation Loop (Weightless Drift & Rotating Gears)
// ==========================================================================
function animate() {
    requestAnimationFrame(animate);

    time += 0.005 * floatSpeed;

    // Apply anti-gravity zero-g drift simulation to components
    watchParts.forEach((part, index) => {
        const id = part.userData.id;
        
        // 1. Zero-G Slow drift translations (sine/cosine waves based on unique offsets)
        const driftOffset = index * 0.45;
        const waveX = Math.sin(time * 1.5 + driftOffset) * 0.06 * floatSpeed;
        const waveY = Math.cos(time * 1.2 + driftOffset) * 0.06 * floatSpeed;
        const waveZ = Math.sin(time * 0.8 + driftOffset) * 0.04 * floatSpeed;

        if (part.userData.driftPos) {
            part.position.x = part.userData.driftPos.x + waveX;
            part.position.y = part.userData.driftPos.y + waveY;
            part.position.z = part.userData.driftPos.z + waveZ;
        }

        // 2. Continuous rotating movement gears
        if (id.startsWith('gear_')) {
            const speed = part.userData.spinSpeed;
            const dir = part.userData.spinDirection;
            part.rotation.z += 0.008 * speed * dir;
        }

        // 3. Keep watch hands spinning (Calibre active ticking)
        if (id === 'hands' && isAssembled) {
            // Find child meshes (hands) and spin them
            // Hour hand [0], Minute hand [1], Seconds hand [2]
            const hourHand = part.children[0];
            const minHand = part.children[1];
            const secHand = part.children[2];

            const date = new Date();
            const h = date.getHours() % 12;
            const m = date.getMinutes();
            const s = date.getSeconds() + date.getMilliseconds() / 1000;

            if (hourHand) hourHand.rotation.z = -((h + m / 60) * Math.PI) / 6;
            if (minHand) minHand.rotation.z = -((m + s / 60) * Math.PI) / 30;
            if (secHand) secHand.rotation.z = -(s * Math.PI) / 30; // Sweep seconds movement
        }
    });

    // Slow ambient rotation of the entire watch scene when assembled
    if (isAssembled && controls.enabled) {
        controls.update();
    } else {
        // Cinematic camera sweep before user controls take over
        scene.rotation.y = Math.sin(time * 0.4) * 0.18;
        scene.rotation.x = Math.cos(time * 0.3) * 0.06;
    }

    renderer.render(scene, camera);
}

// Window resizing handler
function onWindowResize() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;

    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// Execute on script load
window.addEventListener('DOMContentLoaded', () => {
    init3D();
});
