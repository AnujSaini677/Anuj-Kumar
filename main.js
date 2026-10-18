/**
 * ANUJ KUMAR PORTFOLIO — SMOOTH SCROLL FRAME ANIMATION CONTROLLER
 * 
 * Features:
 * - Ultra-smooth 60/120fps HTML5 Canvas background renderer with devicePixelRatio & 'cover' aspect ratio.
 * - Lenis momentum scrolling + RAF linear interpolation (LERP: 0.09) for buttery glide.
 * - Dynamic scroll mapping: seamlessly synchronizes all 239 video frames across the entire portfolio journey.
 * - Progressive buffer: instant Frame 0 render, background async decoding off-thread.
 * - Interactive Work Process timeline activation based on scroll position.
 * - Keyboard navigation & click/drag scrub bar.
 */

(function () {
  'use strict';

  // --- Configuration ---
  const CONFIG = {
    totalFrames: 239,
    framePrefix: 'frame_',
    webpFolder: 'frames_webp',
    pngFolder: 'frames',
    lerpFactor: 0.09, // Luxurious deceleration factor
  };

  // --- DOM Elements ---
  const canvas = document.getElementById('animation-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const loader = document.getElementById('loader');
  const loaderPercent = document.getElementById('loader-percent');
  const loaderBarFill = document.getElementById('loader-bar-fill');
  const scrollHint = document.getElementById('scroll-hint');
  const hudCounter = document.getElementById('hud-counter');
  const progressFill = document.getElementById('progress-fill');
  const heroBgTitle = document.querySelector('.hero-bg-title');
  const processSteps = document.querySelectorAll('.process-step');

  // --- State ---
  const images = new Array(CONFIG.totalFrames);
  let loadedCount = 0;
  let useWebp = true;
  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnIndex = -1;
  let maxScroll = 1;
  let isReady = false;
  let lenisInstance = null;

  function formatIndex(index) {
    return String(index).padStart(6, '0');
  }

  function getFrameSrc(index, isWebp) {
    const padded = formatIndex(index);
    return isWebp
      ? `${CONFIG.webpFolder}/${CONFIG.framePrefix}${padded}.webp`
      : `${CONFIG.pngFolder}/${CONFIG.framePrefix}${padded}.png`;
  }

  // --- Canvas Sizing with Aspect 'Cover' ---
  let canvasWidth = 0;
  let canvasHeight = 0;
  let dpr = 1;

  function calculateMaxScroll() {
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.documentElement.scrollHeight,
      document.documentElement.offsetHeight
    );
    maxScroll = Math.max(1, docHeight - window.innerHeight);
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;

    canvas.width = Math.round(canvasWidth * dpr);
    canvas.height = Math.round(canvasHeight * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    calculateMaxScroll();

    // Redraw current frame
    lastDrawnIndex = -1;
    drawFrame(Math.round(currentFrame));
  }

  function drawFrame(frameIndex) {
    const idx = Math.max(0, Math.min(CONFIG.totalFrames - 1, frameIndex));
    const img = images[idx];

    let renderImg = (img && img.complete && img.naturalWidth > 0) ? img : null;
    if (!renderImg) {
      // Find nearest loaded frame as buffer fallback
      for (let offset = 1; offset < CONFIG.totalFrames; offset++) {
        const prev = images[idx - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          renderImg = prev;
          break;
        }
        const next = images[idx + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          renderImg = next;
          break;
        }
      }
    }

    if (!renderImg) return;
    if (idx === lastDrawnIndex) return;

    // Aspect ratio 'cover' computation
    const imgW = renderImg.naturalWidth;
    const imgH = renderImg.naturalHeight;
    const imgRatio = imgW / imgH;
    const canvasRatio = canvasWidth / canvasHeight;

    let renderW, renderH, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      renderW = canvasWidth;
      renderH = canvasWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvasHeight - renderH) / 2;
    } else {
      renderH = canvasHeight;
      renderW = canvasHeight * imgRatio;
      offsetX = (canvasWidth - renderW) / 2;
      offsetY = 0;
    }

    ctx.drawImage(renderImg, offsetX, offsetY, renderW, renderH);
    lastDrawnIndex = idx;
  }

  // --- Image Asset Preloader ---
  function preloadImages() {
    return new Promise((resolve) => {
      // Test WebP with frame 0
      const testImg = new Image();
      testImg.src = getFrameSrc(0, true);

      testImg.onload = () => {
        useWebp = true;
        images[0] = testImg;
        loadedCount = 1;
        updateLoadingProgress();
        drawFrame(0);
        loadRemainingFrames(resolve);
      };

      testImg.onerror = () => {
        console.warn('WebP frames not accessible, falling back to PNG sequence');
        useWebp = false;
        const fallback0 = new Image();
        fallback0.src = getFrameSrc(0, false);
        fallback0.onload = () => {
          images[0] = fallback0;
          loadedCount = 1;
          updateLoadingProgress();
          drawFrame(0);
          loadRemainingFrames(resolve);
        };
        fallback0.onerror = () => {
          loadRemainingFrames(resolve);
        };
      };
    });
  }

  function loadRemainingFrames(onComplete) {
    const remainingIndices = [];
    for (let i = 1; i < CONFIG.totalFrames; i++) {
      remainingIndices.push(i);
    }

    let completedRemaining = 0;
    const totalRemaining = remainingIndices.length;

    remainingIndices.forEach((i) => {
      const img = new Image();
      img.src = getFrameSrc(i, useWebp);

      const onImageLoaded = () => {
        images[i] = img;
        loadedCount++;
        completedRemaining++;
        updateLoadingProgress();

        if (completedRemaining === totalRemaining) {
          onComplete();
        }
      };

      img.onload = () => {
        if ('decode' in img) {
          img.decode().then(onImageLoaded).catch(onImageLoaded);
        } else {
          onImageLoaded();
        }
      };

      img.onerror = () => {
        if (useWebp) {
          const fallback = new Image();
          fallback.src = getFrameSrc(i, false);
          fallback.onload = () => {
            images[i] = fallback;
            loadedCount++;
            completedRemaining++;
            updateLoadingProgress();
            if (completedRemaining === totalRemaining) onComplete();
          };
          fallback.onerror = () => {
            completedRemaining++;
            if (completedRemaining === totalRemaining) onComplete();
          };
        } else {
          completedRemaining++;
          if (completedRemaining === totalRemaining) onComplete();
        }
      };
    });
  }

  function updateLoadingProgress() {
    const percent = Math.min(100, Math.round((loadedCount / CONFIG.totalFrames) * 100));
    if (loaderPercent) loaderPercent.textContent = `${percent}%`;
    if (loaderBarFill) loaderBarFill.style.width = `${percent}%`;

    if (loadedCount >= Math.min(25, CONFIG.totalFrames) && !isReady) {
      isReady = true;
      if (loader) loader.classList.add('loaded');
    }
  }

  // --- Scroll Target & Dynamic Interactions ---
  function updateScrollTarget(explicitScrollY) {
    calculateMaxScroll();
    const scrollY = (typeof explicitScrollY === 'number')
      ? explicitScrollY
      : (window.scrollY || window.pageYOffset || 0);

    const progress = Math.max(0, Math.min(1, scrollY / maxScroll));
    targetFrame = progress * (CONFIG.totalFrames - 1);

    // Update bottom scrub indicator
    if (progressFill) {
      progressFill.style.width = `${(progress * 100).toFixed(2)}%`;
    }

    // Hide scroll hint once user initiates scrolling
    if (scrollHint) {
      if (progress > 0.015) {
        scrollHint.classList.add('hidden');
      } else {
        scrollHint.classList.remove('hidden');
      }
    }

    // Subtle Parallax & Fade on Hero Content
    const heroContent = document.querySelector('.hero-plain-content');
    if (heroContent) {
      const heroOpacity = Math.max(0, 1 - (scrollY / 450));
      const heroTranslate = Math.min(50, scrollY * 0.12);
      heroContent.style.opacity = heroOpacity;
      heroContent.style.transform = `translateY(${heroTranslate}px)`;
    }

    // Highlight active Work Process step based on viewport position
    if (processSteps && processSteps.length > 0) {
      const triggerY = window.innerHeight * 0.65;
      processSteps.forEach((step) => {
        const rect = step.getBoundingClientRect();
        if (rect.top <= triggerY && rect.bottom >= 0) {
          step.querySelector('.step-num-icon')?.classList.add('active');
        } else {
          step.querySelector('.step-num-icon')?.classList.remove('active');
        }
      });
    }
  }

  // --- Smooth Physics RAF Render Loop ---
  function renderLoop() {
    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) > 0.0005) {
      currentFrame += diff * CONFIG.lerpFactor;
    } else {
      currentFrame = targetFrame;
    }

    const frameToDraw = Math.round(currentFrame);
    drawFrame(frameToDraw);

    // Update HUD counter
    if (hudCounter) {
      const displayIndex = String(frameToDraw + 1).padStart(3, '0');
      const totalDisplay = String(CONFIG.totalFrames).padStart(3, '0');
      const progressPercent = Math.round((frameToDraw / (CONFIG.totalFrames - 1)) * 100);
      hudCounter.innerHTML = `<span class="hud-counter-dot"></span> FRAME ${displayIndex} / ${totalDisplay} &nbsp;·&nbsp; ${progressPercent}%`;
    }

    requestAnimationFrame(renderLoop);
  }

  // --- Lenis Smooth Momentum Scroll Engine ---
  function initLenis() {
    if (typeof window.Lenis !== 'undefined') {
      lenisInstance = new window.Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.05,
        touchMultiplier: 1.6,
        infinite: false,
      });

      lenisInstance.on('scroll', (e) => {
        const scrollVal = (e && typeof e.scroll === 'number') ? e.scroll : window.scrollY;
        updateScrollTarget(scrollVal);
      });

      function lenisRaf(time) {
        lenisInstance.raf(time);
        requestAnimationFrame(lenisRaf);
      }
      requestAnimationFrame(lenisRaf);
    } else {
      window.addEventListener('scroll', () => updateScrollTarget(), { passive: true });
    }
  }

  // --- Interactive Listeners ---
  function setupInteractiveListeners() {
    window.addEventListener('resize', () => {
      resizeCanvas();
      updateScrollTarget();
    }, { passive: true });

    // Smooth Anchor Scrolling for nav links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId && targetId !== '#') {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            if (lenisInstance) {
              lenisInstance.scrollTo(targetEl, { offset: -20 });
            } else {
              targetEl.scrollIntoView({ behavior: 'smooth' });
            }
          }
        }
      });
    });

    // Back to top button listener
    const backToTopBtn = document.getElementById('back-to-top-btn');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        if (lenisInstance) {
          lenisInstance.scrollTo(0, { duration: 1.5 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    // Keyboard Navigation
    window.addEventListener('keydown', (e) => {
      const step = maxScroll / (CONFIG.totalFrames - 1);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (lenisInstance) {
          lenisInstance.scrollTo(window.scrollY + step * 3);
        } else {
          window.scrollBy({ top: step * 3, behavior: 'smooth' });
        }
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (lenisInstance) {
          lenisInstance.scrollTo(window.scrollY - step * 3);
        } else {
          window.scrollBy({ top: -step * 3, behavior: 'smooth' });
        }
      } else if (e.key === 'Home') {
        if (lenisInstance) lenisInstance.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'End') {
        if (lenisInstance) lenisInstance.scrollTo(maxScroll);
        else window.scrollTo({ top: maxScroll, behavior: 'smooth' });
      }
    });

    // Interactive progress bar click/drag seeking
    const progressTrack = document.querySelector('.progress-track');
    if (progressTrack) {
      let isScrubbing = false;

      const seekFromEvent = (e) => {
        calculateMaxScroll();
        const rect = progressTrack.getBoundingClientRect();
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const targetScroll = ratio * maxScroll;
        if (lenisInstance) {
          lenisInstance.scrollTo(targetScroll, { immediate: true });
        } else {
          window.scrollTo({ top: targetScroll });
        }
        updateScrollTarget(targetScroll);
      };

      progressTrack.addEventListener('pointerdown', (e) => {
        isScrubbing = true;
        seekFromEvent(e);
      });

      window.addEventListener('pointermove', (e) => {
        if (isScrubbing) seekFromEvent(e);
      });

      window.addEventListener('pointerup', () => {
        isScrubbing = false;
      });
    }
  }

  // --- Initialization ---
  function init() {
    resizeCanvas();
    initLenis();
    setupInteractiveListeners();
    updateScrollTarget();

    requestAnimationFrame(renderLoop);

    preloadImages().then(() => {
      isReady = true;
      if (loader) loader.classList.add('loaded');
      calculateMaxScroll();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
