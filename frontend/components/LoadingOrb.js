/* Visual Thinking Orb Component */
export class LoadingOrb {
  constructor(container) {
    this.container = container;
    this.element = null;
    this.state = 'idle'; // idle, thinking, listening, speaking
    this.render();
  }

  render() {
    const orb = document.createElement('div');
    orb.className = 'welcome-logo-container';
    orb.innerHTML = `
      <div class="orb-element" style="
        width: 100px; 
        height: 100px; 
        border-radius: 50%; 
        background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.2) 0%, rgba(6, 182, 212, 0.4) 40%, rgba(168, 85, 247, 0.1) 80%);
        box-shadow: 0 0 30px var(--accent-cyan-glow), inset 0 0 20px rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        transition: all var(--transition-smooth);
      ">
        <!-- Floating core particle -->
        <div class="orb-core" style="
          width: 30px;
          height: 30px;
          background: #ffffff;
          border-radius: 50%;
          filter: blur(2px);
          box-shadow: 0 0 15px #ffffff, 0 0 30px var(--accent-purple);
          animation: coreDrift 4s ease-in-out infinite;
        "></div>

        <!-- Wave rings -->
        <div class="orb-ring" style="
          position: absolute;
          width: 100%;
          height: 100%;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          animation: ringPulse 2s linear infinite;
        "></div>
      </div>

      <style>
        @keyframes coreDrift {
          0%, 100% { transform: scale(1) translate(0px, 0px); }
          33% { transform: scale(1.1) translate(4px, -3px); }
          66% { transform: scale(0.9) translate(-4px, 3px); }
        }
        @keyframes ringPulse {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      </style>
    `;

    this.element = orb.querySelector('.orb-element');
    this.container.appendChild(orb);

    // Initial click trigger
    this.element.addEventListener('click', () => {
      this.toggleState();
    });
  }

  setState(state) {
    this.state = state;
    if (state === 'thinking') {
      this.element.className = 'orb-element orb-thinking';
      this.element.style.background = 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.3) 0%, rgba(168, 85, 247, 0.5) 40%, rgba(6, 182, 212, 0.2) 80%)';
    } else if (state === 'listening') {
      this.element.className = 'orb-element';
      this.element.style.animation = 'listeningWave 1.2s ease-in-out infinite alternate';
      this.element.style.background = 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.3) 0%, rgba(16, 185, 129, 0.5) 40%, rgba(6, 182, 212, 0.2) 80%)';
    } else if (state === 'speaking') {
      this.element.className = 'orb-element';
      this.element.style.animation = 'speakingVibrate 0.15s linear infinite alternate';
      this.element.style.background = 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.3) 0%, rgba(6, 182, 212, 0.6) 40%, rgba(59, 130, 246, 0.2) 80%)';
    } else {
      // Idle standard state
      this.element.className = 'orb-element';
      this.element.style.animation = 'none';
      this.element.style.background = 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.2) 0%, rgba(6, 182, 212, 0.4) 40%, rgba(168, 85, 247, 0.1) 80%)';
      this.element.style.boxShadow = '0 0 30px var(--accent-cyan-glow), inset 0 0 20px rgba(255, 255, 255, 0.2)';
    }
  }

  toggleState() {
    const states = ['idle', 'thinking', 'listening', 'speaking'];
    const nextIndex = (states.indexOf(this.state) + 1) % states.length;
    this.setState(states[nextIndex]);
  }
}
