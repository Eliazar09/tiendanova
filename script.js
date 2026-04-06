/* ═══════════════════════════════════════════════════════
   NŌVA Living — Vanilla JS (Enhanced)
   ═══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. PRELOADER ── */
  const preloader = document.getElementById('preloader');
  
  // Minimal load delay to show the NŌVA pulse effect
  setTimeout(() => {
    preloader.classList.add('hidden');
    document.body.classList.remove('loading');
    
    // Trigger initial hero animations after loader
    ScrollTrigger.refresh();
  }, 1200);

  /* ── 2. SCROLL EVENTS (NAVBAR) & LENIS ── */
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  /* ── 3. CUSTOM GSAP CURSOR ── */
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursor-follower');
  
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  let fx = window.innerWidth / 2, fy = window.innerHeight / 2;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Loop for smooth follow effect
  const renderCursor = () => {
    // Fast cursor
    cx += (mouseX - cx) * 0.2;
    cy += (mouseY - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;

    // Slower follower
    fx += (mouseX - fx) * 0.1;
    fy += (mouseY - fy) * 0.1;
    follower.style.transform = `translate(${fx}px, ${fy}px)`;

    requestAnimationFrame(renderCursor);
  };
  requestAnimationFrame(renderCursor);

  // Hover states
  const interactives = document.querySelectorAll('a, button, [data-cursor="hover"], .js-tilt-card, .u-hotspot-dot');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hovered');
      follower.classList.add('hovered');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovered');
      follower.classList.remove('hovered');
    });
  });

  /* ── 4. GSAP ANIMATIONS & PARALLAX ── */
  gsap.registerPlugin(ScrollTrigger);

  // Fade Up Elements
  const fadeElements = document.querySelectorAll('[data-gsap="fade-up"]');
  fadeElements.forEach(el => {
    const delay = parseFloat(el.getAttribute('data-delay')) || 0;
    gsap.fromTo(el, 
      { y: 30, opacity: 0 },
      { 
        y: 0, opacity: 1, 
        duration: 0.8, 
        delay: delay, 
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
        }
      }
    );
  });

  // Split Text
  const splitTextElements = document.querySelectorAll('[data-gsap="split-text"]');
  splitTextElements.forEach(el => {
    const text = el.innerText;
    const delay = parseFloat(el.getAttribute('data-delay')) || 0;
    el.innerHTML = '';
    const words = text.split(' ');
    
    words.forEach((word, i) => {
      const span = document.createElement('span');
      if (word.toLowerCase().includes('convencional')) {
        span.innerHTML = `<em>${word}</em>&nbsp;`;
      } else {
        span.innerHTML = `${word}&nbsp;`;
      }
      span.style.display = 'inline-block';
      el.appendChild(span);

      gsap.fromTo(span,
        { y: 20, opacity: 0, filter: 'blur(4px)' },
        { 
          y: 0, opacity: 1, filter: 'blur(0px)',
          duration: 0.8,
          delay: delay + (i * 0.1),
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%' }
        }
      );
    });
  });

  // Hero Video Parallax
  gsap.to('#hero-bg', {
    yPercent: 30,
    ease: "none",
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });

  // Hotspot Parallax
  const parallaxImg = document.getElementById('parallax-img');
  if (parallaxImg) {
    gsap.to(parallaxImg, {
      yPercent: 20,
      ease: "none",
      scrollTrigger: {
        trigger: ".hotspot-container",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  }

  /* ── 5. PERFORMANCE: PAUSE VIDEO OFF-SCREEN ── */
  const videos = document.querySelectorAll('video');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.play();
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.1 });

  videos.forEach(video => observer.observe(video));

  /* ── 6. CART LOGIC ── */
  const cartOpenBtn = document.getElementById('cart-open');
  const cartCloseBtn = document.getElementById('cart-close');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartStartShopping = document.getElementById('cart-start-shopping');
  
  const cartItemsContainer = document.getElementById('cart-items');
  const cartEmpty = document.getElementById('cart-empty');
  const cartFooter = document.getElementById('cart-footer');
  const cartCountEl = document.getElementById('cart-count');
  const cartTotalPriceEl = document.getElementById('cart-total-price');

  let cart = [];

  function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    lenis.stop();
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    lenis.start();
  }

  cartOpenBtn.addEventListener('click', openCart);
  cartCloseBtn.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  if (cartStartShopping) cartStartShopping.addEventListener('click', closeCart);

  function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCountEl.textContent = totalItems;

    const existingItems = cartItemsContainer.querySelectorAll('.cart-item');
    existingItems.forEach(el => el.remove());

    if (cart.length === 0) {
      cartEmpty.style.display = 'flex';
      cartFooter.style.display = 'none';
    } else {
      cartEmpty.style.display = 'none';
      cartFooter.style.display = 'block';

      let total = 0;
      cart.forEach((item, index) => {
        total += item.price * item.quantity;
        
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
          <img src="${item.img}" alt="${item.name}">
          <div class="cart-item__info">
            <h4 style="font-family: var(--font-heading); font-size: 1.1rem; margin-bottom: 0.2rem;">${item.name}</h4>
            <span style="font-weight: 700; color: var(--brand-900);">$${item.price.toFixed(2)}</span>
            <span class="cart-item__remove" data-index="${index}" data-cursor="hover">Quitar</span>
          </div>
        `;
        cartItemsContainer.appendChild(itemEl);
      });

      cartTotalPriceEl.textContent = `$${total.toFixed(2)}`;

      const removeBtns = document.querySelectorAll('.cart-item__remove');
      removeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(e.target.getAttribute('data-index'));
          cart.splice(idx, 1);
          updateCartUI();
        });
      });
    }
  }

  /* ── 7. ADD TO CART INTERACTION ── */
  const addToCartBtns = document.querySelectorAll('.js-add-to-cart');
  const toast = document.getElementById('toast');
  let toastTimeout;

  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const price = parseFloat(btn.getAttribute('data-price'));
      const img = btn.getAttribute('data-img');

      const existing = cart.find(i => i.id === id);
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push({ id, name, price, img, quantity: 1 });
      }

      updateCartUI();

      const originalText = btn.querySelector('.btn-text').innerText;
      btn.innerHTML = `<span class="btn-text">Asegurado ✓</span>`;
      btn.style.background = 'var(--brand-700)';
      
      clearTimeout(toastTimeout);
      toast.classList.add('show');
      
      setTimeout(() => {
        btn.innerHTML = `<span class="btn-text">${originalText}</span>`;
        btn.style.background = '';
        toast.classList.remove('show');
      }, 2000);

      setTimeout(() => {
        openCart();
      }, 600);
    });
  });

});
