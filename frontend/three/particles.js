/* Three.js Particles Backdrop Module */
export function createParticleSystem(scene) {
  const particleCount = 200;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const speeds = [];

  for (let i = 0; i < particleCount; i++) {
    // Distribute particles randomly in a 3D box coordinate space
    positions[i * 3] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 10; // deeper in screen Z-axis

    speeds.push({
      x: (Math.random() - 0.5) * 0.02,
      y: (Math.random() - 0.5) * 0.02,
      z: (Math.random() - 0.5) * 0.01,
      rotX: Math.random() * 0.01,
      rotY: Math.random() * 0.01
    });
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  // Generate glowing particle material using canvas texture if no assets
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.3, 'rgba(6, 182, 212, 0.8)');
  grad.addColorStop(1, 'rgba(6, 182, 212, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);

  const texture = new THREE.CanvasTexture(canvas);

  const material = new THREE.PointsMaterial({
    size: 0.25,
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  return {
    mesh: particles,
    animate: (mouseX, mouseY) => {
      const positionAttr = geometry.attributes.position;
      const arr = positionAttr.array;

      for (let i = 0; i < particleCount; i++) {
        // Apply slow drift movements
        arr[i * 3] += speeds[i].x;
        arr[i * 3 + 1] += speeds[i].y;
        arr[i * 3 + 2] += speeds[i].z;

        // Wrap around screen bounds
        if (Math.abs(arr[i * 3]) > 20) arr[i * 3] = -arr[i * 3];
        if (Math.abs(arr[i * 3 + 1]) > 20) arr[i * 3 + 1] = -arr[i * 3 + 1];

        // Subtle mouse parallax attraction
        arr[i * 3] += (mouseX * 0.05 - arr[i * 3]) * 0.001;
        arr[i * 3 + 1] += (-mouseY * 0.05 - arr[i * 3 + 1]) * 0.001;
      }

      positionAttr.needsUpdate = true;
      particles.rotation.y += 0.0005;
      particles.rotation.x += 0.0002;
    }
  };
}
