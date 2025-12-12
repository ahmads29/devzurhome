// Devzur Landing Page Script - Enhanced Visuals & 3D Background

document.addEventListener('DOMContentLoaded', () => {
    initThreeJSHero();
    initCustomCursor();
    initScrollAnimations();
    init3DTilt();
});

// ==========================================
// 1. THREE.JS HERO BACKGROUND (Enhanced)
// ==========================================
function initThreeJSHero() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    if (typeof THREE === 'undefined') {
        console.error('Three.js library not loaded.');
        return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111827, 0.002);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 50;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // --- GROUP 1: The Core Vortex ---
    const particlesGeometry = new THREE.BufferGeometry();
    const count = 3000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const color = new THREE.Color('#10b981');

    for (let i = 0; i < count * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 100;
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.2, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // --- GROUP 2: Floating Wireframe Shapes ---
    const shapesGroup = new THREE.Group();
    const shapeGeometries = [
        new THREE.TetrahedronGeometry(1),
        new THREE.OctahedronGeometry(1),
        new THREE.IcosahedronGeometry(1)
    ];
    const shapeMaterial = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });

    const floatingShapes = [];
    for (let i = 0; i < 60; i++) { // Increased count
        const geom = shapeGeometries[Math.floor(Math.random() * shapeGeometries.length)];
        const mesh = new THREE.Mesh(geom, shapeMaterial);

        // Spread deeper so we fly through them
        mesh.position.set(
            (Math.random() - 0.5) * 200,
            (Math.random() - 0.5) * 400, // Taller Y spread for scroll
            (Math.random() - 0.5) * 200
        );

        const scale = Math.random() * 2 + 0.5;
        mesh.scale.set(scale, scale, scale);
        mesh.userData = {
            rotSpeedX: (Math.random() - 0.5) * 0.02,
            rotSpeedY: (Math.random() - 0.5) * 0.02,
            floatSpeed: Math.random() * 0.01,
            originalY: mesh.position.y
        };
        shapesGroup.add(mesh);
        floatingShapes.push(mesh);
    }
    scene.add(shapesGroup);

    // --- GROUP 3: Cyber Grid (Horizon) ---
    const gridHelper = new THREE.GridHelper(200, 50, 0x10b981, 0x1f2937);
    gridHelper.position.y = -50;
    gridHelper.material.opacity = 0.1;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);

    // --- GROUP 4: Neon Lines ---
    const lineCount = 30; // Increased
    const lineGroup = new THREE.Group();
    const lines = [];

    for (let i = 0; i < lineCount; i++) {
        const geometry = new THREE.BufferGeometry();
        const startX = (Math.random() - 0.5) * 200;
        const startY = (Math.random() - 0.5) * 300; // Taller Y spread
        const startZ = (Math.random() - 0.5) * 200;

        const points = [];
        points.push(new THREE.Vector3(startX, startY, startZ));
        points.push(new THREE.Vector3(startX, startY + 20, startZ));

        geometry.setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.2 });
        const line = new THREE.Line(geometry, material);

        line.userData = {
            speed: Math.random() * 0.2 + 0.1,
            yLimit: 150
        };

        lineGroup.add(line);
        lines.push(line);
    }
    scene.add(lineGroup);

    // --- Core Shapes ---
    const geoGroup = new THREE.Group();
    const geom1 = new THREE.IcosahedronGeometry(10, 0);
    const mat1 = new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.15 });
    const shape1 = new THREE.Mesh(geom1, mat1);
    shape1.position.set(-20, 10, -10);
    geoGroup.add(shape1);

    const geom2 = new THREE.TorusGeometry(8, 2, 16, 100);
    const mat2 = new THREE.MeshBasicMaterial({ color: 0x059669, wireframe: true, transparent: true, opacity: 0.1 });
    const shape2 = new THREE.Mesh(geom2, mat2);
    shape2.position.set(25, -10, -20);
    geoGroup.add(shape2);
    scene.add(geoGroup);

    // --- Interaction & Animation ---
    let mouseX = 0, mouseY = 0;
    let scrollY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Listen to scroll
    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
    });

    const clock = new THREE.Clock();

    function animate() {
        const elapsedTime = clock.getElapsedTime();

        // 1. Camera Movement based on Scroll (Fly-through effect)
        // Move camera DOWN as we scroll DOWN (negative Y)
        const targetCameraY = -scrollY * 0.05;
        // Smooth lerp
        camera.position.y += (targetCameraY - camera.position.y) * 0.1;

        // 2. Parallax
        const targetX = mouseX * 0.0005;
        const targetY = mouseY * 0.0005;

        particlesMesh.rotation.y += 0.05 * (targetX - particlesMesh.rotation.y);
        particlesMesh.rotation.x += 0.05 * (targetY - particlesMesh.rotation.x);

        // 3. Shapes Animation
        shape1.rotation.x += 0.002; shape1.rotation.y += 0.002;
        shape2.rotation.x -= 0.003; shape2.rotation.y += 0.001;

        // Floating shapes drift
        floatingShapes.forEach(mesh => {
            mesh.rotation.x += mesh.userData.rotSpeedX;
            mesh.rotation.y += mesh.userData.rotSpeedY;
            mesh.position.y += Math.sin(elapsedTime * mesh.userData.floatSpeed) * 0.1;
        });

        // Grid Spins
        gridHelper.rotation.y = elapsedTime * 0.02;

        // Neon Lines Rise
        lines.forEach(line => {
            line.position.y += line.userData.speed;
            if (line.position.y > line.userData.yLimit) {
                line.position.y = -150; // Reset lower
            }
        });

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ==========================================
// 2. CUSTOM CURSOR
// ==========================================
function initCustomCursor() {
    const cursorDot = document.createElement('div');
    cursorDot.className = 'cursor-dot';
    const cursorOutline = document.createElement('div');
    cursorOutline.className = 'cursor-outline';

    document.body.appendChild(cursorDot);
    document.body.appendChild(cursorOutline);

    window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    const interactiveElements = document.querySelectorAll('a, button, .service-card, .project-card, .tab-btn');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursorOutline.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursorOutline.classList.remove('hovered'));
    });
}

