var WA_NUMBERS = ['543493495825', '543493440025'];

function getWALink(message) {
  var num = WA_NUMBERS[Math.random() < 0.5 ? 0 : 1];
  if (message) {
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(message);
  }
  return 'https://wa.me/' + num;
}

document.addEventListener('DOMContentLoaded', function () {

  var waFloat = document.getElementById('wa-float');
  if (waFloat) {
    waFloat.href = getWALink('');
  }

  initNavigation();

  initNeuralCanvas();

  init3DLogoScene();

  initSimulatorStage();

  initScrollAnimations();

  initPortfolioSlider();
});

function initNavigation() {
  var header = document.getElementById('header');
  var toggle = document.getElementById('menu-toggle');
  var navList = document.getElementById('nav-list');

  function onScroll() {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }
    highlightNav();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function highlightNav() {
    var sections = document.querySelectorAll('section[id]');
    var scrollY = window.scrollY + 160;
    var current = '';

    sections.forEach(function (sec) {
      if (scrollY >= sec.offsetTop) {
        current = sec.id;
      }
    });

    document.querySelectorAll('nav ul li a').forEach(function (a) {
      var href = a.getAttribute('href');
      a.classList.toggle('active', href === '#' + current);
    });
  }

  if (toggle && navList) {
    toggle.addEventListener('click', function () {
      toggle.classList.toggle('open');
      navList.classList.toggle('open');
      document.body.style.overflow = navList.classList.contains('open') ? 'hidden' : '';
    });

    navList.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        toggle.classList.remove('open');
        navList.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var id = anchor.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

function initNeuralCanvas() {
  var canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var particles = [];
  var mouse = { x: -1000, y: -1000, radius: 170 };
  var animId;
  var isVisible = true;

  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
    createParticles();
  }

  function createParticles() {
    particles = [];
    var count = Math.min(Math.floor((canvas.width * canvas.height) / 13500), 75);
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.7,
        vy: (Math.random() - 0.5) * 0.7,
        r: Math.random() * 1.8 + 1,
        baseAlpha: Math.random() * 0.45 + 0.25
      });
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  window.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }, { passive: true });

  window.addEventListener('mouseleave', function () {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  var heroSec = document.getElementById('inicio');
  if ('IntersectionObserver' in window && heroSec) {
    var observer = new IntersectionObserver(function (entries) {
      isVisible = entries[0].isIntersecting;
      if (isVisible) {
        animate();
      } else {
        cancelAnimationFrame(animId);
      }
    }, { threshold: 0.05 });
    observer.observe(heroSec);
  }

  function animate() {
    if (!isVisible) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      var dx = mouse.x - p.x;
      var dy = mouse.y - p.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < mouse.radius) {
        var force = (mouse.radius - dist) / mouse.radius;
        p.x -= (dx / dist) * force * 1.8;
        p.y -= (dy / dist) * force * 1.8;

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = 'rgba(59, 130, 246, ' + (force * 0.35) + ')';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(251, 249, 255, ' + p.baseAlpha + ')';
      ctx.fill();

      for (var j = i + 1; j < particles.length; j++) {
        var p2 = particles[j];
        var d2x = p.x - p2.x;
        var d2y = p.y - p2.y;
        var d2 = Math.sqrt(d2x * d2x + d2y * d2y);

        if (d2 < 125) {
          var lineAlpha = (1 - d2 / 125) * 0.22;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = 'rgba(96, 165, 250, ' + lineAlpha + ')';
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }
    }

    animId = requestAnimationFrame(animate);
  }

  animate();
}

function init3DLogoScene() {
  if (typeof THREE === 'undefined') return;

  var container = document.getElementById('logo-3d-viewport');
  var canvas = document.getElementById('logo-3d-canvas');
  if (!container || !canvas) return;

  var width = container.clientWidth || 320;
  var height = container.clientHeight || 320;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(0, 0, 5.0);

  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  if (renderer.toneMapping !== undefined) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
  }

  var rootGroup = new THREE.Group();
  scene.add(rootGroup);

  var s = 1.8;
  var r = 0.38;
  var x = -s / 2, y = -s / 2;
  var shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + s - r, y);
  shape.quadraticCurveTo(x + s, y, x + s, y + r);
  shape.lineTo(x + s, y + s - r);
  shape.quadraticCurveTo(x + s, y + s, x + s - r, y + s);
  shape.lineTo(x + r, y + s);
  shape.quadraticCurveTo(x, y + s, x, y + s - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  var extrudeSettings = {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06
  };

  var slabGeom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  slabGeom.center();

  var slabMat = new THREE.MeshStandardMaterial({
    color: 0x091628,
    metalness: 0.88,
    roughness: 0.22
  });
  var slabMesh = new THREE.Mesh(slabGeom, slabMat);
  rootGroup.add(slabMesh);

  var edges = new THREE.EdgesGeometry(slabGeom, 25);
  var edgeMat = new THREE.LineBasicMaterial({
    color: 0x60a5fa,
    transparent: true,
    opacity: 0.35
  });
  var edgeLines = new THREE.LineSegments(edges, edgeMat);
  rootGroup.add(edgeLines);

  var texCanvas = document.createElement('canvas');
  texCanvas.width = 512;
  texCanvas.height = 512;
  var texCtx = texCanvas.getContext('2d');

  var emblemTexture = new THREE.CanvasTexture(texCanvas);
  emblemTexture.generateMipmaps = true;

  var logoDataUri = 'data:image/png;base64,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N2fmfo/hOY25889uf/Z4r8nMsz32qKrbZ+Ybew4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGzO/wVuDHapHa27uAAAAABJRU5ErkJggg==';
  var logoImg = new Image();
  logoImg.onload = function () {
    texCtx.clearRect(0, 0, 512, 512);
    texCtx.drawImage(logoImg, 32, 32, 448, 448);
    emblemTexture.needsUpdate = true;
  };
  logoImg.src = logoDataUri;

  var emblemGeom = new THREE.PlaneGeometry(1.52, 1.52);
  var emblemMat = new THREE.MeshStandardMaterial({
    map: emblemTexture,
    transparent: true,
    alphaTest: 0.02,
    metalness: 0.2,
    roughness: 0.25,
    emissive: 0xffffff,
    emissiveIntensity: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  });
  var emblemMesh = new THREE.Mesh(emblemGeom, emblemMat);
  emblemMesh.position.z = 0.145;
  rootGroup.add(emblemMesh);

  var ring1Geom = new THREE.TorusGeometry(1.58, 0.012, 16, 90);
  var ring1Mat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    metalness: 0.95,
    roughness: 0.12
  });
  var ring1 = new THREE.Mesh(ring1Geom, ring1Mat);
  ring1.rotation.x = Math.PI / 4;
  ring1.rotation.y = Math.PI / 6;
  rootGroup.add(ring1);

  var ring2Geom = new THREE.TorusGeometry(1.42, 0.008, 16, 70);
  var ring2Mat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    metalness: 0.9,
    roughness: 0.25,
    transparent: true,
    opacity: 0.6
  });
  var ring2 = new THREE.Mesh(ring2Geom, ring2Mat);
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.z = Math.PI / 5;
  rootGroup.add(ring2);

  var starCount = 28;
  var starGeom = new THREE.BufferGeometry();
  var starCoords = new Float32Array(starCount * 3);
  for (var i = 0; i < starCount; i++) {
    var radius = 1.6 + Math.random() * 1.1;
    var theta = Math.random() * Math.PI * 2;
    var phi = (Math.random() - 0.5) * Math.PI;
    starCoords[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
    starCoords[i * 3 + 1] = radius * Math.sin(phi);
    starCoords[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);
  }
  starGeom.setAttribute('position', new THREE.BufferAttribute(starCoords, 3));
  var starMat = new THREE.PointsMaterial({
    color: 0x93c5fa,
    size: 0.045,
    transparent: true,
    opacity: 0.55
  });
  var starPoints = new THREE.Points(starGeom, starMat);
  rootGroup.add(starPoints);

  var ambientLight = new THREE.AmbientLight(0x0f1a2c, 1.4);
  scene.add(ambientLight);

  var keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(3, 4, 4);
  scene.add(keyLight);

  var rimLight = new THREE.DirectionalLight(0x2563eb, 1.1);
  rimLight.position.set(-4, -3, -3);
  scene.add(rimLight);

  var cursorLight = new THREE.PointLight(0x60a5fa, 2.2, 8);
  cursorLight.position.set(0, 0, 3.2);
  scene.add(cursorLight);

  var targetRotX = 0;
  var targetRotY = 0;
  var curRotX = 0;
  var curRotY = 0;
  var autoAngle = 0;
  var isDragging = false;
  var lastX = 0, lastY = 0;
  var velX = 0, velY = 0;
  var isHovered = false;

  var stageCard = document.getElementById('floating-stage');

  function onPointerMove(clientX, clientY) {
    var rect = container.getBoundingClientRect();
    var nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    var ny = -(((clientY - rect.top) / rect.height) * 2 - 1);

    if (!isDragging) {
      targetRotY = nx * 0.45;
      targetRotX = -ny * 0.35;
    }

    cursorLight.position.x = nx * 2.8;
    cursorLight.position.y = ny * 2.8;
  }

  if (stageCard) {
    stageCard.addEventListener('mousemove', function (e) {
      isHovered = true;
      onPointerMove(e.clientX, e.clientY);
    });
    stageCard.addEventListener('mouseleave', function () {
      isHovered = false;
      targetRotX = 0;
      targetRotY = 0;
    });
  }

  container.addEventListener('mousedown', function (e) {
    e.preventDefault();
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velX = 0;
    velY = 0;
  });

  window.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    velX = dx * 0.008;
    velY = dy * 0.008;

    curRotY += velX;
    curRotX += velY;
  });

  window.addEventListener('mouseup', function () {
    isDragging = false;
  });

  container.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) {
      isDragging = true;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;
      velX = 0;
      velY = 0;
    }
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (!isDragging || e.touches.length !== 1) return;
    var dx = e.touches[0].clientX - lastX;
    var dy = e.touches[0].clientY - lastY;
    lastX = e.touches[0].clientX;
    lastY = e.touches[0].clientY;

    velX = dx * 0.008;
    velY = dy * 0.008;

    curRotY += velX;
    curRotX += velY;
  }, { passive: true });

  window.addEventListener('touchend', function () {
    isDragging = false;
  });

  function onWindowResize() {
    if (!container || !renderer || !camera) return;
    var newW = container.clientWidth || 320;
    var newH = container.clientHeight || 320;
    camera.aspect = newW / newH;
    camera.updateProjectionMatrix();
    renderer.setSize(newW, newH);
  }
  window.addEventListener('resize', onWindowResize);

  var isRendering = true;
  var estudioSec = document.getElementById('estudio');
  if ('IntersectionObserver' in window && estudioSec) {
    var obs = new IntersectionObserver(function (entries) {
      isRendering = entries[0].isIntersecting;
      if (isRendering) {
        requestAnimationFrame(animate3D);
      }
    }, { threshold: 0.05 });
    obs.observe(estudioSec);
  }

  function animate3D(now) {
    if (!isRendering) return;

    var t = now * 0.001;

    if (!isDragging) {

      rootGroup.position.y = Math.sin(t * 1.5) * 0.07;

      if (!isHovered) {
        autoAngle += 0.006;
      }

      velX *= 0.94;
      velY *= 0.94;
      curRotY += velX;
      curRotX += velY;

      curRotY += ((targetRotY + autoAngle) - curRotY) * 0.05;
      curRotX += (targetRotX - curRotX) * 0.05;
    }

    rootGroup.rotation.y = curRotY;
    rootGroup.rotation.x = curRotX;

    ring1.rotation.z += 0.008;
    ring2.rotation.z -= 0.006;
    starPoints.rotation.y += 0.0015;

    renderer.render(scene, camera);
    requestAnimationFrame(animate3D);
  }

  requestAnimationFrame(animate3D);
}

