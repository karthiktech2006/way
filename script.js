/**
 * A Little Journey, Made Just for Muthu — Birthday Surprise
 * Pure Vanilla JavaScript (Modular, Clean, Reusable)
 */

(function () {
  'use strict';

  // ==========================================
  // CONFIGURATION & CONSTANTS
  // ==========================================
  const STAR_MESSAGES = {
    1: 'A little happiness for you ✨',
    2: 'You deserve beautiful things 💙',
    3: 'Keep smiling, birthday girl 🌙',
    4: 'Some people make life special without even knowing it.',
    5: 'And you are one of those people. ❤️'
  };

  const TOTAL_STARS = 5;

  // Web Audio Chime Frequencies (Pentatonic / Ethereal scales)
  const STAR_CHIME_FREQS = [523.25, 587.33, 659.25, 783.99, 880.00]; // C5, D5, E5, G5, A5
  const CELEBRATION_CHORD = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C major 7 arpeggio

  // ==========================================
  // DOM ELEMENT REFERENCES
  // ==========================================
  const page1 = document.getElementById('page-1');
  const page2 = document.getElementById('page-2');
  const page3 = document.getElementById('page-3');

  const starButtons = document.querySelectorAll('.interactive-star');
  const revealedMessageText = document.getElementById('revealed-message');
  const messageBox = document.getElementById('message-reveal-box');
  const starProgressText = document.getElementById('star-progress-text');
  const progressFillBar = document.getElementById('progress-fill-bar');
  const progressBarElement = document.getElementById('progress-bar-element');
  const completionText = document.getElementById('completion-text');
  const unlockSurpriseBtn = document.getElementById('unlock-surprise-btn');
  const lockIcon = document.getElementById('lock-icon');

  const toPage3Btn = document.getElementById('to-page-3-btn');
  const replayBtn = document.getElementById('replay-journey-btn');
  const soundToggleBtn = document.getElementById('sound-toggle');
  const constellationSvg = document.getElementById('constellation-svg');
  const cakeContainer = document.querySelector('.cake-container');

  // Canvases
  const ambientCanvas = document.getElementById('ambient-canvas');
  const confettiCanvas = document.getElementById('confetti-canvas');

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  const state = {
    collectedStars: new Set(),
    isSoundMuted: false,
    audioCtx: null,
    confettiActive: false,
    activePage: 1
  };

  // ==========================================
  // AUDIO SYNTHESIS (Zero External Files)
  // ==========================================
  function initAudioContext() {
    if (!state.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        state.audioCtx = new AudioCtxClass();
      }
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }
  }

  function playTone(freq, duration = 0.8, type = 'sine', gainVal = 0.15) {
    if (state.isSoundMuted) return;
    try {
      initAudioContext();
      if (!state.audioCtx) return;

      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, state.audioCtx.currentTime);

      gain.gain.setValueAtTime(gainVal, state.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, state.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(state.audioCtx.destination);

      osc.start();
      osc.stop(state.audioCtx.currentTime + duration);
    } catch (e) {
      // Graceful fallback if audio is not permitted
    }
  }

  function playStarChime(index) {
    const freq = STAR_CHIME_FREQS[index - 1] || 523.25;
    playTone(freq, 0.7, 'sine', 0.2);
    setTimeout(() => {
      playTone(freq * 1.5, 0.5, 'triangle', 0.08);
    }, 80);
  }

  function playCelebrationChimes() {
    if (state.isSoundMuted) return;
    CELEBRATION_CHORD.forEach((freq, idx) => {
      setTimeout(() => {
        playTone(freq, 1.2, 'sine', 0.16);
      }, idx * 160);
    });
  }

  // ==========================================
  // PAGE NAVIGATION & TRANSITIONS
  // ==========================================
  function switchPage(targetPageNum) {
    const pages = [page1, page2, page3];
    const currentPage = pages[state.activePage - 1];
    const targetPage = pages[targetPageNum - 1];

    if (!targetPage || targetPage === currentPage) return;

    // Exit current page smoothly
    currentPage.classList.add('page-exit');

    setTimeout(() => {
      currentPage.classList.remove('active', 'page-exit');
      targetPage.classList.add('active');
      state.activePage = targetPageNum;

      // Scroll view to top smoothly
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Action triggers for specific pages
      if (targetPageNum === 3) {
        triggerBirthdayRevealSequence();
      } else {
        stopConfetti();
      }
    }, 450);
  }

  // ==========================================
  // STAR GAME ENGINE
  // ==========================================
  function handleStarClick(e) {
    const button = e.currentTarget;
    const starIndex = parseInt(button.dataset.index, 10);

    // If already collected, do nothing
    if (state.collectedStars.has(starIndex)) return;

    // Register collection
    state.collectedStars.add(starIndex);
    button.classList.add('collected');

    // Audio chime
    playStarChime(starIndex);

    // Visual Particle burst at star center
    triggerStarParticleBurst(button);

    // Update Message Ribbon
    updateRevealedMessage(STAR_MESSAGES[starIndex]);

    // Update Progress
    updateProgressDisplay();

    // Check completion
    if (state.collectedStars.size === TOTAL_STARS) {
      handleAllStarsCollected();
    }
  }

  function updateRevealedMessage(msg) {
    messageBox.classList.remove('updated');
    // Reflow to re-trigger animation
    void messageBox.offsetWidth;
    revealedMessageText.textContent = msg;
    messageBox.classList.add('updated');
  }

  function updateProgressDisplay() {
    const count = state.collectedStars.size;
    starProgressText.textContent = `${count} / ${TOTAL_STARS} stars`;
    const percentage = (count / TOTAL_STARS) * 100;
    progressFillBar.style.width = `${percentage}%`;
    progressBarElement.setAttribute('aria-valuenow', count);
  }

  function handleAllStarsCollected() {
    // Show completion text
    completionText.classList.add('visible');

    // Unlock the surprise button
    unlockSurpriseBtn.removeAttribute('disabled');
    unlockSurpriseBtn.classList.remove('locked');
    unlockSurpriseBtn.classList.add('unlocked-pulse');

    // Update lock icon
    if (lockIcon) {
      lockIcon.textContent = '✨';
    }

    // Play little success chime
    setTimeout(() => {
      playTone(784, 0.4, 'sine', 0.15);
      setTimeout(() => playTone(1046.5, 0.8, 'sine', 0.22), 150);
    }, 200);
  }

  function triggerStarParticleBurst(starElem) {
    const rect = starElem.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const colors = ['#fde047', '#38bdf8', '#c084fc', '#ffffff', '#93c5fd'];
    const particleCount = 14;

    for (let i = 0; i < particleCount; i++) {
      const p = document.createElement('div');
      p.className = 'particle-burst';
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.left = `${centerX}px`;
      p.style.top = `${centerY}px`;
      p.style.position = 'fixed';
      p.style.pointerEvents = 'none';

      document.body.appendChild(p);

      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() * 0.4 - 0.2);
      const velocity = Math.random() * 45 + 30;
      const targetX = Math.cos(angle) * velocity;
      const targetY = Math.sin(angle) * velocity;

      const animation = p.animate(
        [
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${targetX}px, ${targetY}px) scale(0)`, opacity: 0 }
        ],
        {
          duration: 650 + Math.random() * 250,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
        }
      );

      animation.onfinish = () => p.remove();
    }
  }

  // ==========================================
  // PAGE 3: BIRTHDAY REVEAL SEQUENCE
  // ==========================================
  function triggerBirthdayRevealSequence() {
    // Start Confetti Shower
    startConfetti();

    // Play celebration harmony
    playCelebrationChimes();

    // Re-trigger reveal items if needed
    const revealItems = page3.querySelectorAll('.reveal-item');
    revealItems.forEach((item) => {
      item.style.opacity = '';
      item.style.transform = '';
    });
  }

  // Interactive Candle Spark on Tap
  if (cakeContainer) {
    cakeContainer.addEventListener('click', () => {
      triggerCakeSparkle();
      playTone(880, 0.4, 'sine', 0.12);
    });
  }

  function triggerCakeSparkle() {
    if (!cakeContainer) return;
    const rect = cakeContainer.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.35;

    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'particle-burst';
      p.style.backgroundColor = Math.random() > 0.5 ? '#fde047' : '#f472b6';
      p.style.left = `${centerX}px`;
      p.style.top = `${centerY}px`;
      p.style.position = 'fixed';
      p.style.boxShadow = '0 0 8px #fde047';

      document.body.appendChild(p);

      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 55 + 20;

      const anim = p.animate(
        [
          { transform: 'translate(0, 0) scale(1.2)', opacity: 1 },
          { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist - 20}px) scale(0)`, opacity: 0 }
        ],
        {
          duration: 700 + Math.random() * 300,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
        }
      );

      anim.onfinish = () => p.remove();
    }
  }

  // ==========================================
  // REPLAY JOURNEY RESET
  // ==========================================
  function resetJourney() {
    // Clear collected state
    state.collectedStars.clear();

    // Reset Star Buttons
    starButtons.forEach((star) => {
      star.classList.remove('collected');
    });

    // Reset Progress
    starProgressText.textContent = `0 / ${TOTAL_STARS} stars`;
    progressFillBar.style.width = '0%';
    progressBarElement.setAttribute('aria-valuenow', '0');

    // Reset Message
    revealedMessageText.textContent = 'Tap on any floating star to begin...';
    messageBox.classList.remove('updated');

    // Reset Unlock Button
    completionText.classList.remove('visible');
    unlockSurpriseBtn.setAttribute('disabled', 'true');
    unlockSurpriseBtn.classList.remove('unlocked-pulse');
    unlockSurpriseBtn.classList.add('locked');
    if (lockIcon) {
      lockIcon.textContent = '🔒';
    }

    // Stop Confetti
    stopConfetti();

    // Transition back to Page 1
    switchPage(1);
  }

  // ==========================================
  // AMBIENT STARFIELD CANVAS (Page Background)
  // ==========================================
  function setupAmbientCanvas() {
    if (!ambientCanvas || !ambientCanvas.getContext) return;
    const ctx = ambientCanvas.getContext('2d');
    if (!ctx) return;
    let width = (ambientCanvas.width = window.innerWidth);
    let height = (ambientCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = ambientCanvas.width = window.innerWidth;
      height = ambientCanvas.height = window.innerHeight;
    });

    const starCount = Math.floor(Math.min(width, 800) / 10);
    const stars = [];

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.7 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.006,
        color: Math.random() > 0.7 ? '#93c5fd' : Math.random() > 0.4 ? '#c084fc' : '#ffffff'
      });
    }

    // Shooting star state
    let shootingStar = null;

    function createShootingStar() {
      if (shootingStar) return;
      shootingStar = {
        x: Math.random() * width * 0.7,
        y: Math.random() * height * 0.3,
        length: Math.random() * 60 + 50,
        speed: Math.random() * 8 + 6,
        angle: Math.PI / 4 + (Math.random() * 0.2 - 0.1),
        opacity: 1
      };
    }

    setInterval(() => {
      if (Math.random() > 0.4) createShootingStar();
    }, 6000);

    function render() {
      ctx.clearRect(0, 0, width, height);

      // Draw Twinkling Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.alpha += s.twinkleSpeed;
        if (s.alpha > 0.95 || s.alpha < 0.2) {
          s.twinkleSpeed = -s.twinkleSpeed;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, s.alpha));
        ctx.fill();
      }

      // Draw Shooting Star
      if (shootingStar) {
        ctx.beginPath();
        const tailX = shootingStar.x - Math.cos(shootingStar.angle) * shootingStar.length;
        const tailY = shootingStar.y - Math.sin(shootingStar.angle) * shootingStar.length;

        const grad = ctx.createLinearGradient(tailX, tailY, shootingStar.x, shootingStar.y);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(1, `rgba(255, 255, 255, ${shootingStar.opacity})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(shootingStar.x, shootingStar.y);
        ctx.stroke();

        shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed;
        shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed;
        shootingStar.opacity -= 0.02;

        if (shootingStar.opacity <= 0) {
          shootingStar = null;
        }
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(render);
    }

    render();
  }

  // ==========================================
  // CONFETTI CANVAS ENGINE (Celebration FX)
  // ==========================================
  let confettiParticles = [];
  let confettiAnimationId = null;

  function startConfetti() {
    if (!confettiCanvas || !confettiCanvas.getContext) return;
    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;
    let width = (confettiCanvas.width = window.innerWidth);
    let height = (confettiCanvas.height = window.innerHeight);

    state.confettiActive = true;
    confettiParticles = [];

    const colors = ['#fde047', '#38bdf8', '#c084fc', '#f43f5e', '#ffffff', '#60a5fa'];
    const totalParticles = Math.min(Math.floor(width / 3.5), 140);

    for (let i = 0; i < totalParticles; i++) {
      confettiParticles.push({
        x: Math.random() * width,
        y: Math.random() * -height * 0.8,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() > 0.4 ? 'rect' : 'circle',
        speedY: Math.random() * 3 + 1.8,
        speedX: Math.random() * 2 - 1,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 4 - 2,
        opacity: Math.random() * 0.4 + 0.6
      });
    }

    function renderConfetti() {
      if (!state.confettiActive) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < confettiParticles.length; i++) {
        const p = confettiParticles[i];

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotationSpeed;

        // Loop gently back to top
        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }
      }

      confettiAnimationId = requestAnimationFrame(renderConfetti);
    }

    if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
    renderConfetti();
  }

  function stopConfetti() {
    state.confettiActive = false;
    if (confettiAnimationId) {
      cancelAnimationFrame(confettiAnimationId);
      confettiAnimationId = null;
    }
    if (confettiCanvas && confettiCanvas.getContext) {
      const ctx = confettiCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // ==========================================
  // EVENT LISTENERS & INITIALIZATION
  // ==========================================
  function attachEventListeners() {
    // Star Clicks
    starButtons.forEach((star) => {
      star.addEventListener('click', handleStarClick);
    });

    // Page 1 to Page 2
    if (unlockSurpriseBtn) {
      unlockSurpriseBtn.addEventListener('click', () => {
        if (state.collectedStars.size >= TOTAL_STARS) {
          playTone(659.25, 0.4, 'sine', 0.15);
          switchPage(2);
        }
      });
    }

    // Page 2 to Page 3
    if (toPage3Btn) {
      toPage3Btn.addEventListener('click', () => {
        playTone(784, 0.4, 'sine', 0.15);
        switchPage(3);
      });
    }

    // Page 3 Replay
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        playTone(523.25, 0.3, 'sine', 0.12);
        resetJourney();
      });
    }

    // Sound Toggle
    if (soundToggleBtn) {
      soundToggleBtn.addEventListener('click', () => {
        state.isSoundMuted = !state.isSoundMuted;
        soundToggleBtn.classList.toggle('muted', state.isSoundMuted);
        if (!state.isSoundMuted) {
          initAudioContext();
          playTone(659.25, 0.3, 'sine', 0.12);
        }
      });
    }

    // Pre-initialize audio on any first gesture (helps with mobile autoplay restrictions)
    const gestureTrigger = () => {
      initAudioContext();
      window.removeEventListener('pointerdown', gestureTrigger);
      window.removeEventListener('keydown', gestureTrigger);
    };
    window.addEventListener('pointerdown', gestureTrigger);
    window.addEventListener('keydown', gestureTrigger);
  }

  // Document Ready Initialization
  document.addEventListener('DOMContentLoaded', () => {
    attachEventListeners();
    setupAmbientCanvas();
    // Ensure initial button state is locked
    if (unlockSurpriseBtn) {
      unlockSurpriseBtn.setAttribute('disabled', 'true');
      unlockSurpriseBtn.classList.add('locked');
      unlockSurpriseBtn.classList.remove('unlocked-pulse');
    }
  });

})();
