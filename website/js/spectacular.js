/**
 * SPECTACULAR EFFECTS - HEAL Landing Page
 * Mind-blowing interactive animations and effects
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize all spectacular effects
  initParticleCanvas();
  initCursorEffects();
  initMagneticButtons();
  initTiltEffects();
  initCounterAnimations();
  initScrollAnimations();
  initTimelineProgress();
  initCardGlowEffects();
  initSmoothScrolling();
  initScrollTopProgress();
});

/* ============================================
   Particle Canvas with Connecting Lines
   ============================================ */
function initParticleCanvas() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null, radius: 150 };
  const particleCount = window.innerWidth < 768 ? 50 : 100;
  const connectionDistance = 150;

  // Resize canvas
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Track mouse
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Particle class
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.baseX = this.x;
      this.baseY = this.y;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.density = Math.random() * 30 + 1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.6)';
      ctx.fill();
    }

    update() {
      // Mouse interaction
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const force = (mouse.radius - distance) / mouse.radius;
          const directionX = forceDirectionX * force * this.density * 0.6;
          const directionY = forceDirectionY * force * this.density * 0.6;

          this.x -= directionX;
          this.y -= directionY;
        }
      }

      // Return to base position
      const dx = this.baseX - this.x;
      const dy = this.baseY - this.y;
      this.x += dx * 0.05;
      this.y += dy * 0.05;

      // Slow drift
      this.baseX += this.speedX;
      this.baseY += this.speedY;

      // Boundary check
      if (this.baseX < 0 || this.baseX > canvas.width) this.speedX *= -1;
      if (this.baseY < 0 || this.baseY > canvas.height) this.speedY *= -1;

      this.draw();
    }
  }

  // Create particles
  function createParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }
  createParticles();

  // Draw connections
  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < connectionDistance) {
          const opacity = 1 - distance / connectionDistance;
          ctx.strokeStyle = `rgba(16, 185, 129, ${opacity * 0.3})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(particle => particle.update());
    connectParticles();

    requestAnimationFrame(animate);
  }
  animate();
}

/* ============================================
   Custom Cursor Effects
   ============================================ */
function initCursorEffects() {
  const cursorGlow = document.getElementById('cursorGlow');
  const cursorTrail = document.getElementById('cursorTrail');

  if (!cursorGlow || !cursorTrail || window.innerWidth < 768) return;

  let mouseX = 0, mouseY = 0;
  let glowX = 0, glowY = 0;
  let trailX = 0, trailY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorGlow.classList.add('active');
    cursorTrail.classList.add('active');
  });

  document.addEventListener('mouseleave', () => {
    cursorGlow.classList.remove('active');
    cursorTrail.classList.remove('active');
  });

  // Smooth follow animation
  function animateCursor() {
    // Glow follows slowly
    glowX += (mouseX - glowX) * 0.1;
    glowY += (mouseY - glowY) * 0.1;
    cursorGlow.style.left = glowX + 'px';
    cursorGlow.style.top = glowY + 'px';

    // Trail follows faster
    trailX += (mouseX - trailX) * 0.2;
    trailY += (mouseY - trailY) * 0.2;
    cursorTrail.style.left = trailX + 'px';
    cursorTrail.style.top = trailY + 'px';

    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Scale effect on interactive elements
  const interactiveElements = document.querySelectorAll('a, button, .magnetic-btn');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorTrail.style.transform = 'translate(-50%, -50%) scale(2)';
      cursorTrail.style.opacity = '0.4';
    });
    el.addEventListener('mouseleave', () => {
      cursorTrail.style.transform = 'translate(-50%, -50%) scale(1)';
      cursorTrail.style.opacity = '0.8';
    });
  });
}

/* ============================================
   Magnetic Button Effects
   ============================================ */
function initMagneticButtons() {
  const magneticBtns = document.querySelectorAll('.magnetic-btn');

  magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;

      const btnContent = btn.querySelector('.btn-content, .btn-text');
      if (btnContent) {
        btnContent.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`;
      }
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
      const btnContent = btn.querySelector('.btn-content, .btn-text');
      if (btnContent) {
        btnContent.style.transform = 'translate(0, 0)';
      }
    });

    // Ripple effect on click
    btn.addEventListener('click', (e) => {
      const ripple = document.createElement('span');
      ripple.classList.add('btn-ripple');
      const rect = btn.getBoundingClientRect();
      ripple.style.left = e.clientX - rect.left + 'px';
      ripple.style.top = e.clientY - rect.top + 'px';
      btn.appendChild(ripple);

      setTimeout(() => ripple.remove(), 600);
    });
  });
}