function initSimulatorStage() {
  var viewport = document.getElementById('simulator-viewport');
  var handle = document.getElementById('sim-handle');

  if (!viewport || !handle) return;

  var isDragging = false;

  function updateSplit(clientX) {
    var rect = viewport.getBoundingClientRect();
    var pos = ((clientX - rect.left) / rect.width) * 100;
    pos = Math.max(5, Math.min(95, pos));
    viewport.style.setProperty('--split-pos', pos + '%');
  }

  handle.addEventListener('mousedown', function (e) {
    e.preventDefault();
    isDragging = true;
  });

  viewport.addEventListener('mousedown', function (e) {
    if (e.target.closest('.fjweb-hero-btn') || e.target.closest('.conv-hero-btn')) return;
    isDragging = true;
    updateSplit(e.clientX);
  });

  window.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    updateSplit(e.clientX);
  });

  window.addEventListener('mouseup', function () {
    isDragging = false;
  });

  viewport.addEventListener('touchstart', function (e) {
    isDragging = true;
    updateSplit(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (!isDragging) return;
    updateSplit(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchend', function () {
    isDragging = false;
  });
}

function initScrollAnimations() {
  var revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add('active');
    });
  }
}

function initPortfolioSlider() {
  var slides = document.querySelectorAll('.portfolio-slide');
  var dockItems = document.querySelectorAll('.dock-item');
  var prevBtn = document.getElementById('portfolio-prev');
  var nextBtn = document.getElementById('portfolio-next');
  var counter = document.getElementById('portfolio-counter');
  var modal = document.getElementById('portfolio-modal');
  var modalBackdrop = document.getElementById('portfolio-modal-backdrop');
  var modalCloseBtn = document.getElementById('modal-close-btn');
  var modalUrlLabel = document.getElementById('modal-url-label');
  var modalVisitLink = document.getElementById('modal-visit-link');
  var modalImg = document.getElementById('portfolio-modal-img');
  var modalScroll = document.getElementById('portfolio-modal-scroll');

  var currentIndex = 0;
  var total = slides.length;

  if (total === 0) return;

  function updateSlide(index) {
    if (index < 0) index = total - 1;
    if (index >= total) index = 0;
    currentIndex = index;

    slides.forEach(function (slide, i) {
      slide.classList.toggle('active', i === currentIndex);
    });

    dockItems.forEach(function (item, i) {
      var isActive = i === currentIndex;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (counter) {
      counter.textContent = (currentIndex + 1 < 10 ? '0' : '') + (currentIndex + 1) + ' / ' + (total < 10 ? '0' : '') + total;
    }
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      updateSlide(currentIndex + 1);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      updateSlide(currentIndex - 1);
    });
  }

  dockItems.forEach(function (item) {
    item.addEventListener('click', function () {
      var target = parseInt(item.getAttribute('data-slide-target'), 10);
      if (!isNaN(target)) {
        updateSlide(target);
      }
    });
  });

  document.querySelectorAll('.safari-showcase').forEach(function (frame) {
    frame.addEventListener('mousemove', function (e) {
      var rect = frame.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / rect.width;
      var ny = (e.clientY - rect.top) / rect.height;

      var tiltY = (nx - 0.5) * 4.5;
      var tiltX = (0.5 - ny) * 3.5;

      frame.style.setProperty('--tilt-x', tiltX.toFixed(2) + 'deg');
      frame.style.setProperty('--tilt-y', tiltY.toFixed(2) + 'deg');
      frame.style.setProperty('--glare-x', (nx * 100).toFixed(1) + '%');
      frame.style.setProperty('--glare-y', (ny * 100).toFixed(1) + '%');
    });

    frame.addEventListener('mouseleave', function () {
      frame.style.setProperty('--tilt-x', '2deg');
      frame.style.setProperty('--tilt-y', '0deg');
    });
  });

  function openModalForActiveSlide() {
    var activeSlide = slides[currentIndex];
    if (!activeSlide || !modal) return;

    var imgSrc = activeSlide.getAttribute('data-img');
    var siteUrl = activeSlide.getAttribute('data-url');
    var displayUrl = activeSlide.getAttribute('data-display-url');
    var title = activeSlide.getAttribute('data-title');

    if (modalImg && imgSrc) {
      modalImg.src = imgSrc;
      modalImg.alt = 'Vista previa de ' + (title || 'sitio web');
    }
    if (modalUrlLabel) {
      modalUrlLabel.textContent = displayUrl || '';
    }
    if (modalVisitLink && siteUrl) {
      modalVisitLink.href = siteUrl;
    }
    if (modalScroll) {
      modalScroll.scrollTop = 0;
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-preview-trigger]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openModalForActiveSlide();
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', closeModal);
  }

  var startX = 0;
  var slider = document.querySelector('.portfolio-slider');
  if (slider) {
    slider.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    slider.addEventListener('touchend', function (e) {
      var diffX = startX - e.changedTouches[0].clientX;
      if (Math.abs(diffX) > 40) {
        if (diffX > 0) {
          updateSlide(currentIndex + 1);
        } else {
          updateSlide(currentIndex - 1);
        }
      }
    }, { passive: true });
  }

  window.addEventListener('keydown', function (e) {
    if (modal && modal.classList.contains('open')) {
      if (e.key === 'Escape') {
        closeModal();
      }
      return;
    }
    var showcase = document.getElementById('portfolio');
    if (!showcase) return;
    var rect = showcase.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      if (e.key === 'ArrowRight') updateSlide(currentIndex + 1);
      if (e.key === 'ArrowLeft') updateSlide(currentIndex - 1);
    }
  });
}
