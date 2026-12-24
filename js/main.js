/**
 * MAIN CONTROLLER
 * Theme engine, dynamic typewriter, 3D tilt effects, skill filters & contact handling.
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. THEME SWITCHER
  // ==========================================
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const htmlRoot = document.documentElement;
  const currentTheme = localStorage.getItem('site_theme') || 'dark';

  function setTheme(theme) {
    if (theme === 'light') {
      htmlRoot.setAttribute('data-theme', 'light');
      if (themeToggleBtn) {
        themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        themeToggleBtn.setAttribute('title', 'Switch to Cyber Dark Mode');
      }
    } else {
      htmlRoot.removeAttribute('data-theme');
      if (themeToggleBtn) {
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
        themeToggleBtn.setAttribute('title', 'Switch to Pearlescent Light Mode');
      }
    }
    localStorage.setItem('site_theme', theme);
  }

  setTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isLight = htmlRoot.getAttribute('data-theme') === 'light';
      setTheme(isLight ? 'dark' : 'light');
      if (window.audioFx) window.audioFx.playClick();
    });
  }

  // ==========================================
  // 2. SOUND EFFECTS TOGGLE
  // ==========================================
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  function updateSoundIcon() {
    if (!soundToggleBtn || !window.audioFx) return;
    const isMuted = window.audioFx.isMuted;
    soundToggleBtn.innerHTML = isMuted 
      ? '<i class="fas fa-volume-mute"></i>' 
      : '<i class="fas fa-volume-up"></i>';
    soundToggleBtn.setAttribute('title', isMuted ? 'Unmute Audio UI Effects' : 'Mute Audio UI Effects');
  }

  updateSoundIcon();

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      if (window.audioFx) {
        const muted = window.audioFx.toggleMute();
        updateSoundIcon();
        if (!muted) window.audioFx.playClick();
      }
    });
  }

  // ==========================================
  // 3. TOAST NOTIFICATION UTILITY
  // ==========================================
  window.showToast = function (message) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="fas fa-check-circle" style="color:var(--accent-cyan);"></i> ${message}`;
    toast.classList.add('show');
    if (window.audioFx) window.audioFx.playClick();

    setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  };

  // ==========================================
  // 5. 3D TILT EFFECT ON PHOTO CARD
  // ==========================================
  const photoCard = document.querySelector('.hero-photo-card');
  if (photoCard) {
    const handleMove = (e) => {
      const rect = photoCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;

      photoCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    };

    const handleLeave = () => {
      photoCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };

    photoCard.addEventListener('mousemove', handleMove);
    photoCard.addEventListener('mouseleave', handleLeave);
  }

  // ==========================================
  // 6. SKILLS FILTER TABS
  // ==========================================
  const skillFilterBtns = document.querySelectorAll('.skills-filter-tabs .filter-tab-btn:not(.project-filter-btn)');
  const skillCards = document.querySelectorAll('.skill-card');

  skillFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      skillFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      skillCards.forEach(card => {
        if (filter === 'all' || (card.dataset.category && card.dataset.category.includes(filter))) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });

      if (window.audioFx) window.audioFx.playClick();
    });
  });

  // ==========================================
  // 6b. PROJECTS FILTER TABS (ALL, HACKINDIA, AI, PRODUCTION)
  // ==========================================
  const projectFilterBtns = document.querySelectorAll('.project-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  projectFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      projectFilterBtns.forEach(option => {
        option.classList.toggle('active', option === btn);
        option.setAttribute('aria-pressed', String(option === btn));
      });
      projectCards.forEach(card => {
        const matches = filter === 'all' || (filter === 'featured'
          ? card.hasAttribute('data-featured')
          : card.dataset.category.split(' ').includes(filter));
        card.hidden = !matches;
      });

      if (window.audioFx) window.audioFx.playClick();
    });
  });

  // ==========================================
  // 7. COPY CONTACT ACTIONS
  // ==========================================
  document.querySelectorAll('.copy-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.copy;
      if (target) {
        Promise.resolve().then(() => navigator.clipboard.writeText(target)).then(() => {
          window.showToast(`Copied to clipboard: ${target}`);
        }).catch(() => {
          window.showToast(`Copy manually: ${target}`);
        });
      }
    });
  });

  // ==========================================
  // 8. CONTACT FORM SUBMISSION
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const status = document.getElementById('contact-status');
    const submitButton = contactForm.querySelector('[type="submit"]');
    const submitLabel = document.getElementById('contact-submit-label');

    contactForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (submitButton.disabled) return;

      const fields = new FormData(contactForm);
      submitButton.disabled = true;
      submitLabel.textContent = 'Sending…';
      status.textContent = '';
      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: fields,
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(15000)
        });
        if (response.ok) {
          status.textContent = 'Thanks. Your message was submitted.';
          // Preserve any edits made while the request was in flight.
          const unchanged = Array.from(new FormData(contactForm)).every(([key, value]) => fields.get(key) === value);
          if (unchanged) contactForm.reset();
        } else if (response.status === 429) {
          status.textContent = 'Please wait a moment and try again. Your draft is still here.';
        } else {
          status.textContent = 'The form could not submit your message. Try again or email opbitu855@gmail.com.';
        }
      } catch {
        status.textContent = 'Could not confirm submission. Your draft is still here. You can email opbitu855@gmail.com.';
      } finally {
        submitButton.disabled = false;
        submitLabel.textContent = 'Send message';
      }
    });
  }

  // ==========================================
  // 9. NAVBAR SCROLL & ACTIVE LINK HIGHLIGHT
  // ==========================================
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  });

  // Mobile navigation uses a modal so the background is inert while it is open.
  const menuButton = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  const closeButton = document.getElementById('mobile-drawer-close');
  const mobileNavLayout = window.matchMedia('(max-width: 1024px)');

  menuButton.addEventListener('click', () => {
    drawer.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
    if (window.audioFx) window.audioFx.playModalOpen();
  });

  closeButton.addEventListener('click', () => drawer.close());
  drawer.addEventListener('close', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    if (mobileNavLayout.matches) menuButton.focus({ preventScroll: true });
    if (window.audioFx) window.audioFx.playClick();
  });

  drawer.addEventListener('click', event => {
    const bounds = drawer.getBoundingClientRect();
    const outside = event.target === drawer && (
      event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom
    );
    if (outside || event.target.closest('a')) drawer.close();
  });

  drawer.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = drawer.querySelectorAll('button, a[href]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  mobileNavLayout.addEventListener('change', event => {
    if (!event.matches && drawer.open) drawer.close();
  });

  const mobileDisclosures = document.querySelectorAll('.mobile-disclosure');
  const compactLayout = window.matchMedia('(max-width: 768px)');

  function setDisclosure(button, expanded) {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    button.setAttribute('aria-expanded', String(expanded));
    panel.hidden = !expanded;
  }

  function revealLinkedDetails() {
    const id = window.location.hash.slice(1);
    const target = document.getElementById(id);
    const panel = target?.closest('.mobile-disclosure-panel[hidden]');
    if (!panel) return;

    const button = Array.from(mobileDisclosures).find(control =>
      control.getAttribute('aria-controls') === panel.id
    );
    if (!button) return;

    setDisclosure(button, true);
    target.scrollIntoView();
  }

  function syncDisclosures() {
    mobileDisclosures.forEach(button => {
      button.hidden = !compactLayout.matches;
      setDisclosure(button, !compactLayout.matches);
    });
    revealLinkedDetails();
  }

  mobileDisclosures.forEach(button => {
    button.addEventListener('click', () => {
      setDisclosure(button, button.getAttribute('aria-expanded') !== 'true');
    });
  });
  compactLayout.addEventListener('change', syncDisclosures);
  window.addEventListener('hashchange', revealLinkedDetails);
  syncDisclosures();
});