/* ============================================
   3D Tilt Effects for Cards
   ============================================ */
function initTiltEffects() {
  const tiltElements = document.querySelectorAll('[data-tilt]');

  tiltElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;

      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;

      // Update glow position
      const glow = el.querySelector('.card-glow');
      if (glow) {
        const percentX = (x / rect.width) * 100;
        const percentY = (y / rect.height) * 100;
        glow.style.setProperty('--mouse-x', percentX + '%');
        glow.style.setProperty('--mouse-y', percentY + '%');
      }
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    });
  });
}

/* ============================================
   Counter Animations
   ============================================ */
function initCounterAnimations() {
  const counters = document.querySelectorAll('.counter');

  const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
        animateCounter(entry.target);
        entry.target.classList.add('counted');
      }
    });
  }, observerOptions);

  counters.forEach(counter => counterObserver.observe(counter));

  function animateCounter(counter) {
    const target = parseInt(counter.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const updateCounter = () => {
      current += step;
      if (current < target) {
        counter.textContent = Math.floor(current).toLocaleString();
        requestAnimationFrame(updateCounter);
      } else {
        counter.textContent = target.toLocaleString();
      }
    };

    updateCounter();
  }
}

/* ============================================
   Scroll-Triggered Animations
   ============================================ */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('[data-animate]');

  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const animationType = entry.target.dataset.animate;
        entry.target.classList.add('animated', `animate-${animationType}`);
        scrollObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => {
    el.style.opacity = '0';
    scrollObserver.observe(el);
  });

  // Add animation styles dynamically
  const style = document.createElement('style');
  style.textContent = `
    .animate-fade-in-up {
      animation: fadeInUp 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    .animate-fade-in-right {
      animation: fadeInRight 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    .animate-fade-in-left {
      animation: fadeInLeft 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(40px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeInRight {
      from { opacity: 0; transform: translateX(40px); }
      to { opacity: 1; transform: translateX(0); }
    }
    @keyframes fadeInLeft {
      from { opacity: 0; transform: translateX(-40px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `;
  document.head.appendChild(style);
}

/* ============================================
   Timeline Progress Animation
   ============================================ */
function initTimelineProgress() {
  const timeline = document.getElementById('timelineProgress');
  if (!timeline) return;

  const stepsSection = document.querySelector('.how-it-works');
  if (!stepsSection) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Animate timeline progress
        setTimeout(() => {
          timeline.style.width = '100%';
        }, 500);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  observer.observe(stepsSection);
}

/* ============================================
   Card Glow Effects on Mouse Move
   ============================================ */
function initCardGlowEffects() {
  const cards = document.querySelectorAll('.glass-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      card.style.setProperty('--mouse-x', x + '%');
      card.style.setProperty('--mouse-y', y + '%');
    });
  });
}

/* ============================================
   Smooth Scrolling
   ============================================ */
function initSmoothScrolling() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offsetTop = target.offsetTop - 80;

        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ============================================
   Scroll Top Button with Progress
   ============================================ */
function initScrollTopProgress() {
  // Logic moved to main.js and simplified as requested (no progress tracking)
}

/* ============================================
   Parallax Effects on Scroll
   ============================================ */
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Parallax for orbs
  const orbs = document.querySelectorAll('.orb');
  orbs.forEach((orb, index) => {
    const speed = 0.05 + index * 0.02;
    orb.style.transform = `translateY(${scrollY * speed}px)`;
  });

  // Parallax for aurora
  const auroras = document.querySelectorAll('.aurora');
  auroras.forEach((aurora, index) => {
    const speed = 0.03 + index * 0.01;
    aurora.style.transform = `translateY(${scrollY * speed}px)`;
  });

  // Hero parallax
  const heroVisual = document.querySelector('.hero-visual-wrapper');
  if (heroVisual && scrollY < window.innerHeight) {
    heroVisual.style.transform = `translateY(${scrollY * 0.1}px)`;
  }
});

/* ============================================
   Navbar Scroll Effect Enhancement
   ============================================ */
let lastScrollY = 0;
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const currentScrollY = window.scrollY;

  // Hide/Show navbar on scroll - DISABLED
  // if (currentScrollY > lastScrollY && currentScrollY > 200) {
  //   navbar.style.transform = 'translateY(-100%)';
  // } else {
  //   navbar.style.transform = 'translateY(0)';
  // }

  // Add backdrop on scroll
  if (currentScrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  lastScrollY = currentScrollY;
});

