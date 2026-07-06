/* Three.js Canvas Orchestrator */
import { setupLighting } from './lighting.js';
import { createParticleSystem } from './particles.js';

export function initThreeBackground(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  // Fallback: Check if THREE library exists (helps local offline-first runs if CDN fails)
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not loaded. Liquid glass WebGL background disabled.');
    container.innerHTML = '<div class="aurora-bg"></div>';
    return null;
  }

  // Create Scene
  const scene = new THREE.Scene();

  // Create Camera
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 15;

  // Create WebGL Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Setup Systems
  const lights = setupLighting(scene);
  const particles = createParticleSystem(scene);

  // Mouse positions tracking
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener('mousemove', (e) => {
    // Map mouse position to normalized range (-1 to 1)
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  // Resize Handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Render Loop
  const clock = new THREE.Clock();
  
  function render() {
    requestAnimationFrame(render);

    const elapsedTime = clock.getElapsedTime();

    // Animate Lights & Particles
    if (lights) lights.animate(elapsedTime);
    if (particles) particles.animate(mouseX, mouseY);

    // Subtle camera drift based on mouse
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.05;
    camera.position.y += (mouseY * 2 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  render();
  console.log('WebGL Three.js background scene initialized successfully.');

  return {
    scene,
    camera,
    renderer
  };
}
