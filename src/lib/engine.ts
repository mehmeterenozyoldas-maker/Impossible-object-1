import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type ToolMode = 'add' | 'delete' | 'depth';
export type ColorType = 'orange' | 'blue' | 'grey';

export interface BlockData {
  x: number;
  y: number;
  z: number;
  color: ColorType;
  isImpossible?: boolean;
}

const COLORS: Record<ColorType, number> = {
  orange: 0xD05C35,
  blue: 0x3D5A80,
  grey: 0x98A3A3,
};

export const PRESETS: BlockData[][] = [
  // 1. Penrose Triangle
  [
    // Orange Arm (+x)
    { x: -2, y: -2, z: -2, color: 'orange', isImpossible: true },
    { x: -1, y: -2, z: -2, color: 'orange', isImpossible: true },
    { x: 0, y: -2, z: -2, color: 'orange' },
    { x: 1, y: -2, z: -2, color: 'orange' },
    { x: 2, y: -2, z: -2, color: 'orange' },
    // Blue Arm (+y)
    { x: 2, y: -1, z: -2, color: 'blue' },
    { x: 2, y: 0, z: -2, color: 'blue' },
    { x: 2, y: 1, z: -2, color: 'blue' },
    { x: 2, y: 2, z: -2, color: 'blue' },
    // Grey Arm (+z)
    { x: 2, y: 2, z: -1, color: 'grey' },
    { x: 2, y: 2, z: 0, color: 'grey' },
    { x: 2, y: 2, z: 1, color: 'grey' },
    { x: 2, y: 2, z: 2, color: 'grey' },
  ],
  // 2. Interlocking Rings
  [
    // Ring 1 (Orange)
    // Bottom arm
    { x: -2, y: -3, z: -1, color: 'orange', isImpossible: true },
    { x: -1, y: -3, z: -1, color: 'orange', isImpossible: true },
    { x: 0, y: -3, z: -1, color: 'orange' },
    { x: 1, y: -3, z: -1, color: 'orange' },
    { x: 2, y: -3, z: -1, color: 'orange' },
    // Top arm
    { x: -2, y: 1, z: -1, color: 'orange' },
    { x: -1, y: 1, z: -1, color: 'orange' },
    { x: 0, y: 1, z: -1, color: 'orange' },
    { x: 1, y: 1, z: -1, color: 'orange' },
    { x: 2, y: 1, z: -1, color: 'orange' },
    // Left arm
    { x: -2, y: -2, z: -1, color: 'orange', isImpossible: true },
    { x: -2, y: -1, z: -1, color: 'orange', isImpossible: true },
    { x: -2, y: 0, z: -1, color: 'orange', isImpossible: true },
    // Right arm
    { x: 2, y: -2, z: -1, color: 'orange' },
    { x: 2, y: -1, z: -1, color: 'orange' },
    { x: 2, y: 0, z: -1, color: 'orange' },

    // Ring 2 (Blue)
    // Bottom arm
    { x: 0, y: -1, z: 0, color: 'blue' },
    { x: 0, y: -1, z: 1, color: 'blue' },
    { x: 0, y: -1, z: 2, color: 'blue' },
    { x: 0, y: -1, z: 3, color: 'blue' },
    { x: 0, y: -1, z: 4, color: 'blue' },
    // Top arm
    { x: 0, y: 3, z: 0, color: 'blue' },
    { x: 0, y: 3, z: 1, color: 'blue' },
    { x: 0, y: 3, z: 2, color: 'blue' },
    { x: 0, y: 3, z: 3, color: 'blue' },
    { x: 0, y: 3, z: 4, color: 'blue' },
    // Left arm
    { x: 0, y: 0, z: 4, color: 'blue' },
    { x: 0, y: 1, z: 4, color: 'blue' },
    { x: 0, y: 2, z: 4, color: 'blue' },
    // Right arm
    { x: 0, y: 0, z: 0, color: 'blue' },
    { x: 0, y: 1, z: 0, color: 'blue' },
    { x: 0, y: 2, z: 0, color: 'blue' },
  ],
  // 3. Impossible Loop
  [
    // Path 1 (+y)
    { x: -2, y: -2, z: -2, color: 'grey', isImpossible: true },
    { x: -2, y: -1, z: -2, color: 'grey', isImpossible: true },
    { x: -2, y: 0, z: -2, color: 'grey', isImpossible: true },
    { x: -2, y: 1, z: -2, color: 'grey', isImpossible: true },
    { x: -2, y: 2, z: -2, color: 'grey', isImpossible: true },
    // Path 2 (+x)
    { x: -1, y: 2, z: -2, color: 'orange' },
    { x: 0, y: 2, z: -2, color: 'orange' },
    { x: 1, y: 2, z: -2, color: 'orange' },
    { x: 2, y: 2, z: -2, color: 'orange' },
    // Path 3 (+z)
    { x: 2, y: 2, z: -1, color: 'blue' },
    { x: 2, y: 2, z: 0, color: 'blue' },
    { x: 2, y: 2, z: 1, color: 'blue' },
    { x: 2, y: 2, z: 2, color: 'blue' },
  ]
];

