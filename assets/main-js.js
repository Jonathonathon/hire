document.addEventListener('DOMContentLoaded', () => {
  // --- Dark Mode Toggle ---
  const body = document.body;
  const toggleBtn = document.getElementById('mode-toggle');

  if (toggleBtn) {
    const toggleIcon = toggleBtn.querySelector('i');
    const toggleLabel = toggleBtn.querySelector('span');

    const applyTheme = (isDark) => {
      body.classList.toggle('dark-mode', isDark);
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      if (toggleLabel) {
        toggleLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      } else {
        toggleBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      }
      if (toggleIcon) {
        toggleIcon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      }
    };

    applyTheme(localStorage.getItem('theme') === 'dark');

    toggleBtn.addEventListener('click', () => {
      const isDark = !body.classList.contains('dark-mode');
      applyTheme(isDark);
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  // --- Expandable Case Study Image Modal ---
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');
  const modalCloseBtn = modal ? modal.querySelector('.modal-close') : null;

  if (modal && modalImg) {
    const closeModal = () => {
      modal.classList.remove('active');
    };

    document.querySelectorAll('.case figure img').forEach((img) => {
      img.addEventListener('click', () => {
        modalImg.src = img.src;
        modalImg.alt = img.alt || 'Expanded preview';
        modal.classList.add('active');
      });
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target === modalCloseBtn) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  // --- Email Button & Animated Envelope ---
  const emailBtn = document.getElementById('email-button');
  if (emailBtn) {
    emailBtn.addEventListener('click', () => {
      window.location.href = 'mailto:jonathonblevins@gmail.com';
    });
  }

  const mailIcon = document.getElementById('mail-icon');
  if (mailIcon && typeof gsap !== 'undefined') {
    const envLid = document.getElementById('env-lid');
    const envPaper = document.getElementById('env-paper');
    const lines = [
      document.getElementById('env-line-1'),
      document.getElementById('env-line-2'),
      document.getElementById('env-line-3'),
    ].filter(Boolean);

    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'back.out(1.7)' },
    });

    tl.to(envLid, {
      duration: 0.3,
      scaleY: -1,
      y: 1.5,
    })
      .fromTo(
        envPaper,
        { transformOrigin: '50% 100%', scaleY: 0 },
        { duration: 0.4, scaleY: 1 },
        '-=0.25'
      )
      .fromTo(
        lines,
        { transformOrigin: '50% 50%', scaleX: 0 },
        { duration: 0.3, scaleX: 1, stagger: -0.09 }
      );

    const toggleEnvelope = () => {
      const isToggled = mailIcon.classList.toggle('toggled');
      if (isToggled) {
        tl.play();
      } else {
        tl.reverse();
      }
    };

    mailIcon.addEventListener('click', (e) => {
      e.preventDefault();
      toggleEnvelope();
    });

    mailIcon.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleEnvelope();
      }
    });
  }

  // --- Professional Experience Slider ---
  const slider = document.querySelector('.slider-track');
  const leftArrow = document.querySelector('.arrow.left');
  const rightArrow = document.querySelector('.arrow.right');
  const dotsContainer = document.querySelector('.slider-dots');
  const caseCards = Array.from(document.querySelectorAll('.case'));

  if (slider && leftArrow && rightArrow && dotsContainer && caseCards.length) {
    let currentIndex = 0;

    const getSlideStride = () => {
      const gap = parseFloat(getComputedStyle(slider).columnGap || getComputedStyle(slider).gap) || 24;
      return caseCards[0].offsetWidth + gap;
    };

    const updateDots = (index) => {
      dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
        const isActive = i === index;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-selected', String(isActive));
      });
    };

    const scrollToIndex = (index) => {
      const offset = index * getSlideStride();
      slider.scrollTo({ left: offset, behavior: 'smooth' });
      currentIndex = index;
      updateDots(currentIndex);
    };

    caseCards.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.classList.add('dot');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
      dot.setAttribute('aria-selected', String(index === 0));
      if (index === 0) dot.classList.add('active');
      dot.addEventListener('click', () => scrollToIndex(index));
      dotsContainer.appendChild(dot);
    });

    leftArrow.addEventListener('click', () => {
      scrollToIndex((currentIndex - 1 + caseCards.length) % caseCards.length);
    });

    rightArrow.addEventListener('click', () => {
      scrollToIndex((currentIndex + 1) % caseCards.length);
    });

    slider.addEventListener('scroll', () => {
      const stride = getSlideStride();
      if (!stride) return;
      const newIndex = Math.max(0, Math.min(caseCards.length - 1, Math.round(slider.scrollLeft / stride)));
      if (newIndex !== currentIndex) {
        currentIndex = newIndex;
        updateDots(currentIndex);
      }
    });

    window.addEventListener('resize', () => {
      scrollToIndex(currentIndex);
    });
  }

  // --- Cat Cards Toggle ---
  document.querySelectorAll('.cat-card').forEach((card) => {
    const wrapper = card.querySelector('.arrow-wrapper');

    const toggleCard = () => {
      const expanded = card.classList.toggle('expanded');
      card.setAttribute('aria-expanded', String(expanded));
      if (wrapper) {
        wrapper.classList.toggle('flipped', expanded);
      }
    };

    card.addEventListener('click', toggleCard);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard();
      }
    });
  });

  // --- Spotify Playlist Coverflow ---
  const spotifyIframe = document.getElementById('spotify-iframe');

  if (spotifyIframe) {
    document.querySelectorAll('.swiper-slide').forEach((slide) => {
      const selectPlaylist = () => {
        const playlistId = slide.dataset.id;
        const embedType = slide.dataset.type;
        if (playlistId && embedType) {
          spotifyIframe.src = `https://open.spotify.com/embed/${embedType}/${playlistId}?utm_source=generator`;
        }
      };

      slide.addEventListener('click', selectPlaylist);
      slide.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPlaylist();
        }
      });
    });
  }

  const swiperContainer = document.querySelector('.swiper');
  if (swiperContainer && typeof Swiper !== 'undefined') {
    new Swiper('.swiper', {
      effect: 'coverflow',
      centeredSlides: true,
      slidesPerView: 'auto',
      grabCursor: true,
      spaceBetween: 40,
      coverflowEffect: {
        rotate: 25,
        stretch: 0,
        depth: 50,
        modifier: 1,
        slideShadows: false,
      },
    });
  }
});
