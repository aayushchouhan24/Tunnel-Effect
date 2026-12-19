import './styles.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { LUTCubeLoader } from 'three/examples/jsm/loaders/LUTCubeLoader.js';

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 7);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/v1/decoders/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

const textureLoader = new THREE.TextureLoader();

const tunnelCirclesMap = textureLoader.load('textures/tunnel-circles-min.jpg');
tunnelCirclesMap.wrapS = tunnelCirclesMap.wrapT = THREE.RepeatWrapping;

const tunnelCircuitsMap = textureLoader.load('textures/tunnel-circuits-min.jpg');
tunnelCircuitsMap.wrapS = tunnelCircuitsMap.wrapT = THREE.RepeatWrapping;

const tunnelLinesMap = textureLoader.load('textures/tunnel-lines-min.jpg');
tunnelLinesMap.wrapS = tunnelLinesMap.wrapT = THREE.RepeatWrapping;

let glbCamera = null;
let useGlbCamera = true;
let mixer = null;

gltfLoader.load(
  'models/tunnel.glb',
  (gltf) => {
    const [tunnelCameraGroup, tunnelCircles, tunnelCircuits, tunnelLines] = gltf.scene.children;

    tunnelCircles.material.emissiveMap = tunnelCirclesMap;
    tunnelCircuits.material.alphaMap = tunnelCircuitsMap;
    tunnelLines.material.emissiveMap = tunnelLinesMap;

    glbCamera = tunnelCameraGroup.children[0];
    scene.add(new THREE.CameraHelper(glbCamera));


    if (gltf.animations?.length) {
      mixer = new THREE.AnimationMixer(gltf.scene);
      mixer.timeScale = 0.5; // Slow down animations
      gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
    }

    scene.add(gltf.scene);
  },
  undefined,
  (error) => console.error('Error loading tunnel.glb:', error)
);



function fit() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (glbCamera?.isCamera) {
    glbCamera.aspect = window.innerWidth / window.innerHeight;
    glbCamera.updateProjectionMatrix();
  }
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener('resize', fit);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  if (mixer) mixer.update(clock.getDelta());
  // Update RenderPass camera if needed
  const activeCamera = useGlbCamera && glbCamera?.isCamera ? glbCamera : camera;
  renderer.render(scene, activeCamera);
}

const switchCameraBtn = document.getElementById('switchCameraBtn');
if (switchCameraBtn) {
  switchCameraBtn.addEventListener('click', () => {
    if (glbCamera?.isCamera) {
      useGlbCamera = !useGlbCamera;
      switchCameraBtn.textContent = useGlbCamera ? 'Use Main Camera' : 'Switch Camera';
    }
  });
}

fit();
animate();