/* GSAP and Interactive Mouse Animation Effects */

export function setupUIAnimations() {
  initHoverTilt();
  initMagneticButtons();
  initCursorTrail();

  // Initial load transition of core UI components
  if (typeof gsap !== 'undefined') {
    gsap.from('.sidebar', {
      duration: 1.2,
      x: -100,
      opacity: 0,
      ease: 'power4.out'
    });

    gsap.from('#header-container', {
      duration: 1.2,
      y: -50,
      opacity: 0,
      delay: 0.2,
      ease: 'power4.out'
    });

    gsap.from('.input-deck', {
      duration: 1.5,
      y: 100,
      opacity: 0,
      delay: 0.4,
      ease: 'elastic.out(1, 0.75)'
    });
  }
}

// 1. Hover Tilt Effect for Liquid Glass Cards
function initHoverTilt() {
  document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.liquid-glass-card, .suggestion-card, .model-card');
    
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Update variables used by radial gradients
      card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
      card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);

      // Hover 3D Tilt calculation
      if (card.classList.contains('liquid-glass-card')) {
        const tiltX = ((y / rect.height) - 0.5) * 10; // degrees
        const tiltY = -((x / rect.width) - 0.5) * 10;
        
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px) scale(1.01)`;
      }
    });
  });

  // Reset transforms on mouse leave
  document.addEventListener('mouseout', (e) => {
    if (e.target && e.target.classList && e.target.classList.contains('liquid-glass-card')) {
      e.target.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    }
  });
}

// 2. Magnetic Buttons Effect
function initMagneticButtons() {
  document.addEventListener('mousemove', (e) => {
    const magneticItems = document.querySelectorAll('.btn-icon, .send-btn, .theme-preview-dot');
    
    magneticItems.forEach(item => {
      const rect = item.getBoundingClientRect();
      const itemX = rect.left + rect.width / 2;
      const itemY = rect.top + rect.height / 2;
      
      const distanceX = e.clientX - itemX;
      const distanceY = e.clientY - itemY;
      
      const distance = Math.hypot(distanceX, distanceY);
      
      // Pull strength boundary
      if (distance < 50) {
        if (typeof gsap !== 'undefined') {
          gsap.to(item, {
            duration: 0.3,
            x: distanceX * 0.4,
            y: distanceY * 0.4,
            ease: 'power2.out'
          });
        } else {
          item.style.transform = `translate(${distanceX * 0.3}px, ${distanceY * 0.3}px)`;
        }
      } else {
        if (typeof gsap !== 'undefined') {
          gsap.to(item, {
            duration: 0.5,
            x: 0,
            y: 0,
            ease: 'elastic.out(1, 0.3)'
          });
        } else {
          item.style.transform = 'translate(0, 0)';
        }
      }
    });
  });
}

// 3. Premium Interactive Cursor Trail Effect
function initCursorTrail() {
  const canvasContainer = document.getElementById('three-canvas-container');
  if (!canvasContainer) return;

  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '3';
  canvasContainer.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let points = [];
  const maxPoints = 20;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  window.addEventListener('mousemove', (e) => {
    points.push({
      x: e.clientX,
      y: e.clientY,
      age: 0
    });
  });

  function drawTrail() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Increment age and filter dead dots
    points.forEach(p => p.age++);
    points = points.filter(p => p.age < maxPoints);

    if (points.length > 1) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      
      for (let i = 1; i < points.length; i++) {
        const xc = (points[i].x + points[i - 1].x) / 2;
        const yc = (points[i].y + points[i - 1].y) / 2;
        ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
      }

      // Smooth custom gradient stroke representing liquid trail
      const grad = ctx.createLinearGradient(
        points[0].x, points[0].y, 
        points[points.length - 1].x, points[points.length - 1].y
      );
      grad.addColorStop(0, 'rgba(168, 85, 247, 0)');
      grad.addColorStop(1, 'rgba(6, 182, 212, 0.45)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    requestAnimationFrame(drawTrail);
  }

  drawTrail();
}
