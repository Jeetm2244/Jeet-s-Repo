(function () {
      const EMAIL = 'vishwajitmodiwale123@gmail.com';
      const root = document.documentElement;
      const scrollProgress = document.getElementById('scrollProgress');
      const navPill = document.getElementById('navPill');
      const themeToggle = document.getElementById('themeToggle');
      const themeIcon = document.getElementById('themeIcon');
      const menuToggle = document.getElementById('menuToggle');
      const mobileDrawer = document.getElementById('mobileDrawer');
      const toast = document.getElementById('toast');
      const toastText = document.getElementById('toastText');
      let toastTimer = null;

      /* ----------------------------------------------------------
         1. THEME TOGGLE (with safe localStorage)
         ---------------------------------------------------------- */
      function setThemeIcon(theme) {
        if (theme === 'light') {
          themeIcon.innerHTML = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>';
        } else {
          themeIcon.innerHTML =
            '<circle cx="12" cy="12" r="4"></circle>' +
            '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
        }
      }

      try {
        const saved = localStorage.getItem('vm-theme');
        if (saved === 'light' || saved === 'dark') {
          root.setAttribute('data-theme', saved);
          setThemeIcon(saved);
        }
      } catch (e) {}

      themeToggle.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        setThemeIcon(next);
        try {
          localStorage.setItem('vm-theme', next);
        } catch (e) {}
      });

      /* ----------------------------------------------------------
         2. MOBILE DRAWER
         ---------------------------------------------------------- */
      function toggleDrawer(forceOpen) {
        const isOpen = typeof forceOpen === 'boolean'
          ? forceOpen
          : !mobileDrawer.classList.contains('open');
        mobileDrawer.classList.toggle('open', isOpen);
        mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
        menuToggle.setAttribute('aria-expanded', String(isOpen));
      }

      menuToggle.addEventListener('click', () => toggleDrawer());
      mobileDrawer.addEventListener('click', (e) => {
        if (e.target === mobileDrawer || e.target.closest('a')) {
          toggleDrawer(false);
        }
      });

      /* ----------------------------------------------------------
         3. SCROLL PROGRESS BAR & ACTIVE NAV SPY
         ---------------------------------------------------------- */
      const sectionIds = ['profile', 'experience', 'education', 'certification', 'contact'];
      const navLinks = document.querySelectorAll('[data-section]');

      function onScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        scrollProgress.style.width = pct.toFixed(1) + '%';
        navPill.classList.toggle('scrolled', scrollTop > 24);

        let current = sectionIds[0];
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 160) {
            current = id;
          }
        }
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('data-section') === current);
        });
      }

      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      /* ----------------------------------------------------------
         4. MOUSE SPOTLIGHT ON GLASS CARDS
         ---------------------------------------------------------- */
      document.querySelectorAll('.glass-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
          card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
        });
      });

      /* ----------------------------------------------------------
         5. COPY EMAIL WITH FALLBACK & TOAST
         ---------------------------------------------------------- */
      function showToast(message) {
        toastText.textContent = message;
        toast.classList.add('show');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
      }

      function copyEmail() {
        const fallback = () => {
          const ta = document.createElement('textarea');
          ta.value = EMAIL;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
            showToast('Email copied: ' + EMAIL);
          } catch (e) {
            showToast(EMAIL);
          }
          document.body.removeChild(ta);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(EMAIL)
            .then(() => showToast('Email copied: ' + EMAIL))
            .catch(fallback);
        } else {
          fallback();
        }
      }

      document.getElementById('copyEmailBtn').addEventListener('click', copyEmail);
      document.getElementById('quickCopyBtn').addEventListener('click', copyEmail);

      /* ----------------------------------------------------------
         6. EXPERIENCE FILTER PILLS
         ---------------------------------------------------------- */
      const filterPills = document.querySelectorAll('.filter-pill');
      const timelineItems = document.querySelectorAll('.timeline-item');

      filterPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const filter = pill.getAttribute('data-filter');
          filterPills.forEach((p) => p.classList.toggle('active', p === pill));
          timelineItems.forEach((item) => {
            const tags = (item.getAttribute('data-tags') || '').split(' ');
            const match = filter === 'all' || tags.includes(filter);
            item.classList.toggle('hidden-item', !match);
          });
        });
      });

      /* ----------------------------------------------------------
         7. EXPAND / COLLAPSE EXPERIENCE CARDS
         ---------------------------------------------------------- */
      const expCards = document.querySelectorAll('.exp-card');
      const toggleAllBtn = document.getElementById('toggleAllExpBtn');

      function updateToggleAllLabel() {
        const anyOpen = Array.from(expCards).some((c) => c.getAttribute('data-open') === 'true');
        toggleAllBtn.innerHTML = anyOpen
          ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"></path><path d="m7 9 5-5 5 5"></path></svg> Collapse Roles'
          : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 20 5-5 5 5"></path><path d="m7 4 5 5 5-5"></path></svg> Expand Roles';
      }

      expCards.forEach((card) => {
        const header = card.querySelector('.exp-top');
        const toggle = () => {
          const open = card.getAttribute('data-open') === 'true';
          card.setAttribute('data-open', String(!open));
          header.setAttribute('aria-expanded', String(!open));
          updateToggleAllLabel();
        };
        header.addEventListener('click', toggle);
        header.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        });
      });

      toggleAllBtn.addEventListener('click', () => {
        const anyOpen = Array.from(expCards).some((c) => c.getAttribute('data-open') === 'true');
        expCards.forEach((card) => {
          card.setAttribute('data-open', String(!anyOpen));
          card.querySelector('.exp-top').setAttribute('aria-expanded', String(!anyOpen));
        });
        updateToggleAllLabel();
      });

      /* ----------------------------------------------------------
         8. SCROLL REVEAL & ANIMATED LANGUAGE BARS
         ---------------------------------------------------------- */
      const revealEls = document.querySelectorAll('.reveal');
      const progressFills = document.querySelectorAll('.progress-fill');

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                if (entry.target.classList.contains('lang-card')) {
                  const bar = entry.target.querySelector('.progress-fill');
                  if (bar) bar.style.width = bar.getAttribute('data-width');
                }
                io.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
        );
        revealEls.forEach((el) => io.observe(el));
      } else {
        revealEls.forEach((el) => el.classList.add('visible'));
        progressFills.forEach((bar) => { bar.style.width = bar.getAttribute('data-width'); });
      }
    })();