export class Engine {
  container: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  
  mode: ToolMode = 'add';
  currentColor: ColorType = 'orange';

  blocks: THREE.Mesh[] = []; 
  
  gridHelper: THREE.GridHelper;
  rollOverMesh: THREE.Mesh;
  basePlane: THREE.Mesh;
  
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();
  
  isDragging = false;
  pointerDownPosition = new THREE.Vector2();

  animationFrameId: number | null = null;
  targetAngle = Math.PI / 4;
  currentAngle = Math.PI / 4;

  constructor(container: HTMLElement) {
    this.container = container;
    
    // Setup Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xe8e4db);

    // Setup Camera
    const aspect = container.clientWidth / container.clientHeight;
    const frustumSize = 25;
    this.camera = new THREE.OrthographicCamera(
      (frustumSize * aspect) / -2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      frustumSize / -2,
      -1000, 
      1000
    );

    // Setup Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.sortObjects = true;
    container.appendChild(this.renderer.domElement);

    // Setup Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableRotate = false; // Restrict rotation, handle via UI
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.mouseButtons = {
        LEFT: THREE.MOUSE.PAN,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN
    };
    this.controls.touches = {
        ONE: THREE.TOUCH.PAN,
        TWO: THREE.TOUCH.DOLLY_PAN
    };

    // Initialize camera position
    this.updateCameraPosition(this.currentAngle);
    this.controls.update();

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(10, 20, 10);
    this.scene.add(dirLight);
    
    const dirLight2 = new THREE.DirectionalLight(0xffffff, 0.3);
    dirLight2.position.set(-10, 20, -10);
    this.scene.add(dirLight2);

    // Grid
    this.gridHelper = new THREE.GridHelper(50, 50, 0xcccccc, 0xcccccc);
    this.scene.add(this.gridHelper);

    // Roll-over helper
    const rollOverGeo = new THREE.BoxGeometry(1, 1, 1);
    const rollOverMat = new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0.3, transparent: true, depthTest: false, depthWrite: false });
    this.rollOverMesh = new THREE.Mesh(rollOverGeo, rollOverMat);
    this.rollOverMesh.renderOrder = 1000;
    
    // Add outline to roll-over
    const rollOverEdgesGeo = new THREE.EdgesGeometry(rollOverGeo);
    const rollOverEdgesMat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2, depthTest: false, transparent: true, opacity: 0.5 });
    const rollOverEdges = new THREE.LineSegments(rollOverEdgesGeo, rollOverEdgesMat);
    this.rollOverMesh.add(rollOverEdges);
    
    this.scene.add(this.rollOverMesh);

    // Invisible plane for base intersection
    const planeGeo = new THREE.PlaneGeometry(50, 50);
    planeGeo.rotateX(-Math.PI / 2);
    this.basePlane = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ visible: false }));
    this.scene.add(this.basePlane);

    // Events
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('pointerleave', this.onPointerLeave);
    window.addEventListener('resize', this.onWindowResize);

    this.animate();
  }

  updateCameraPosition = (angle: number) => {
    const elevation = Math.asin(1 / Math.sqrt(3)); // ~35.264 degrees
    const target = this.controls ? this.controls.target : new THREE.Vector3();
    
    const R = 30; // Physical distance from target doesn't matter much for orthographic zoom, but matters for near/far planes
    const camX = target.x + R * Math.cos(elevation) * Math.sin(angle);
    const camY = target.y + R * Math.sin(elevation);
    const camZ = target.z + R * Math.cos(elevation) * Math.cos(angle);
    
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(target);
  }

  rotateCamera = () => {
    this.targetAngle += Math.PI / 2;
  }
  
  setMode = (mode: ToolMode) => {
    this.mode = mode;
    this.updateRollOverAppearance();
  }

  setColor = (color: ColorType) => {
    this.currentColor = color;
    this.updateRollOverAppearance();
  }

  updateRollOverAppearance = () => {
    const mat = this.rollOverMesh.material as THREE.MeshBasicMaterial;
    if (this.mode === 'add') {
      mat.color.setHex(COLORS[this.currentColor]);
      mat.opacity = 0.6;
    } else if (this.mode === 'delete') {
      mat.color.setHex(0xff0000);
      mat.opacity = 0.4;
    } else {
      mat.color.setHex(0x0000ff);
      mat.opacity = 0.4;
    }
  }

  onWindowResize = () => {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    const frustumSize = 25;
    
    this.camera.left = (frustumSize * aspect) / -2;
    this.camera.right = (frustumSize * aspect) / 2;
    this.camera.top = frustumSize / 2;
    this.camera.bottom = frustumSize / -2;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  getIntersect = () => {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects([...this.blocks, this.basePlane], false);
    return intersects.length > 0 ? intersects[0] : null;
  }

  onPointerMove = (event: PointerEvent) => {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const intersect = this.getIntersect();
    if (intersect) {
      if (this.mode === 'add') {
        const normal = intersect.face?.normal?.clone() || new THREE.Vector3(0, 1, 0);
        const pos = intersect.point.clone().add(normal.multiplyScalar(0.5));
        this.rollOverMesh.position.copy(pos).floor().addScalar(0.5);
        this.rollOverMesh.visible = true;
      } else if (this.mode === 'delete' || this.mode === 'depth') {
         if (intersect.object !== this.basePlane) {
             this.rollOverMesh.position.copy(intersect.object.position);
             this.rollOverMesh.visible = true;
         } else {
             this.rollOverMesh.visible = false;
         }
      }
    } else {
        this.rollOverMesh.visible = false;
    }
  }

  onPointerLeave = () => {
    this.rollOverMesh.visible = false;
  }

  onPointerDown = (event: PointerEvent) => {
    this.isDragging = false;
    this.pointerDownPosition.set(event.clientX, event.clientY);
  }

  onPointerUp = (event: PointerEvent) => {
    const dist = this.pointerDownPosition.distanceTo(new THREE.Vector2(event.clientX, event.clientY));
    if (dist > 5) {
        this.isDragging = true;
        return; // It was a drag, ignore click
    }

    if (event.button !== 0 && event.pointerType === 'mouse') return; // only left clicks

    const intersect = this.getIntersect();
    if (!intersect) return;

    if (this.mode === 'add') {
        const normal = intersect.face?.normal?.clone() || new THREE.Vector3(0, 1, 0);
        const pos = intersect.point.clone().add(normal.multiplyScalar(0.5)).floor().addScalar(0.5);
        this.addBlock(pos);
    } else if (this.mode === 'delete') {
        if (intersect.object !== this.basePlane) {
            this.removeBlock(intersect.object as THREE.Mesh);
        }
    } else if (this.mode === 'depth') {
        if (intersect.object !== this.basePlane) {
            this.toggleDepth(intersect.object as THREE.Mesh);
        }
    }
  }

  addBlock = (position: THREE.Vector3, forceColor?: ColorType, isImpossible: boolean = false) => {
    const exists = this.blocks.some(b => b.position.distanceToSquared(position) < 0.1);
    if (exists) return;

    const colorType = forceColor || this.currentColor;
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshStandardMaterial({ 
        color: COLORS[colorType],
        flatShading: true,
        roughness: 0.8,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: 1, // Helps with z-fighting with edges
        polygonOffsetUnits: 1
    });
    const voxel = new THREE.Mesh(geometry, material);
    voxel.position.copy(position);

    // Add outline
    const edgesGeo = new THREE.EdgesGeometry(geometry);
    const edgesMat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
    const edges = new THREE.LineSegments(edgesGeo, edgesMat);
    voxel.add(edges);

    voxel.userData = { 
      isImpossible: false,
      originalColor: COLORS[colorType]
    };

    this.scene.add(voxel);
    this.blocks.push(voxel);

    if (isImpossible) {
        this.toggleDepth(voxel);
    }
  }

  clearBlocks = () => {
    this.blocks.forEach(block => {
      this.scene.remove(block);
      block.geometry.dispose();
      if (Array.isArray(block.material)) {
          block.material.forEach(m => m.dispose());
      } else {
          block.material.dispose();
      }
    });
    this.blocks = [];
  }

  loadPreset = (index: number) => {
    this.clearBlocks();
    const preset = PRESETS[index];
    if (!preset) return;

    preset.forEach(data => {
        this.addBlock(new THREE.Vector3(data.x + 0.5, data.y + 0.5, data.z + 0.5), data.color, data.isImpossible);
    });
    
    // Reset camera angle to default
    this.targetAngle = Math.PI / 4;
  }

  removeBlock = (block: THREE.Mesh) => {
    this.scene.remove(block);
    this.blocks = this.blocks.filter(b => b !== block);
    block.geometry.dispose();
    if (Array.isArray(block.material)) {
        block.material.forEach(m => m.dispose());
    } else {
        block.material.dispose();
    }
  }

  toggleDepth = (block: THREE.Mesh) => {
    block.userData.isImpossible = !block.userData.isImpossible;
    
    // The core of the illusion:
    if (block.userData.isImpossible) {
        block.renderOrder = 999;
        (block.material as THREE.Material).depthTest = false;
        
        block.children.forEach(child => {
            if (child instanceof THREE.LineSegments) {
                child.renderOrder = 999;
                child.material.depthTest = false;
            }
        });
    } else {
        block.renderOrder = 0;
        (block.material as THREE.Material).depthTest = true;
        
        block.children.forEach(child => {
            if (child instanceof THREE.LineSegments) {
                child.renderOrder = 0;
                child.material.depthTest = true;
            }
        });
    }
  }

  animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    
    // Smooth camera rotation
    if (Math.abs(this.targetAngle - this.currentAngle) > 0.001) {
        this.currentAngle += (this.targetAngle - this.currentAngle) * 0.1;
        this.updateCameraPosition(this.currentAngle);
        // Force controls to update their internal spherical coords
        this.controls.update();
    } else {
        this.controls.update();
    }

    // Pulse impossible blocks slightly or highlight them in depth mode
    const time = Date.now() * 0.005;
    this.blocks.forEach(block => {
        const mat = block.material as THREE.MeshStandardMaterial;
        if (this.mode === 'depth' && block.userData.isImpossible) {
             const hsl = { h: 0, s: 0, l: 0 };
             new THREE.Color(block.userData.originalColor).getHSL(hsl);
             mat.color.setHSL(hsl.h, hsl.s, hsl.l + Math.sin(time) * 0.15);
        } else {
             mat.color.setHex(block.userData.originalColor);
        }
    });

    this.renderer.render(this.scene, this.camera);
  }

  dispose = () => {
    if (this.animationFrameId !== null) cancelAnimationFrame(this.animationFrameId);
    this.renderer.dispose();
    this.controls.dispose();
    this.container.removeChild(this.renderer.domElement);
    
    this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.removeEventListener('pointerleave', this.onPointerLeave);
    window.removeEventListener('resize', this.onWindowResize);
  }
}