// ==========================================
// 3. 3D TILT EFFECT
// ==========================================
function init3DTilt() {
    const cards = document.querySelectorAll('.service-card, .project-card, .feature-card, .stat-item');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
}

// ==========================================
// 4. SCROLL ANIMATIONS
// ==========================================
function initScrollAnimations() {
    const observerOptions = { threshold: 0.15, rootMargin: '0px 0px -50px 0px' };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                if (entry.target.classList.contains('stat-item')) {
                    const counter = entry.target.querySelector('.stat-number');
                    if (counter && !counter.classList.contains('counted')) {
                        const target = +counter.getAttribute('data-target');
                        animateCounter(counter, target);
                        counter.classList.add('counted');
                        observer.unobserve(entry.target);
                    }
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.section-title, .section-subtitle, .service-card, .feature-card, .project-card, .about-text').forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });

    document.querySelectorAll('.stat-item').forEach(el => observer.observe(el));
}

function animateCounter(el, target) {
    const duration = 2000;
    const frameDuration = 1000 / 60;
    const totalFrames = Math.round(duration / frameDuration);
    const easeOutQuad = t => t * (2 - t);
    let frame = 0;
    const count = setInterval(() => {
        frame++;
        const progress = easeOutQuad(frame / totalFrames);
        const currentCount = Math.round(target * progress);
        el.innerText = (target > 1000) ? currentCount.toLocaleString() : currentCount;
        if (frame === totalFrames) {
            clearInterval(count);
            el.innerText = target;
        }
    }, frameDuration);
}

// ==========================================
// 5. TABS & CAROUSEL
// ==========================================
const tabs = document.querySelectorAll('.tab-btn');
const projectCards = document.querySelectorAll('.project-card');

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const category = tab.getAttribute('data-tab');

        projectCards.forEach(card => {
            const cardCat = card.getAttribute('data-category');
            if (cardCat === category || category === 'all') {
                card.classList.remove('hidden');
                card.animate([{ opacity: 0, transform: 'scale(0.9) translateY(20px)' }, { opacity: 1, transform: 'scale(1) translateY(0)' }], { duration: 400, easing: 'ease-out' });
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

let currentSlide = 0;
const slides = document.querySelectorAll('.testimonial-card');
const dots = document.querySelectorAll('.dot');
let slideInterval;

function setSlide(index) {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextSlide, 5000);
    currentSlide = index;
    updateSlider();
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % slides.length;
    updateSlider();
}

function updateSlider() {
    slides.forEach((slide, i) => {
        if (i === currentSlide) slide.classList.add('active');
        else slide.classList.remove('active');
    });
    dots.forEach((dot, i) => {
        if (i === currentSlide) dot.classList.add('active');
        else dot.classList.remove('active');
    });
}

slideInterval = setInterval(nextSlide, 5000);
window.setSlide = setSlide;