/* ============================================
   Enhanced Typewriter Effect with Auto-Reset
   ============================================ */
function initTypewriter() {
  const typewriterElements = document.querySelectorAll('.typewriter-text');

  typewriterElements.forEach(el => {
    const text = el.getAttribute('data-text') || el.textContent;
    const container = el.closest('.typewriter-container') || el.parentElement;

    // Store original text and set min-height to prevent layout shift
    el.setAttribute('data-text', text);

    // Calculate and set fixed height based on text content
    const tempSpan = document.createElement('span');
    tempSpan.style.visibility = 'hidden';
    tempSpan.style.position = 'absolute';
    tempSpan.style.whiteSpace = 'normal';
    tempSpan.style.width = container.offsetWidth + 'px';
    tempSpan.style.fontSize = window.getComputedStyle(el).fontSize;
    tempSpan.style.lineHeight = window.getComputedStyle(el).lineHeight;
    tempSpan.textContent = text;
    document.body.appendChild(tempSpan);
    const textHeight = tempSpan.offsetHeight;
    document.body.removeChild(tempSpan);

    if (container) {
      container.style.minHeight = 'auto'; // Let it be natural or set a reasonable default
      // Only set specific height if we have a valid measurement
      if (textHeight > 0) {
        container.style.minHeight = (textHeight + 10) + 'px';
      }
    }

    let index = 0;
    const typingSpeed = 25;
    const deletingSpeed = 15;
    const pauseAfterTyping = 4000;
    const pauseAfterDeleting = 1000;
    let isTyping = true;
    let timeoutId = null;
    let isInView = false;

    function type() {
      if (!isInView) {
        timeoutId = null;
        return;
      }

      if (isTyping) {
        if (index < text.length) {
          el.textContent = text.substring(0, index + 1);
          el.classList.add('typing');
          el.classList.remove('typing-complete');
          index++;
          timeoutId = setTimeout(type, typingSpeed);
        } else {
          // Typing complete - pause then start deleting
          el.classList.remove('typing');
          el.classList.add('typing-complete');
          isTyping = false;
          timeoutId = setTimeout(type, pauseAfterTyping);
        }
      } else {
        if (index > 0) {
          el.textContent = text.substring(0, index - 1);
          el.classList.add('typing');
          el.classList.remove('typing-complete');
          index--;
          timeoutId = setTimeout(type, deletingSpeed);
        } else {
          // Deleting complete - pause then start typing again
          el.classList.remove('typing');
          isTyping = true;
          timeoutId = setTimeout(type, pauseAfterDeleting);
        }
      }
    }

    // Start typing when element is visible
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          isInView = true;
          if (timeoutId === null) {
            if (index === 0 && isTyping) el.textContent = '';
            el.classList.add('typing');
            timeoutId = setTimeout(type, 500);
          }
        } else {
          isInView = false;
          // Don't clear timeout - continue where we left off when back in view
        }
      });
    }, { threshold: 0.1 });

    observer.observe(el);
  });
}

// Initialize typewriter after DOM content loads
document.addEventListener('DOMContentLoaded', initTypewriter);

/* ============================================
   Loading Animation
   ============================================ */
window.addEventListener('load', () => {
  document.body.classList.add('loaded');

  // Reveal hero elements with staggered animation
  const heroElements = document.querySelectorAll('.hero-badge, .hero-title, .hero-description, .hero-cta, .hero-stats');
  heroElements.forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 200 + index * 150);
  });
});


/* ============================================
   Text Scramble Effect (Optional Enhancement)
   ============================================ */
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }

  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise(resolve => this.resolve = resolve);
    this.queue = [];

    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 40);
      const end = start + Math.floor(Math.random() * 40);
      this.queue.push({ from, to, start, end });
    }

    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }

  update() {
    let output = '';
    let complete = 0;

    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];

      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="scramble">${char}</span>`;
      } else {
        output += from;
      }
    }

    this.el.innerHTML = output;

    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }

  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

// Apply text scramble - REMOVED AS REQUESTED
// const brandText = document.querySelector('.brand-text');
// if (brandText) {
//   const scrambler = new TextScramble(brandText);
//   const originalText = brandText.textContent;
//
//   brandText.addEventListener('mouseenter', () => {
//     scrambler.setText(originalText);
//   });
// }

console.log('Spectacular effects initialized successfully!');
