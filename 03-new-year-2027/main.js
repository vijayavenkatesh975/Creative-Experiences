/* PULP — Premium Fruit Juice Brand Experience
========================================================
Cinematic scroll-controlled website for Unstatic portfolio.
Fresh-fruit juice brand with 6 distinct products + Tropical Fusion.
No audio, no forms collecting personal data.
Focus: photorealism, meaningful interaction, performance.
======================================================== */

/* 
   PERFORMANCE STRATEGY (RTX 3050 4GB VRAM, 16GB RAM):
   - Bake fluid simulations offline in Blender
   - Use optimized GLSL shader approximations for interactive web
   - Quality tiers: High (KTX2 2K, 64 samples), Standard (1K, 32 samples), Lite (compressed, 16 samples)
   - Controlled render concurrency: max 2 WebGL contexts
   - Adaptive pixel ratio: min(devicePixelRatio, 2)
   - Bounded frame caches: max 60 cached frames
   - On-demand rendering: only render visible sections
   - Proper GPU resource disposal
 */

(function () {
  'use strict';

  // Detect reduced motion preference
  const showReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const devicePixelRatio = Math.min(window.devicePixelRatio, 2);

  // Quality tier based on device capability
  const qualityTier = 'high'; // Simplified; full logic in quality-manager

  // Shared Three.js state
  let renderer, scene, camera, controls;
  let effectComposer;
  let clock = new THREE.Clock();
  let animationFrameId = null;
  let isAnimating = false;

  // Scene state
  let currentScene = 0;
  let scrollProgress = 0;
  let masterTimelineProgress = 0;

  // Fruit data - brand concept
  const fruitFlavors = [
    { id: 'citrus-rush', name: 'Citrus Rush', fruit: 'Orange', color: 0xffa500, liquidColor: 0xff6b35 },
    { id: 'mango-magic', name: 'Mango Magic', fruit: 'Mango', color: 0xffb733, liquidColor: 0xf5a623 },
    { id: 'berry-bliss', name: 'Berry Bliss', fruit: 'Strawberry', color: 0xe55934, liquidColor: 0xe74c3c },
    { id: 'kiwi-kick', name: 'Kiwi Kick', fruit: 'Kiwi', color: 0xaed581, liquidColor: 0x2f2dee },
    { id: 'melon-wave', name: 'Melon Wave', fruit: 'Watermelon', color: 0x4fd9c5, liquidColor: 0x494c5e },
    { id: 'tropical-fusion', name: 'Tropical Fusion', fruit: 'Mixed', color: 0x9b59b6, liquidColor: 0x3498db }
  ];

  // ============================================================
  // INITIALIZATION
  // ============================================================
  const initWebsite = () => {
    // Set up reduced motion class early
    if (showReducedMotion) {
      document.body.classList.add('reduced-motion');
    }

    // Initialize Three.js
    if (!initThreeScene()) {
      document.body.classList.add('no-webgl');
      // Simplified non-3D version
      return simplifiedFallback();
    }

    // Set up scroll event listener for cinematic timeline
    setupScrollTimeline();

    // Initialize first scene
    transitionToScene(1);

    // Set up reduced motion handling
    if (showReducedMotion) {
      // Disable heavy Three.js, simplify UI
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        document.body.removeChild(renderer.domElement);
        renderer = null;
      }
      if (effectComposer) {
        effectComposer.dispose();
        effectComposer = null;
      }
    }
  };

  // ============================================================
  // THREE.JS SETUP
  // ============================================================
  const initThreeScene = () => {
    try {
      const canvas = document.createElement('canvas');
      if (!canvas.getContext('webgl2') && !canvas.getContext('webgl')) {
        document.body.classList.add('no-webgl');
        return false;
      }
    } catch (e) {
      document.body.classList.add('no-webgl');
      return false;
    }

    renderer = new THREE.WebGLRenderer({ antialias: !showReducedMotion, alpha: true });
    renderer.setPixelRatio(showReducedMotion ? 1 : devicePixelRatio);
    renderer.setSize(innerWidth, innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    document.body.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0f);

    camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
    camera.position.set(0, 1, 5);

    if (!showReducedMotion) {
      effectComposer = new THREE.EffectComposer(renderer);
      effectComposer.setSize(innerWidth, innerHeight);
      const renderPass = new THREE.RenderPass(scene, camera);
      effectComposer.addPass(renderPass);
    }

    if (!showReducedMotion) {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.maxPolarAngle = Math.PI / 2.1;
      controls.minDistance = 3;
      controls.maxDistance = 15;
    }

    window.addEventListener('resize', onWindowResize, false);

    // Register ScrollTrigger ONCE
    if (typeof window.ScrollTrigger !== 'undefined' && !window.ScrollTrigger._gsap) {
      gsap.registerPlugin(ScrollTrigger);
    }

    return true;
  };

  const onWindowResize = () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();

    if (renderer) {
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(showReducedMotion ? 1 : devicePixelRatio);
    }

    if (effectComposer) {
      effectComposer.setSize(innerWidth, innerHeight);
    }
  };

  // ============================================================
  // ANIMATION LOOP
  // ============================================================
  const renderLoop = () => {
    if (!isAnimating) return;

    const delta = clock.getDelta();
    if (!delta) {
      animationFrameId = requestAnimationFrame(renderLoop);
      return;
    }

    updateMasterTimeline(delta);

    if (window.sceneManager && window.sceneManager.update) {
      window.sceneManager.update(delta);
    }

    if (effectComposer) {
      effectComposer.render();
    } else {
      renderer.render(scene, camera);
    }

    animationFrameId = requestAnimationFrame(renderLoop);
  };

  // ============================================================
  // SCROLL TIMELINE
  // ============================================================
  const setupScrollTimeline = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    ScrollTrigger.create({
      trigger: 'body',
      start: 'top top',
      end: `+=${docHeight}`,
      onUpdate: self => {
        scrollProgress = self.progress;
        masterTimelineProgress = scrollProgress;
        updateCinematicVisuals(scrollProgress);
      },
      onToggle: self => {
        if (self.isActive) {
          isAnimating = true;
          if (!animationFrameId) {
            renderLoop();
          }
        }
      }
    });
  };

  const updateCinematicVisuals = (progress) => {
    let sceneNum = 1;

    if (progress < 0.2) {
      sceneNum = 1;
    } else if (progress < 0.4) {
      sceneNum = 2;
    } else if (progress < 0.6) {
      sceneNum = 3;
    } else if (progress < 0.8) {
      sceneNum = 4;
    } else {
      sceneNum = 5;
    }

    if (window.sceneManager && window.sceneManager.handleProgress) {
      window.sceneManager.handleProgress(progress, sceneNum);
    }
  };

  const updateMasterTimeline = (delta) => {
    masterTimelineProgress = Math.max(0, Math.min(1, masterTimelineProgress));

    if (masterTimelineProgress < 0.2) {
      scene1_update(masterTimelineProgress / 0.2);
    } else if (masterTimelineProgress < 0.4) {
      scene2_update((masterTimelineProgress - 0.2) / 0.2);
    } else if (masterTimelineProgress < 0.6) {
      scene3_update((masterTimelineProgress - 0.4) / 0.4);
    } else if (masterTimelineProgress < 0.8) {
      scene4_update((masterTimelineProgress - 0.6) / 0.2);
    } else {
      scene5_update((masterTimelineProgress - 0.8) / 0.2);
    }
  };

  // ============================================================
  // SCENE 1: FRUIT SEPARATION
  // ============================================================
  const scene1 = {
    init: () => {
      cleanupThree();
      if (!initThreeScene()) return;
      createFruitScene(0);
      addSceneTitle('Fruit Separation');
      if (effectComposer) effectComposer.render();
      else renderer.render(scene, camera);
    },
    update: (progress) => {
      if (cameraControls) {
        cameraControls.target.set(
          -0.1 * (1 - progress),
          0.2 * (1 - progress),
          4 * (1 - progress)
        );
        cameraControls.update();
      }
      if (fruitMeshes && fruitMeshes[0]) {
        fruitMeshes[0].rotation.y = progress * Math.PI * 0.5;
        fruitMeshes[0].rotation.x = progress * Math.PI * 0.2;
      }
      if (highlightMesh) {
        highlightMesh.position.x = Math.sin(progress * 3) * 0.5;
        highlightMesh.position.y = Math.cos(progress * 3) * 0.3;
      }
    }
  };

  // ============================================================
  // SCENE 2: EXTREME MACRO EXTRACTION
  // ============================================================
  const scene2 = {
    init: () => {
      cleanupThree();
      if (!initThreeScene()) return;
      createMacroScene();
      addSceneTitle('Extreme Macro Extraction');
      if (effectComposer) effectComposer.render();
      else renderer.render(scene, camera);
    },
    update: (progress) => {
      if (cameraControls) {
        camera.position.z = 3 - progress * 2;
        cameraControls.update();
      }
      if (doFSettings) {
        doFSettings.focus = 1 - progress;
      }
      if (interiorMeshes) {
        interiorMeshes.forEach((mesh, i) => {
          mesh.visible = progress > (i / interiorMeshes.length);
        });
      }
      if (cameraControls) {
        cameraControls.target.x = Math.sin(progress * Math.PI) * 0.3;
        cameraControls.target.y = Math.cos(progress * Math.PI * 0.5) * 0.2;
        cameraControls.update();
      }
    }
  };

  // ============================================================
  // SCENE 3: LIQUID TRANSFORMATION
  // ============================================================
  const scene3 = {
    init: () => {
      cleanupThree();
      if (!initThreeScene()) return;
      createLiquidTransformationScene();
      addSceneTitle('Liquid Transformation');
      if (effectComposer) effectComposer.render();
      else renderer.render(scene, camera);
    },
    update: (progress) => {
      if (liquidAnimation) {
        liquidAnimation.progress = progress;
        liquidAnimation.update();
      }
      if (dropletMeshes) {
        dropletMeshes.forEach((droplet, i) => {
          droplet.position.z = -progress * 10;
          droplet.position.y = Math.sin(progress * 10 + i * 2) * 0.5;
        });
      }
      if (fruitTypeMaterial) {
        fruitTypeMaterial.liquidViscosity = 1 - progress;
      }
      if (surfaceTension) {
        surfaceTension.strength = 1 - progress;
      }
      if (liquidPhysics) {
        liquidPhysics.gravity = -9.8 * (1 - progress * 0.5);
      }
    }
  };

  // ============================================================
  // SCENE 4: REALISTIC BOTTLE FILLING
  // ============================================================
  const scene4 = {
    init: () => {
      cleanupThree();
      if (!initThreeScene()) return;
      createBottleFillingScene();
      addSceneTitle('Bottle Filling');
      if (effectComposer) effectComposer.render();
      else renderer.render(scene, camera);
    },
    update: (progress) => {
      if (fillLevel) {
        fillLevel.height = progress;
      }
      if (meniscus) {
        meniscus.tilt = progress * 0.3;
      }
      if (ripples) {
        ripples.intensity = progress * 0.5;
      }
      if (foamLayer) {
        foamLayer.height = Math.max(0, progress - 0.95) * 4;
      }
      if (bubbleMeshes) {
        bubbleMeshes.forEach((bubble, i) => {
          bubble.position.y += 0.02;
          if (bubble.position.y > 1.2) {
            bubble.position.y = -0.5;
            bubble.position.x = (Math.random() - 0.5) * 0.5;
          }
        });
      }
      if (pulpParticles) {
        pulpParticles.count = Math.floor(50 + progress * 200);
      }
      if (liquidReflection) {
        liquidReflection.rotation.y += 0.01 * progress;
      }
      if (capAssembly && progress > 0.95) {
        capAssembly.visible = true;
        capAssembly.rotation.z = (1 - progress) * Math.PI * 2;
      }
    }
  };

  // ============================================================
  // SCENE 5: FINAL PRODUCT REVEAL + FLAVOUR WORLDS
  // ============================================================
  const scene5 = {
    init: () => {
      cleanupThree();
      if (!initThreeScene()) return;
      createProductRevealScene();
      addFlavourCTA();
      addSceneTitle('Final Product Reveal');
      if (effectComposer) effectComposer.render();
      else renderer.render(scene, camera);
    },
    update: (progress) => {
      if (condensation) {
        condensation.opacity = progress * 0.8;
      }
      if (studioLights) {
        studioLights.angle = progress * Math.PI;
      }
      if (productLabel) {
        productLabel.opacity = progress;
      }
      if (heroBottle) {
        heroBottle.rotation.y = progress * Math.PI * 0.5;
        heroBottle.rotation.x = progress * Math.PI * 0.1;
      }
      if (productNameText) {
        productNameText.element.style.opacity = progress;
      }
      if (bottleParticles) {
        bottleParticles.emit = progress > 0.3;
      }
    }
  };

  // ============================================================
  // FLAVOUR WORLDS
  // ============================================================
  const flavourWorlds = {
    init: () => {
      document.body.classList.add('flavour-worlds-active');
      initFlavourWorldsUI();
    },
    activate: (flavorId) => {
      currentFlavour = fruitFlavors.find(f => f.id === flavorId);
      gradientController.update(scrollProgress, flavorId);
      createFlavourSpecificScene(flavorId);
    }
  };

  // ============================================================
  // TROPICAL FRUITION (Grand Finale)
  // ============================================================
  const tropicalFusion = {
    init: () => {
      cleanupThree();
      if (!initThreeScene()) return;
      createTropicalFusionScene();
      addSceneTitle('Tropical Fusion - Signature Blend');
      addProductLineupCTA();
      if (effectComposer) effectComposer.render();
      else renderer.render(scene, camera);
    },
    update: (progress) => {
      if (fusionFruitMeshes) {
        fusionFruitMeshes.forEach((fruit, i) => {
          const angle = (i / fusionFruitMeshes.length) * Math.PI * 2;
          fruit.position.x = Math.cos(angle * progress) * (1 - progress);
          fruit.position.z = Math.sin(angle * progress) * (1 - progress);
        });
      }
      if (juiceStreams) {
        juiceStreams.colorBlendProgress = progress;
      }
      if (turbulence) {
        turbulence.intensity = progress * 0.8;
      }
      if (mixedJuiceMaterial) {
        const blend = progress;
        mixedJuiceMaterial.color.setHSL(0.08 + blend * 0.05, 0.6, 0.5);
      }
      if (fusionFillLevel) {
        fusionFillLevel.height = progress;
      }
      if (finalLineup && progress > 0.8) {
        finalLineup.visible = true;
        finalLineup.opacity = (progress - 0.8) / 0.2;
      }
    }
  };

  // ============================================================
  // PRODUCT CATALOGUE
  // ============================================================
  const productCatalogue = {
    init: () => {
      createProductCatalogue();
      setupProductFilters();
      setupFavourites();
      renderCatalogueUI();
    },
    getProduct: (flavorId) => {
      const flavor = fruitFlavors.find(f => f.id === flavorId);
      if (!flavor) return null;
      return {
        id: flavor.id,
        name: flavor.name,
        fruit: flavor.fruit,
        color: flavor.color,
        liquidColor: flavor.liquidColor,
        description: getFlavorDescription(flavorId),
        sizes: ['250ml', '500ml', '1000ml'],
        prices: { '250ml': 4.99, '500ml': 7.99, '1000ml': 11.99 },
        image: `/assets/models/${flavor.id}.glb`
      };
    }
  };

  // ============================================================
  // PRODUCT DETAILS
  // ============================================================
  const productDetails = {
    init: (flavorId) => {
      const product = productCatalogue.getProduct(flavorId);
      if (!product) return;
      create3DBottleViewer(product);
      setupBottleInteractions();
      renderProductDetailsUI(product);
    },
    transitionFromCard: (cardElement, flavorId) => {
      const product = productCatalogue.getProduct(flavorId);
      if (!product) return;
      const cardRect = cardElement.getBoundingClientRect();
      const clone = cardElement.cloneNode(true);
      clone.style.position = 'fixed';
      clone.style.left = `${cardRect.left}px`;
      clone.style.top = `${cardRect.top}px`;
      clone.style.width = `${cardRect.width}px`;
      clone.style.height = `${cardRect.height}px`;
      clone.style.transition = 'none';
      document.body.appendChild(clone);
      const cartRect = document.querySelector('.cart-icon').getBoundingClientRect();
      clone.style.transition = 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      clone.style.left = `${cartRect.left}px`;
      clone.style.top = `${cartRect.top}px`;
      clone.style.width = '40px';
      clone.style.height = '40px';
      clone.style.borderRadius = '50%';
      setTimeout(() => clone.remove(), 500);
      updateCartCount();
    }
  };

  // ============================================================
  // JUICE LAB
  // ============================================================
  const juiceLab = {
    init: () => {
      createFlavourSelectionUI();
      setupFlavourChangeHandlers();
      currentFlavour = fruitFlavors[0];
      updateJuiceLabVisuals(currentFlavour);
    },
    changeFlavour: (flavorIndex) => {
      currentFlavour = fruitFlavors[flavorIndex];
      updateJuiceLabVisuals(currentFlavour);
    },
    adjustTexture: (preference) => {
      texturePreference = preference;
      updateJuiceLabVisuals(currentFlavour);
    },
    selectContainer: (size) => {
      selectedSize = size;
      updateJuiceLabVisuals(currentFlavour);
    },
    pourJuice: () => {
      startPourAnimation();
    }
  };

  // ============================================================
  // PACK BUILDER
  // ============================================================
  const packBuilder = {
    init: () => {
      createPackBuilderUI();
      setupPackBuilderInteractions();
      updatePackPreview();
    },
    addProduct: (flavorId, size) => {
      // Validate slot availability, animate bottle into slot
    },
    removeProduct: (slotIndex) => {
      // Animate bottle out
    },
    resetPack: () => {
      // Clear all bottles
    },
    savePack: () => {
      // Persist to local storage
    },
    getSubtotal: () => {
      // Calculate subtotal
    }
  };

  // ============================================================
  // BOTTLE STUDIO
  // ============================================================
  const bottleStudio = {
    init: () => {
      createBottlePreview();
      setupDynamicTextures();
      setupBottleStudioControls();
      renderBottleStudioUI();
    },
    setLabelText: (text) => {
      updateLabelPreview(text);
    },
    setCapColour: (color) => {
      capColor = color;
      updateBottlePreview();
    },
    setLabelColour: (color) => {
      labelColor = color;
      updateBottlePreview();
    },
    reset: () => {
      // Reset all customizations
    },
    save: () => {
      // Persist to local storage, generate product card download
    }
  };

  // ============================================================
  // VIRTUAL VENDING MACHINE
  // ============================================================
  const virtualVendingMachine = {
    init: () => {
      createVendingMachine();
      setupVendingMachineSlots();
      setupDispenseInteraction();
      renderVendingMachineUI();
    },
    dispenseProduct: (slotIndex) => {
      // Prevent overlapping animations
      // Natural bottle travel through dispensing mechanism
    },
    collectProduct: (productId) => {
      // Show product in tray, allow inspection/customization
    }
  };

  // ============================================================
  // FLAVOUR FINDER QUIZ
  // ============================================================
  const flavourFinder = {
    init: () => {
      quizState = {
        questionsAnswered: 0,
        currentQuestion: 0,
        answers: {}
      };
      quizQuestions = [
        {
          question: 'How would you describe your preferred sweetness level?',
          options: ['Not sweet at all', 'Mildly sweet', 'Moderately sweet', 'Very sweet', 'Extremely sweet'],
          type: 'single'
        },
        {
          question: 'How do you prefer your juice in terms of tanginess?',
          options: ['Not tangy', 'Mildly tangy', 'Moderately tangy', 'Very tangy', 'Extremely tangy'],
          type: 'single'
        },
        {
          question: 'What texture do you prefer?',
          options: ['Smooth without pulp', 'Light pulp', 'Medium pulp', 'Heavy pulp', 'With seeds'],
          type: 'single'
        },
        {
          question: 'Do you enjoy tropical flavours?',
          options: ['Love them', 'Like some', 'Indifferent', 'Prefer citrus', 'Avoid them'],
          type: 'single'
        },
        {
          question: 'What refreshing characteristic do you value most?',
          options: ['Crisp/clean', 'Thick/creamy', 'Bright/citrusy', 'Cool/minty', 'Balanced'],
          type: 'single'
        }
      ];
      renderFlourFinderQuiz();
    },
    answerQuestion: (questionIndex, answer) => {
      quizState.answers[questionIndex] = answer;
      quizState.questionsAnswered++;
      if (quizState.questionsAnswered < quizQuestions.length) {
        renderFlourFinderQuiz();
      } else {
        const recommendation = calculateRecommendation(quizState.answers);
        showRecommendation(recommendation);
      }
    },
    calculateRecommendation: (answers) => {
      const scores = fruitFlavors.map(() => 0);
      if (answers[0] && answers[0] > 2) scores[1] += 1;
      if (answers[1] && answers[1] > 2) scores[0] += 1;
      if (answers[2] && answers[2] > 2) scores[2] += 1;
      if (answers[3] && answers[3] > 2) scores[4] += 1;
      if (answers[4] && answers[4] > 2) scores[0] += 1;
      return fruitFlavors[scores.indexOf(Math.max(...scores))];
    }
  };

  // ============================================================
  // CART, FAVOURITES & SAVED SELECTIONS
  // ============================================================
  const cartSystem = {
    cart: [],
    favourites: [],
    storageKey: 'pulp_cart_v1',
    storageKeyFaves: 'pulp_favourites_v1',

    addToCart: (product, quantity, size, customization) => {
      const existing = cart.find(item => item.product.id === product.id && item.size === size);
      if (existing) {
        existing.quantity += quantity;
      } else {
        cart.push({ product, quantity, size, customization });
      }
      updateCartUI();
      animateProductAddition(product);
    },
    removeFromCart: (productId) => {
      cart = cart.filter(item => item.product.id !== productId);
      updateCartUI();
    },
    updateQuantity: (productId, newQuantity) => {
      const item = cart.find(item => item.product.id === productId);
      if (item) {
        item.quantity = Math.max(0, newQuantity);
        if (item.quantity === 0) {
          cart = cart.filter(i => i.product.id !== productId);
        }
      }
      updateCartUI();
    },
    saveFavourites: () => {
      try {
        const validFaves = favourites.filter(fav => fav.product && fav.product.id);
        localStorage.setItem(storageKeyFaves, JSON.stringify({ version: 1, data: validFaves }));
      } catch (e) {
        console.warn('Could not save favourites:', e.message);
      }
    },
    loadFavourites: () => {
      try {
        const data = localStorage.getItem(storageKeyFaves);
        if (data) {
          const parsed = JSON.parse(data);
          if (parsed.version && parsed.data) {
            favourites = parsed.data;
          }
        }
      } catch (e) {
        console.warn('Could not load favourites:', e.message);
      }
    },
    getSubtotal: () => {
      return cart.reduce((sum, item) => {
        const price = item.product.prices[item.size] || 0;
        return sum + (price * item.quantity);
      }, 0);
    }
  };

  const initPersistence = () => {
    cartSystem.loadFavourites();
    window.addEventListener('storage', (e) => {
      if (e.key === 'pulp_favourites_v1') {
        cartSystem.loadFavourites();
      }
    });
  };

  // ============================================================
  // GRADIENT CONTROLLER
  // ============================================================
  const gradientController = {
    palettes: {
      'citrus-rush': { start: [0.95, 0.55, 0.15], end: [1.0, 0.4, 0.1] },
      'mango-magic': { start: [1.0, 0.72, 0.2], end: [0.96, 0.65, 0.13] },
      'berry-bliss': { start: [0.89, 0.35, 0.22], end: [0.91, 0.3, 0.24] },
      'kiwi-kick': { start: [0.37, 0.68, 0.16], end: [0.22, 0.59, 0.1] },
      'melon-wave': { start: [0.65, 0.78, 0.85], end: [0.5, 0.65, 0.7] },
      'tropical-fusion': { start: [1.0, 0.5, 0.1], end: [0.5, 0.5, 0.8] }
    },
    currentPalette: null,

    update: (scrollProgress, activeFlavour = null, activeSection = 0) => {
      let paletteKey = 'tropical-fusion';
      if (activeFlavour && fruitFlavors.some(f => f.id === activeFlavour)) {
        paletteKey = activeFlavour;
      } else if (activeSection >= 1 && activeSection <= 5) {
        paletteKey = fruitFlavors[activeSection - 1].id;
      }

      const palette = gradientController.palettes[paletteKey];
      if (!palette) return;

      const start = new THREE.Color(...palette.start);
      const end = new THREE.Color(...palette.end);
      const t = scrollProgress;
      const currentColor = start.lerp(end, t);

      if (renderer) {
        renderer.setClearColor(currentColor, 1);
      }
      document.body.style.background = currentColor.toHexString();

      if (studioLights && studioLights.color) {
        studioLights.color.set(currentColor.getHex());
      }

      // Ensure text contrast
      const luminosity = 0.2126 * currentColor.r + 0.7152 * currentColor.g + 0.0722 * currentColor.b;
      const textColor = luminosity > 0.5 ? '#0a0a0f' : '#e5e7eb';
      document.querySelectorAll('p, span, label').forEach(el => {
        el.style.color = textColor;
      });
    }
  };

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================
  const createFruitScene = (fruitIndex) => {
    if (fruitIndex === 0) createOrangeFruit();
    else if (fruitIndex === 1) createMangoFruit();
    else if (fruitIndex === 2) createStrawberryFruit();
    else if (fruitIndex === 3) createKiwiFruit();
    else if (fruitIndex === 4) createWatermelonFruit();
  };

  const createOrangeFruit = () => {
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffa500,
      metalness: 0.05,
      roughness: 0.3,
      sss: 1.5,
      sssType: 2,
      flatShading: false
    });
    const fruit = new THREE.Mesh(geometry, material);
    fruit.position.set(0, 1, 0);
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    scene.add(fruit);
    fruitMeshes = fruitMeshes || [];
    fruitMeshes[0] = fruit;
  };

  const createMangoFruit = () => {
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffb733,
      metalness: 0.08,
      roughness: 0.25,
      sss: 1.2,
      sssType: 2
    });
    const fruit = new THREE.Mesh(geometry, material);
    fruit.position.set(0, 1, 0);
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    scene.add(fruit);
    fruitMeshes = fruitMeshes || [];
    fruitMeshes[1] = fruit;
  };

  const createStrawberryFruit = () => {
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0xe55934,
      metalness: 0.1,
      roughness: 0.3,
      sss: 2.0,
      sssType: 2
    });
    const fruit = new THREE.Mesh(geometry, material);
    fruit.position.set(0, 1, 0);
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    scene.add(fruit);
    fruitMeshes = fruitMeshes || [];
    fruitMeshes[2] = fruit;
  };

  const createKiwiFruit = () => {
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0xaed581,
      metalness: 0.1,
      roughness: 0.35,
      sss: 1.8,
      sssType: 2
    });
    const fruit = new THREE.Mesh(geometry, material);
    fruit.position.set(0, 1, 0);
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    scene.add(fruit);
    fruitMeshes = fruitMeshes || [];
    fruitMeshes[3] = fruit;
  };

  const createWatermelonFruit = () => {
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      color: 0x4fd9c5,
      metalness: 0.1,
      roughness: 0.3,
      sss: 1.5,
      sssType: 2
    });
    const fruit = new THREE.Mesh(geometry, material);
    fruit.position.set(0, 1, 0);
    fruit.castShadow = true;
    fruit.receiveShadow = true;
    scene.add(fruit);
    fruitMeshes = fruitMeshes || [];
    fruitMeshes[4] = fruit;
  };

  const addSceneTitle = (titleText) => {
    const title = document.createElement('h2');
    title.textContent = titleText;
    title.style.cssText = `
      position: absolute;
      top: 30px;
      left: 50%;
      transform: translateX(-50%);
      color: white;
      font-family: 'Bebas Neue', sans-serif;
      font-size: 2rem;
      text-shadow: 0 0 20px rgba(255,107,53,0.5);
      z-index: 100;
      white-space: nowrap;
    `;
    document.body.appendChild(title);
  };

  const create3DBottleViewer = (product) => {
    const loader = new THREE.GLTFLoader();
    loader.load(
      product.image,
      (gltf) => {
        const bottle = gltf.scene;
        bottle.name = 'PULP_Bottle';
        bottle.position.set(0, 0, 0);
        bottle.scale.set(1, 1, 1);
        scene.add(bottle);
        currentBottle = bottle;
        setupDragRotation(bottle);
        setupBottleZoom();
        if (effectComposer) effectComposer.render();
        else renderer.render(scene, camera);
      },
      (xhr) => {
        if (xhr.lengthComputable) {
          console.log(`Model loading: ${xhr.loaded / xhr.total * 100}%`);
        }
      },
      (error) => {
        console.error('Error loading bottle model:', error);
        createProceduralBottle(product);
      }
    );
  };

  const createProceduralBottle = (product) => {
    const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.5, 1.8, 32);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.95,
      thickness: 0.05,
      metalness: 0.0,
      roughness: 0.0,
      ior: 1.5
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.set(0, -0.2, 0);
    scene.add(body);

    const neckGeometry = new THREE.CylinderGeometry(0.32, 0.25, 0.5, 32);
    const neck = new THREE.Mesh(neckGeometry, bodyMaterial);
    neck.position.set(0, 0.65, 0);
    scene.add(neck);

    const capGeometry = new THREE.SphereGeometry(0.25, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
    const cap = new THREE.Mesh(capGeometry, bodyMaterial);
    cap.position.set(0, 1.15, 0);
    cap.rotation.z = Math.PI / 2;
    scene.add(cap);

    const labelGeometry = new THREE.PlaneGeometry(0.8, 0.4);
    const labelMaterial = new THREE.MeshBasicMaterial({
      color: 0xdddddd,
      transparent: true,
      opacity: 0.8
    });
    const label = new THREE.Mesh(labelGeometry, labelMaterial);
    label.position.set(0, 0.8, 0.51);
    label.rotation.x = Math.PI / 2;
    scene.add(label);

    currentBottle = { type: 'procedural' };
  };

  const setupDragRotation = (bottle) => {
    let isDragging = false;
    let lastMouseX = 0;
    let currentRotationY = bottle.rotation.y || 0;

    const onMouseDown = (e) => { isDragging = true; lastMouseX = e.clientX; };
    const onMouseMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - lastMouseX;
      currentRotationY += deltaX * 0.01;
      bottle.rotation.y = currentRotationY;
      lastMouseX = e.clientX;
    };
    const onMouseUp = () => { isDragging = false; };
    const onTouchStart = (e) => { if (e.touches.length > 0) { isDragging = true; lastMouseX = e.touches[0].clientX; } };
    const onTouchMove = (e) => { if (!isDragging) return; if (e.touches.length > 0) { const deltaX = e.touches[0].clientX - lastMouseX; currentRotationY += deltaX * 0.01; bottle.rotation.y = currentRotationY; lastMouseX = e.touches[0].clientX; } };
    const onTouchEnd = () => { isDragging = false; };

    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('touchstart', onTouchStart);
    document.addEventListener('touchmove', onTouchMove);
    document.addEventListener('touchend', onTouchEnd);
  };

  const setupBottleZoom = () => {
    let zoomLevel = 1;
    const minZoom = 1;
    const maxZoom = 3;
    const handleWheel = (e) => {
      e.preventDefault();
      zoomLevel = Math.max(minZoom, Math.min(maxZoom, zoomLevel + e.deltaY * -0.001));
      if (currentBottle) {
        currentBottle.scale.set(zoomLevel, zoomLevel, zoomLevel);
      }
    };
    document.addEventListener('wheel', handleWheel, { passive: false });
  };

  const setupProductFilters = () => {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const flavour = btn.dataset.flavour;
        renderFilteredCatalogue(flavour);
      });
    });
    document.querySelectorAll('.sort-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sortBy = btn.dataset.sort;
        renderSortedCatalogue(sortBy);
      });
    });
  };

  const setupFavourites = () => {
    document.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const productId = btn.dataset.product;
        toggleFavourite(productId);
      });
    });
  };

  const toggleFavourite = (productId) => {
    let isFav = cartSystem.favourites.some(f => f.product.id === productId);
    if (isFav) {
      cartSystem.favourites = cartSystem.favourites.filter(f => f.product.id !== productId);
    } else {
      const product = productCatalogue.getProduct(/* flavourId */);
      if (product) {
        cartSystem.favourites.push({ product, note: 'Saved for later' });
      }
    }
    updateFavouriteUI(productId, !isFav);
    cartSystem.saveFavourites();
  };

  const updateFavouriteUI = (productId, isFavourite) => {
    document.querySelectorAll(`.fav-btn[data-product="${productId}"]`).forEach(btn => {
      if (isFavourite) {
        btn.innerHTML = '<svg>★</svg> Saved';
        btn.classList.add('favourited');
      } else {
        btn.innerHTML = '<svg>☆</svg> Favorite';
        btn.classList.remove('favourited');
      }
    });
  };

  const calculateRecommendation = (answers) => {
    const scores = fruitFlavors.map(() => 0);
    if (answers[0] && answers[0] > 2) scores[1] += 1;
    if (answers[1] && answers[1] > 2) scores[0] += 1;
    if (answers[2] && answers[2] > 2) scores[2] += 1;
    if (answers[3] && answers[3] > 2) scores[4] += 1;
    if (answers[4] && answers[4] > 2) scores[0] += 1;
    return fruitFlavors[scores.indexOf(Math.max(...scores))];
  };

  const showRecommendation = (recommendedFlavour) => {
    const product = productCatalogue.getProduct(recommendedFlavour.id);
    if (!product) return;
    const recElement = document.createElement('div');
    recElement.className = 'flavour-recommendation';
    recElement.innerHTML = `
      <h3>We recommend: ${product.name}</h3>
      <p>${product.description}</p>
      <div class="recommendation-cta">
        <button class="explore-btn">Explore ${product.name}</button>
        <button class="customize-btn">Customize</button>
      </div>
    `;
    document.body.appendChild(recElement);
    recElement.style.opacity = '0';
    setTimeout(() => { recElement.style.opacity = '1'; }, 100);
    const exploreBtn = recElement.querySelector('.explore-btn');
    const customizeBtn = recElement.querySelector('.customize-btn');
    if (exploreBtn) {
      exploreBtn.addEventListener('click', () => {
        currentScene = 7;
        transitionToScene(7);
      });
    }
    if (customizeBtn) {
      customizeBtn.addEventListener('click', () => {
        bottleStudio.init();
      });
    }
  };

  const animateProductAddition = (product) => {
    const card = document.querySelector(`.product-card[data-product="${product.id}"]`);
    if (!card) return;
    const cardRect = card.getBoundingClientRect();
    const clone = card.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.left = `${cardRect.left}px`;
    clone.style.top = `${cardRect.top}px`;
    clone.style.width = `${cardRect.width}px`;
    clone.style.height = `${cardRect.height}px`;
    clone.style.transition = 'none';
    document.body.appendChild(clone);
    const cartRect = document.querySelector('.cart-icon').getBoundingClientRect();
    clone.style.transition = 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    clone.style.left = `${cartRect.left}px`;
    clone.style.top = `${cartRect.top}px`;
    clone.style.width = '40px';
    clone.style.height = '40px';
    clone.style.borderRadius = '50%';
    setTimeout(() => clone.remove(), 500);
    updateCartCount();
  };

  const updateCartCount = () => {
    const count = cartSystem.cart.reduce((sum, item) => sum + item.quantity, 0);
    const countEl = document.querySelector('.cart-count');
    if (countEl) {
      countEl.textContent = count;
      countEl.style.opacity = count > 0 ? '1' : '0';
    }
  };

  const setupDynamicTextures = () => {
    const labelCanvas = document.createElement('canvas');
    const ctx = labelCanvas.getContext('2d');
    labelCanvas.width = 512;
    labelCanvas.height = 256;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
    ctx.font = 'bold 36px Space Grotesk';
    ctx.fillStyle = '#0a0a0f';
    ctx.fillText('PULP', labelCanvas.width / 2, 60);
    ctx.textAlign = 'center';
    const labelTexture = new THREE.CanvasTexture(labelCanvas);
    labelTexture.wrapS = THREE.RepeatWrapping;
    labelTexture.wrapT = THREE.RepeatWrapping;
    if (currentBottle && currentBottle.traverse) {
      currentBottle.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.map = labelTexture;
        }
      });
    }
  };

  const render = () => {
    if (!renderer) return;
    const delta = clock.getDelta();
    if (!delta) {
      animationFrameId = requestAnimationFrame(render);
      return;
    }
    if (controls) {
      controls.update();
    }
    if (effectComposer) {
      effectComposer.render();
    } else {
      renderer.render(scene, camera);
    }
    animationFrameId = requestAnimationFrame(render);
  };

  const cleanupThree = () => {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    isAnimating = false;

    if (fruitMeshes) {
      fruitMeshes.forEach(mesh => { if (mesh && mesh.parent) scene.remove(mesh); });
      fruitMeshes = [];
    }
    if (interiorMeshes) {
      interiorMeshes.forEach(mesh => { if (mesh && mesh.parent) scene.remove(mesh); });
      interiorMeshes = [];
    }
    if (liquidAnimation) liquidAnimation = null;
    if (dropletMeshes) {
      dropletMeshes.forEach(mesh => { if (mesh && mesh.parent) scene.remove(mesh); });
      dropletMeshes = [];
    }
    if (fillLevel) {}
    if (meniscus) { if (meniscus.parent) scene.remove(meniscus); }
    if (ripples) { if (ripples.parent) scene.remove(ripples); }
    if (foamLayer) { if (foamLayer.parent) scene.remove(foamLayer); }
    if (bubbleMeshes) {
      bubbleMeshes.forEach(mesh => { if (mesh && mesh.parent) scene.remove(mesh); });
      bubbleMeshes = [];
    }
    if (pulpParticles) { if (pulpParticles.parent) scene.remove(pulpParticles); pulpParticles = null; }
    if (heroBottle) { if (heroBottle.parent) scene.remove(heroBottle); heroBottle = null; }
    if (productLabel) { if (productLabel.parent) scene.remove(productLabel); productLabel = null; }
    if (condensation) { if (condensation.parent) scene.remove(condensation); }
    if (studioLights) { if (studioLights.parent) scene.remove(studioLights); }
    if (bottleParticles) { if (bottleParticles.parent) scene.remove(bottleParticles); }
    if (finalLineup) { if (finalLineup.parent) scene.remove(finalLineup); }
    if (fusionFruitMeshes) {
      fusionFruitMeshes.forEach(mesh => { if (mesh && mesh.parent) scene.remove(mesh); });
      fusionFruitMeshes = [];
    }
    if (juiceStreams) { if (juiceStreams.parent) scene.remove(juiceStreams); }
    if (turbulence) { if (turbulence.parent) scene.remove(turbulence); }
    if (mixedJuiceMaterial) mixedJuiceMaterial = null;
    if (fusionFillLevel) fusionFillLevel = null;
  };

  const transitionToScene = (sceneNumber) => {
    currentScene = sceneNumber;
    document.querySelectorAll('.scene-title').forEach(el => el.remove());
    document.querySelectorAll('.cta-element').forEach(el => el.remove());
    switch (sceneNumber) {
      case 1: if (window.scene1) window.scene1.init(); break;
      case 2: if (window.scene2) window.scene2.init(); break;
      case 3: if (window.scene3) window.scene3.init(); break;
      case 4: if (window.scene4) window.scene4.init(); break;
      case 5: if (window.scene5) window.scene5.init(); break;
      case 6: initFlavourWorlds(); break;
      case 7: if (window.tropicalFusion) window.tropicalFusion.init(); break;
      default: if (window.scene1) window.scene1.init();
    }
  };

  const initFlavourWorlds = () => {
    document.body.classList.add('flavour-worlds-active');
    const flavourGrid = document.createElement('div');
    flavourGrid.className = 'flavour-worlds-grid';
    flavourGrid.innerHTML = '';
    fruitFlavors.forEach((flavor, i) => {
      const card = document.createElement('div');
      card.className = 'flavour-world-card';
      card.innerHTML = `
        <div class="flavour-color-indicator" style="background: ${getFlavourHex(flavor.color)}"></div>
        <h4>${flavor.name}</h4>
        <p>${getFlavorDescription(flavor.id)}</p>
        <button class="enter-world-btn" data-flavour="${flavor.id}">Enter ${flavor.name}</button>
      `;
      card.querySelector('.enter-world-btn').addEventListener('click', () => {
        activateFlavourWorld(flavor.id);
      });
      flavourGrid.appendChild(card);
    });
    document.body.appendChild(flavourGrid);
  };

  const activateFlavourWorld = (flavorId) => {
    currentFlavour = fruitFlavors.find(f => f.id === flavorId);
    gradientController.update(scrollProgress, flavorId);
    createFlavourSpecificScene(flavorId);
  };

  const createFlavourSpecificScene = (flavorId) => {
    const flavor = fruitFlavors.find(f => f.id === flavorId);
    if (!flavor) return;
    gradientController.update(scrollProgress, flavorId);
    createFruitScene(fruitFlavors.indexOf(flavor));
    const cta = document.createElement('button');
    cta.className = 'flavour-cta';
    cta.textContent = flavor.cta || `Explore ${flavor.name}`;
    cta.addEventListener('click', () => productDetails.init(flavorId));
    document.body.appendChild(cta);
  };

  const getFlavorDescription = (flavorId) => {
    const descriptions = {
      citrus: 'Bright orange juice with natural pulp',
      mango: 'Rich mango nectar with thick texture',
      berry: 'Vibrant strawberry juice with deep red colour',
      kiwi: 'Fresh kiwi with subtle seed details',
      watermelon: 'Light watermelon juice, cool and refreshing'
    };
    const mapping = {
      citrus-rush: 'citrus',
      mango-magic: 'mango',
      berry-bliss: 'berry',
      kiwi-kick: 'kiwi',
      melon-wave: 'watermelon'
    };
    return descriptions[mapping[flavorId] || 'citrus'];
  };

  const getFlavourHex = (color) => {
    const hex = color.toString(16).padStart(6, '0');
    return `#${hex}`;
  };

  const createTropicalFusionScene = () => {
    fusionFruitMeshes = [];
    fruitFlavors.slice(0, 5).forEach((flavor, i) => {
      const geometry = new THREE.SphereGeometry(0.5, 32, 32);
      const material = new THREE.MeshStandardMaterial({ color: flavor.color, metalness: 0.1, roughness: 0.3 });
      const fruit = new THREE.Mesh(geometry, material);
      fruit.position.set(
        Math.cos((i / 5) * Math.PI * 2) * 1.5,
        Math.sin((i / 5) * Math.PI * 2) * 1.5,
        -2
      );
      fruit.name = flavor.id;
      scene.add(fruit);
      fusionFruitMeshes.push(fruit);
    });

    const mixedGeometry = new THREE.SphereGeometry(0.8, 64, 64);
    mixedJuiceMaterial = new THREE.MeshStandardMaterial({
      color: 0x7bcfe6,
      metalness: 0.1,
      roughness: 0.4,
      transmissive: 0.8
    });
    const mixedJuice = new THREE.Mesh(mixedGeometry, mixedJuiceMaterial);
    mixedJuice.position.set(0, 0.5, -1);
    scene.add(mixedJuice);

    turbulence = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide
    }));
    turbulence.position.set(0, 1, -1);
    scene.add(turbulence);

    finalLineup = new THREE.Group();
    finalLineup.position.set(0, -2, -5);
    scene.add(finalLineup);

    fruitFlavors.forEach((flavor, i) => {
      const bottleGeometry = new THREE.CylinderGeometry(0.2, 0.3, 1.2, 32);
      const bottleMaterial = new THREE.MeshPhysicalMaterial({
        transmission: 0.95, thickness: 0.05, metalness: 0.0, roughness: 0.0, ior: 1.5
      });
      const bottle = new THREE.Mesh(bottleGeometry, bottleMaterial);
      bottle.position.set((i - 2.5) * 0.6, 0, 0);
      bottle.rotation.z = Math.PI / 2;
      finalLineup.add(bottle);
    });
  };

  const addFlavourCTA = () => {
    const ctaContainer = document.createElement('div');
    ctaContainer.className = 'flavour-cta-container';
    fruitFlavors.forEach((flavor, i) => {
      const btn = document.createElement('button');
      btn.className = 'flavour-cta';
      btn.textContent = ` ${flavor.name}`;
      btn.addEventListener('click', () => activateFlavourWorld(flavor.id));
      ctaContainer.appendChild(btn);
    });
    document.body.appendChild(ctaContainer);
  };

  const addProductLineupCTA = () => {
    const cta = document.createElement('button');
    cta.className = 'product-lineup-cta';
    cta.textContent = 'View Complete Collection';
    cta.addEventListener('click', () => {
      productCatalogue.init();
      currentScene = 8;
    });
    document.body.appendChild(cta);
  };

  const initWebsite();
})();