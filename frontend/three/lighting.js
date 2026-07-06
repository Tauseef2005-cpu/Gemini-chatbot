/* Three.js Scene Lighting Module */
export function setupLighting(scene) {
  // Ambient light for subtle overall illumination
  const ambientLight = new THREE.AmbientLight(0x0a0f1d, 0.6);
  scene.add(ambientLight);

  // Soft directional light representing moon/sky glow
  const directionalLight = new THREE.DirectionalLight(0x3b82f6, 1.2);
  directionalLight.position.set(5, 5, 5);
  scene.add(directionalLight);

  // Moving colored point lights for cyberpunk glowing aura
  const cyanLight = new THREE.PointLight(0x06b6d4, 2.5, 30);
  cyanLight.position.set(-8, 3, 2);
  scene.add(cyanLight);

  const purpleLight = new THREE.PointLight(0xa855f7, 3.5, 30);
  purpleLight.position.set(8, -3, 2);
  scene.add(purpleLight);

  // Return lights so they can be animated in the main loop
  return {
    ambientLight,
    directionalLight,
    cyanLight,
    purpleLight,
    animate: (time) => {
      // Create drifting orbital path for colored point lights
      cyanLight.position.x = Math.sin(time * 0.4) * 10;
      cyanLight.position.y = Math.cos(time * 0.3) * 6;
      
      purpleLight.position.x = Math.cos(time * 0.5) * 10;
      purpleLight.position.y = Math.sin(time * 0.2) * 6;
    }
  };
}
