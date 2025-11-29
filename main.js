/**
 * ═══════════════════════════════════════════════════════════════
 * PLANETAS CÓSMICOS ENTRELAZADOS - MAIN
 * ═══════════════════════════════════════════════════════════════
 * 
 * Sistema de nebulosas que se conectan como neuronas.
 * - Nebulosa reactiva al mouse
 * - Conexión neuronal tipo dendrita con pulsos
 * - Sinapsis en el punto de fusión
 * - Mezcla de colores cuando la conexión es máxima
 */

(function() {
    'use strict';

    // ═══════════════════════════════════════════════════════════════
    // VARIABLES DE LA ESCENA
    // ═══════════════════════════════════════════════════════════════
    
    let scene, camera, renderer;
    let clock = new THREE.Clock();
    
    // Objetos de la escena
    let nebula, nebulaUniforms;
    let neural, neuralUniforms;
    let synapse, synapseUniforms;
    
    // ═══ TRANSICIÓN SUAVE ═══
    let unificationProgress = 0;  // 0 = sin unificar, 1 = totalmente unificado
    const transitionSpeed = 0.025; // Velocidad de transición (más bajo = más suave)
    
    // Referencias a módulos
    const Config = window.CosmicConfig;
    const Comm = window.CosmicCommunication;
    const Mouse = window.CosmicMouse;
    const Geometry = window.CosmicGeometry;
    
    // ═══════════════════════════════════════════════════════════════
    // INICIALIZACIÓN
    // ═══════════════════════════════════════════════════════════════
    
    function init() {
        Comm.init();
        initScene();
        createObjects();
        Mouse.init(camera);
        createUI();
        setupEvents();
        animate();
        
        console.log('✨ Sistema cósmico neuronal iniciado');
    }
    
    // ═══════════════════════════════════════════════════════════════
    // ESCENA THREE.JS
    // ═══════════════════════════════════════════════════════════════
    
    function initScene() {
        const canvas = document.getElementById('scene');
        
        scene = new THREE.Scene();
        
        camera = new THREE.PerspectiveCamera(
            65,
            window.innerWidth / window.innerHeight,
            1,
            2000
        );
        camera.position.z = 450;
        
        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: false
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000005, 1);
    }
    
    // ═══════════════════════════════════════════════════════════════
    // CREACIÓN DE OBJETOS
    // ═══════════════════════════════════════════════════════════════
    
    // Objeto de esfera unificada (cuando las ventanas se superponen)
    let unifiedSphere, unifiedUniforms;
    
    function createObjects() {
        const colors = Comm.getColors();
        
        // 1. Nebulosa principal (reactiva al mouse, mezcla colores)
        const nebulaObj = Geometry.createNebula(colors.main, colors.glow, colors.other);
        nebula = nebulaObj.mesh;
        nebulaUniforms = nebulaObj.uniforms;
        scene.add(nebula);
        
        // 2. Conexión neuronal (tipo dendrita/axón)
        const neuralObj = Geometry.createNeural(colors.main, colors.other);
        neural = neuralObj.mesh;
        neuralUniforms = neuralObj.uniforms;
        scene.add(neural);
        
        // 3. Sinapsis (punto de fusión cuando la conexión es alta)
        const synapseObj = Geometry.createSynapse(colors.main, colors.other);
        synapse = synapseObj.mesh;
        synapseUniforms = synapseObj.uniforms;
        scene.add(synapse);
        
        // 4. Esfera unificada (cuando las ventanas se superponen)
        const unifiedObj = Geometry.createUnifiedSphere(colors.main, colors.other);
        unifiedSphere = unifiedObj.mesh;
        unifiedUniforms = unifiedObj.uniforms;
        scene.add(unifiedSphere);
    }
    
    // ═══════════════════════════════════════════════════════════════
    // INTERFAZ DE USUARIO
    // ═══════════════════════════════════════════════════════════════
    
    function createUI() {
        const cursor = document.createElement('div');
        cursor.className = 'cursor';
        document.body.appendChild(cursor);
        
        document.addEventListener('mousemove', function(e) {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';
        });
        
        const status = document.createElement('div');
        status.className = 'status';
        status.id = 'status';
        
        const indicator = document.createElement('span');
        indicator.className = 'planet-indicator ' + (Comm.isGreen ? 'emerald' : 'ruby');
        
        const text = document.createElement('span');
        text.id = 'status-text';
        text.textContent = Comm.isGreen ? 'Neurona Esmeralda' : 'Neurona Rubí';
        
        status.appendChild(indicator);
        status.appendChild(text);
        document.body.appendChild(status);
        
        // ═══ CRÉDITOS ═══
        const credits = document.createElement('div');
        credits.className = 'credits';
        credits.innerHTML = `
            <div class="author">✦ JHONAS Dev ✦</div>
            <div class="instagram">@jhonas_10_01</div>
            <div class="tech">Three.js • WebGL • GLSL Shaders</div>
        `;
        document.body.appendChild(credits);
    }
    
    function updateUI() {
        const statusEl = document.getElementById('status');
        const textEl = document.getElementById('status-text');
        const planetName = Comm.isGreen ? 'Esmeralda' : 'Rubí';
        
        // Estado: Unificación COMPLETA (ventana completamente dentro de otra)
        if (Comm.isFullyOverlapping) {
            statusEl.className = 'status connected unified';
            textEl.textContent = `✧ UNIFICACIÓN CÓSMICA ✧`;
        }
        // Estado: Unión PARCIAL (transición)
        else if (Comm.isOverlapping && Comm.overlapAmount > 0.1) {
            statusEl.className = 'status connected merging';
            const percent = Math.round(Comm.overlapAmount * 100);
            textEl.textContent = `${planetName} ⟐ Fusionando ${percent}%`;
        }
        // Estado: Sinapsis completa (sin superposición)
        else if (Comm.linkStrength > 0.85) {
            statusEl.className = 'status connected fusion';
            textEl.textContent = `${planetName} ⚡ ¡SINAPSIS COMPLETA!`;
        } else if (Comm.linkStrength > 0.5) {
            statusEl.className = 'status connected active';
            const percent = Math.round(Comm.linkStrength * 100);
            textEl.textContent = `${planetName} 🔗 Fusión ${percent}%`;
        } else if (Comm.linkStrength > 0.1) {
            statusEl.className = 'status connected';
            const percent = Math.round(Comm.linkStrength * 100);
            textEl.textContent = `${planetName} ↔ Conexión ${percent}%`;
        } else {
            statusEl.className = 'status';
            textEl.textContent = Comm.isGreen ? 'Neurona Esmeralda' : 'Neurona Rubí';
        }
    }
    
    // ═══════════════════════════════════════════════════════════════
    // EVENTOS
    // ═══════════════════════════════════════════════════════════════
    
    function setupEvents() {
        window.addEventListener('resize', function() {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
        
        const cursor = document.querySelector('.cursor');
        document.addEventListener('mousedown', function() {
            cursor.classList.add('active');
        });
        document.addEventListener('mouseup', function() {
            cursor.classList.remove('active');
        });
    }
    
    // ═══════════════════════════════════════════════════════════════
    // ACTUALIZACIÓN DE OBJETOS
    // ═══════════════════════════════════════════════════════════════
    
    function updateNebula(time) {
        if (!nebulaUniforms) return;
        
        nebulaUniforms.uTime.value = time;
        nebulaUniforms.uLinkStrength.value = Comm.linkStrength;
        
        // ═══ MEZCLA PROGRESIVA DE COLORES ═══
        // Durante superposición PARCIAL, los colores se fusionan gradualmente
        if (Comm.isOverlapping && !Comm.isFullyOverlapping) {
            // Superposición parcial: mezclar colores progresivamente
            nebulaUniforms.uColorMixAmount.value = Comm.partialOverlapProgress * 0.7; // Hasta 70% mezcla
        } else if (Comm.isFullyOverlapping) {
            // Superposición completa: mezcla total
            nebulaUniforms.uColorMixAmount.value = 1.0;
        } else {
            // Sin superposición: sin mezcla
            nebulaUniforms.uColorMixAmount.value = 0;
        }
        
        nebulaUniforms.uLinkDirection.value.set(
            Comm.linkDirection.x,
            Comm.linkDirection.y,
            0.3
        ).normalize();
        
        // ═══ REACTIVIDAD CON EL MOUSE ═══
        nebulaUniforms.uMousePos.value.copy(Mouse.getPosition());
        nebulaUniforms.uMouseInfluence.value = Mouse.getInfluence();
        
        // Rotación suave (más rápida con conexión)
        const rotSpeed = Config.animation.rotationSpeed * (1 + Comm.linkStrength * 2);
        nebula.rotation.y += rotSpeed;
        nebula.rotation.x = Math.sin(time * 0.08) * 0.1;
    }
    
    // Variable local para animación orgánica del embudo
    let localFunnelGrowth = 0;
    
    function updateNeural(time) {
        if (!neuralUniforms || !neural) return;
        
        // El embudo aparece cuando están MÁS CERCA (linkStrength > 0.3)
        const appearThreshold = 0.3;
        const isCloseEnough = Comm.linkStrength > appearThreshold;
        
        // ═══ ANIMACIÓN ORGÁNICA DE CRECIMIENTO ═══
        // El embudo crece gradualmente desde 0 cuando pasa el threshold
        if (isCloseEnough && !Comm.isFullyOverlapping) {
            // Crecer lentamente para efecto orgánico
            const growthSpeed = 0.02;
            localFunnelGrowth = Math.min(localFunnelGrowth + growthSpeed, 1);
        } else {
            // Desaparecer más rápido
            const shrinkSpeed = 0.04;
            localFunnelGrowth = Math.max(localFunnelGrowth - shrinkSpeed, 0);
        }
        
        // fusionProgress solo llega a 1 cuando isFullyOverlapping es true
        let fusionProgress = 0;
        if (Comm.isFullyOverlapping) {
            fusionProgress = 1;
        } else if (Comm.isOverlapping) {
            fusionProgress = Comm.partialOverlapProgress * 0.3;
        }
        
        // Mostrar cuando hay crecimiento visible
        const showNeural = localFunnelGrowth > 0.02;
        neural.visible = showNeural;
        
        if (showNeural) {
            neuralUniforms.uTime.value = time;
            
            // Usar easing para que el crecimiento sea más suave
            const easedGrowth = easeOutCubic(localFunnelGrowth);
            
            // Aplicar el crecimiento orgánico
            neuralUniforms.uLinkStrength.value = Comm.linkStrength * easedGrowth;
            neuralUniforms.uFusionProgress.value = fusionProgress;
            
            // El embudo crece en longitud gradualmente
            const screenExtension = Math.max(window.innerWidth, window.innerHeight) * 0.5;
            neuralUniforms.uScreenEdge.value = screenExtension * Comm.linkStrength * easedGrowth;
            
            neuralUniforms.uLinkDirection.value.set(
                Comm.linkDirection.x,
                Comm.linkDirection.y,
                0.3
            ).normalize();
        }
    }
    
    // Función de easing para crecimiento suave
    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }
    
    function updateSynapse(time) {
        if (!synapseUniforms || !synapse) return;
        
        // La sinapsis aparece cuando:
        // 1. Conexión fuerte (linkStrength >= 0.6)
        // 2. NO hay superposición
        // 3. El embudo está CRECIENDO (localFunnelGrowth alto), no desapareciendo
        const threshold = 0.6;
        const showSynapse = Comm.linkStrength >= threshold && 
                           !Comm.isOverlapping && 
                           localFunnelGrowth > 0.5;  // Solo si embudo está visible
        synapse.visible = showSynapse;
        
        if (showSynapse) {
            const fusionStrength = (Comm.linkStrength - threshold) / (1 - threshold);
            // Suavizar con el crecimiento del embudo
            const effectiveStrength = fusionStrength * localFunnelGrowth;
            
            synapseUniforms.uTime.value = time;
            synapseUniforms.uFusionStrength.value = Math.min(effectiveStrength * 1.2, 1);
            
            synapseUniforms.uLinkDirection.value.set(
                Comm.linkDirection.x,
                Comm.linkDirection.y,
                0
            ).normalize();
            
            synapse.position.set(
                Comm.linkDirection.x * 70 * effectiveStrength,
                Comm.linkDirection.y * 70 * effectiveStrength,
                0
            );
        }
    }
    
    function updateUnifiedSphere(time) {
        if (!unifiedUniforms || !unifiedSphere) return;
        
        // ═══ ESTADOS DE SUPERPOSICIÓN ═══
        const isPartial = Comm.isOverlapping && !Comm.isFullyOverlapping;
        const isFull = Comm.isFullyOverlapping;
        
        // ═══ TRANSICIÓN SUAVE ═══
        // Interpolar gradualmente hacia el estado objetivo
        const targetProgress = isFull ? 1 : 0;
        
        if (unificationProgress < targetProgress) {
            unificationProgress = Math.min(unificationProgress + transitionSpeed, targetProgress);
        } else if (unificationProgress > targetProgress) {
            unificationProgress = Math.max(unificationProgress - transitionSpeed * 1.5, targetProgress);
        }
        
        // Usar easing para suavizar aún más
        const easedProgress = easeInOutCubic(unificationProgress);
        
        // ═══ ESFERA UNIFICADA ═══
        // Mostrar cuando hay algo de progreso de unificación
        unifiedSphere.visible = unificationProgress > 0.01;
        
        if (unifiedSphere.visible) {
            unifiedUniforms.uTime.value = time;
            unifiedUniforms.uUnifyStrength.value = easedProgress;
            unifiedUniforms.uTransitionProgress.value = unificationProgress;
            
            // Escala más pequeña (de 0.3 a 0.9) para no ocupar toda la pantalla
            const scale = 0.3 + easedProgress * 0.6;
            unifiedSphere.scale.set(scale, scale, scale);
            
            // Rotación majestuosa
            unifiedSphere.rotation.y += 0.003 + 0.004 * easedProgress;
            unifiedSphere.rotation.x = Math.sin(time * 0.15) * 0.12 * easedProgress;
        }
        
        // ═══ ANIMACIÓN DE LA NEBULOSA ═══
        if (nebula) {
            // La nebulosa se desvanece gradualmente durante unificación
            const nebulaOpacity = 1 - easedProgress;
            
            if (nebulaOpacity < 0.01) {
                nebula.visible = false;
            } else {
                nebula.visible = true;
                
                // Comprimir nebulosa durante transición
                let compressionFactor = 1;
                if (isPartial) {
                    compressionFactor = 1 - Comm.partialOverlapProgress * 0.3;
                }
                // Comprimir más durante unificación
                compressionFactor *= (1 - easedProgress * 0.5);
                nebula.scale.set(compressionFactor, compressionFactor, compressionFactor);
                
                // Rotación extra durante fusión
                const extraRotation = (Comm.partialOverlapProgress || 0) * 0.01 + easedProgress * 0.02;
                nebula.rotation.y += extraRotation;
                
                // Ajustar opacidad en el shader si está disponible
                if (nebulaUniforms.uOpacity) {
                    nebulaUniforms.uOpacity.value = nebulaOpacity;
                }
            }
        }
        
        // ═══ OCULTAR EMBUDO Y SINAPSIS GRADUALMENTE ═══
        if (neural) {
            // Embudo desaparece suavemente durante unificación
            neural.visible = easedProgress < 0.7;
        }
        if (synapse) {
            synapse.visible = easedProgress < 0.5;
        }
    }
    
    // Función de easing para transiciones suaves
    function easeInOutCubic(t) {
        return t < 0.5 
            ? 4 * t * t * t 
            : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    // ═══════════════════════════════════════════════════════════════
    // LOOP DE ANIMACIÓN
    // ═══════════════════════════════════════════════════════════════
    
    function animate() {
        requestAnimationFrame(animate);
        
        const time = clock.getElapsedTime();
        
        Mouse.update();
        
        updateNebula(time);
        updateNeural(time);
        updateSynapse(time);
        updateUnifiedSphere(time);
        
        updateUI();
        
        renderer.render(scene, camera);
    }
    
    // ═══════════════════════════════════════════════════════════════
    // INICIO
    // ═══════════════════════════════════════════════════════════════
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
