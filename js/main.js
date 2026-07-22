/* ============================================
   AURALIS — Main JavaScript
   Interactive features & animations
   ============================================ */

'use strict';

// ==========================================
// DOM READY
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initFadeInObserver();
  initHeroCanvas();
  initVisualizer();
  initTestimonialSlider();
  initCounterAnimation();
  initParallax();
  initProductVariants();
  initForm();
  initSmoothScroll();
  initImageFallback();
});


// ==========================================
// 1. HEADER SCROLL EFFECT
// ==========================================
function initHeaderScroll() {
  const header = document.getElementById('header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 80);
    lastScroll = y;
  }, { passive: true });

  // Check initial state
  if (window.scrollY > 80) header.classList.add('scrolled');
}


// ==========================================
// 2. MOBILE MENU
// ==========================================
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });

  // Close on link click
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}


// ==========================================
// 3. FADE-IN ON SCROLL (Intersection Observer)
// ==========================================
function initFadeInObserver() {
  const elements = document.querySelectorAll('.fade-in');

  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
  });

  elements.forEach(el => observer.observe(el));
}


// ==========================================
// 4. HERO CANVAS — Particle / Wave Animation
// ==========================================
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animFrame;
  let mouseX = 0, mouseY = 0;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function createParticles(count) {
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2.5 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
        baseAlpha: Math.random() * 0.4 + 0.1
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Draw connection lines between nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(200, 169, 126, ${0.06 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw subtle concentric wave rings at center
    const time = Date.now() / 3000;
    for (let w = 0; w < 3; w++) {
      const radius = 60 + w * 50 + (Math.sin(time + w * 1.5) * 20);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(200, 169, 126, ${0.04 + Math.sin(time + w) * 0.02})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw particles
    for (const p of particles) {
      // Mouse interaction (gentle attraction/repulsion)
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150 && dist > 0) {
        const force = (150 - dist) / 150 * 0.3;
        p.vx += (dx / dist) * force * 0.02;
        p.vy += (dy / dist) * force * 0.02;
        p.alpha = Math.min(0.6, p.baseAlpha + 0.2);
      } else {
        p.alpha += (p.baseAlpha - p.alpha) * 0.02;
      }

      // Apply velocity with damping
      p.vx *= 0.99;
      p.vy *= 0.99;
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.y > canvas.height + 10) p.y = -10;

      // Draw
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 169, 126, ${p.alpha})`;
      ctx.fill();
    }

    animFrame = requestAnimationFrame(draw);
  }

  function init() {
    resize();
    createParticles(Math.min(Math.floor(canvas.width * canvas.height / 8000), 80));
    draw();
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles(Math.min(Math.floor(canvas.width * canvas.height / 8000), 80));
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  canvas.addEventListener('mouseleave', () => {
    mouseX = -999;
    mouseY = -999;
  });

  // Touch support
  canvas.addEventListener('touchmove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    mouseX = touch.clientX - rect.left;
    mouseY = touch.clientY - rect.top;
  }, { passive: true });

  init();
}


// ==========================================
// 5. SOUND VISUALIZER (Canvas)
// ==========================================
function initVisualizer() {
  const canvas = document.getElementById('visualizer');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animFrame;
  let frequencyData = new Array(64).fill(0);
  let targetData = new Array(64).fill(0);

  // Parameters for the waveform generation
  let phase = 0;
  let bassEnergy = 0;
  let trebleEnergy = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width - 2; // Account for 1px border
    canvas.height = 320;
  }

  function generateAudioData() {
    // Simulate frequency data with evolving patterns
    // This creates organic, evolving "audio visualizer" feel without actual mic input

    phase += 0.02;
    bassEnergy = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(phase * 0.3));
    trebleEnergy = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(phase * 0.7 + 1.2));

    const t = Date.now() / 1000;

    for (let i = 0; i < 64; i++) {
      // Frequency: 0..63 maps to bass..treble
      const freq = i / 63;

      // Multiple overlapping sine waves for organic feel
      const wave1 = Math.sin(t * (2 + freq * 8) + i * 0.3) * 0.5 + 0.5;
      const wave2 = Math.sin(t * (1.5 + freq * 5) * 0.7 + i * 0.7) * 0.5 + 0.5;
      const wave3 = Math.sin(t * (3 + freq * 12) * 0.4 + i) * 0.5 + 0.5;

      // Bass bump (first 16 bars get extra from bassEnergy)
      const bassBoost = i < 20 ? bassEnergy * (1 - i / 20) : 0;
      const trebleBoost = i > 40 ? trebleEnergy * ((i - 40) / 23) : 0;

      let value = (wave1 * 0.5 + wave2 * 0.3 + wave3 * 0.2);
      value = value * (0.3 + 0.7 * (1 - Math.abs(freq - 0.5) * 0.6));
      value += bassBoost * 0.2;
      value += trebleBoost * 0.1;

      // Random jitter for liveliness
      value += (Math.random() - 0.5) * 0.08;

      targetData[i] = Math.max(0, Math.min(1, value));
    }
  }

  function draw() {
    resize();

    // Smooth toward target
    for (let i = 0; i < 64; i++) {
      frequencyData[i] += (targetData[i] - frequencyData[i]) * 0.08;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const w = canvas.width;
    const h = canvas.height;
    const barCount = 64;
    const gap = 2;
    const barW = (w - gap * (barCount + 1)) / barCount;
    const centerY = h / 2;

    // Gradient colors
    const grad = ctx.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, 'rgba(200, 169, 126, 0.05)');
    grad.addColorStop(0.4, 'rgba(200, 169, 126, 0.3)');
    grad.addColorStop(0.7, 'rgba(200, 169, 126, 0.6)');
    grad.addColorStop(1, 'rgba(232, 213, 176, 0.9)');

    // Draw symmetrical bars (center-out)
    for (let i = 0; i < barCount; i++) {
      const val = frequencyData[i];
      const barH = val * h * 0.45; // Max 45% of canvas height

      // Skip tiny bars for cleaner look
      if (barH < 1.5) continue;

      const x = gap + i * (barW + gap);

      // Top bar (mirrored)
      ctx.beginPath();
      ctx.roundRect(x, centerY - barH, barW, barH, [0, 0, 2, 2]);
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.6 + val * 0.4;
      ctx.fill();

      // Bottom bar (mirrored)
      ctx.beginPath();
      ctx.roundRect(x, centerY, barW, barH, [2, 2, 0, 0]);
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.6 + val * 0.4;
      ctx.fill();

      // Center line glow
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.roundRect(x, centerY - 0.5, barW, 1, [1, 1, 1, 1]);
      ctx.fillStyle = 'rgba(200, 169, 126, 0.5)';
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Center accent line
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(w, centerY);
    ctx.strokeStyle = 'rgba(200, 169, 126, 0.08)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Generate next data
    generateAudioData();

    animFrame = requestAnimationFrame(draw);
  }

  // RoundRect polyfill for Canvas
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      const r = radii || [0];
      const tl = r[0] || 0;
      const tr = r[1] || tl;
      const br = r[2] || tr;
      const bl = r[3] || br;
      this.moveTo(x + tl, y);
      this.lineTo(x + w - tr, y);
      this.quadraticCurveTo(x + w, y, x + w, y + tr);
      this.lineTo(x + w, y + h - br);
      this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
      this.lineTo(x + bl, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - bl);
      this.lineTo(x, y + tl);
      this.quadraticCurveTo(x, y, x + tl, y);
      this.closePath();
      return this;
    };
  }

  // Start the visualizer
  resize();
  generateAudioData();
  // Initialize with some data for smooth start
  for (let i = 0; i < 64; i++) {
    frequencyData[i] = Math.random() * 0.2;
    targetData[i] = Math.random() * 0.3;
  }
  draw();

  // Handle resize
  window.addEventListener('resize', () => {
    resize();
  });
}


// ==========================================
// 6. TESTIMONIAL SLIDER
// ==========================================
function initTestimonialSlider() {
  const track = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  const dotsContainer = document.getElementById('testimonialDots');

  if (!track || !prevBtn || !nextBtn) return;

  const cards = track.querySelectorAll('.testimonial-card');
  const total = cards.length;
  let current = 0;
  let autoPlay;

  // Create dots
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('span');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  }

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsContainer.querySelectorAll('span').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  prevBtn.addEventListener('click', () => {
    goTo(current - 1);
    resetAutoPlay();
  });

  nextBtn.addEventListener('click', () => {
    goTo(current + 1);
    resetAutoPlay();
  });

  // Keyboard support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && isInViewport(track)) goTo(current - 1);
    if (e.key === 'ArrowRight' && isInViewport(track)) goTo(current + 1);
  });

  // Auto-play
  function startAutoPlay() {
    stopAutoPlay();
    autoPlay = setInterval(() => goTo(current + 1), 5000);
  }

  function stopAutoPlay() {
    clearInterval(autoPlay);
  }

  function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  // Pause on hover
  const slider = document.querySelector('.testimonial-slider');
  slider.addEventListener('mouseenter', stopAutoPlay);
  slider.addEventListener('mouseleave', startAutoPlay);

  // Touch/swipe support
  let startX = 0;
  slider.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    stopAutoPlay();
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 50) {
      goTo(current + (diff < 0 ? 1 : -1));
    }
    startAutoPlay();
  }, { passive: true });

  function isInViewport(el) {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  startAutoPlay();
}


// ==========================================
// 7. COUNTER ANIMATION
// ==========================================
function initCounterAnimation() {
  const counters = document.querySelectorAll('.number');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target);
        if (isNaN(target)) return;

        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target) {
  const duration = 2000; // ms
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    el.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(update);
}


// ==========================================
// 8. PARALLAX
// ==========================================
function initParallax() {
  const bg = document.getElementById('parallaxBg');
  if (!bg) return;

  window.addEventListener('scroll', () => {
    const rect = bg.parentElement.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    const offset = rect.top * 0.3;
    bg.style.transform = `translateY(${offset}px)`;
  }, { passive: true });
}


// ==========================================
// 9. PRODUCT VARIANT SELECTOR
// ==========================================
function initProductVariants() {
  const dots = document.querySelectorAll('.variant-dot');
  if (!dots.length) return;

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      dots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');

      // Simple visual feedback - pulse the product glow
      const glow = document.querySelector('.product-glow');
      if (glow) {
        glow.style.animation = 'none';
        glow.offsetHeight; // reflow
        glow.style.animation = 'pulseGlow 4s ease-in-out infinite';
      }
    });
  });
}


// ==========================================
// 10. FORM HANDLING
// ==========================================
function initForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;

    btn.textContent = '✓ 已发送，感谢您的留言';
    btn.style.background = 'linear-gradient(135deg, #6b8e6b, #8fbc8f)';
    btn.style.color = '#fff';
    btn.style.pointerEvents = 'none';

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.style.color = '';
      btn.style.pointerEvents = '';
      form.reset();
    }, 3000);
  });

  // Input focus effects
  form.querySelectorAll('input, select').forEach(el => {
    el.addEventListener('focus', function() {
      this.parentElement.style.transform = 'scale(1.01)';
      this.parentElement.style.transition = 'transform 0.2s ease';
    });
    el.addEventListener('blur', function() {
      this.parentElement.style.transform = 'scale(1)';
    });
  });
}


// ==========================================
// 12. IMAGE FALLBACK — Handle external image load failures
// ==========================================
function initImageFallback() {
  const fallbackSrc = 'images/placeholder.svg';
  document.querySelectorAll('img').forEach(img => {
    // Skip SVGs loaded from local paths (products)
    if (img.src.includes('/images/') && !img.src.includes('unsplash')) return;

    img.addEventListener('error', function onImgError() {
      if (this.src !== fallbackSrc) {
        this.src = fallbackSrc;
      }
    });
  });
}


// ==========================================
// 13. SMOOTH SCROLL (for any anchor)
// ==========================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const headerOffset = 80;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      }
    });
  });
}
