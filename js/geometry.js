/**
 * GEOMETRÍAS
 * Creación de las geometrías de partículas
 */

window.CosmicGeometry = {
    
    /**
     * Crea la geometría de la nebulosa cósmica (reactiva al mouse)
     */
    createNebula: function(color, glowColor, otherColor) {
        const config = window.CosmicConfig;
        const shaders = window.CosmicShaders.nebula;
        const count = config.particles.nebula;
        const radius = config.dimensions.nebulaRadius;
        
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const randoms = new Float32Array(count);
        
        for (let i = 0; i < count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const u = Math.random();
            const r = radius * Math.pow(u, 0.35);
            
            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = r * Math.cos(phi);
            
            sizes[i] = Math.random() * 6 + 2 + (Math.random() > 0.95 ? 8 : 0);
            randoms[i] = Math.random();
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
        
        const uniforms = {
            uTime: { value: 0 },
            uColor: { value: new THREE.Color(color) },
            uGlowColor: { value: new THREE.Color(glowColor) },
            uOtherColor: { value: new THREE.Color(otherColor || '#ffffff') },
            uLinkStrength: { value: 0 },
            uLinkDirection: { value: new THREE.Vector3(0, 0, 1) },
            uMousePos: { value: new THREE.Vector3(0, 0, 0) },
            uMouseInfluence: { value: 0 },
            uColorMixAmount: { value: 0 }  // Para mezcla progresiva de colores
        };
        
        const material = new THREE.ShaderMaterial({
            uniforms: uniforms,
            vertexShader: shaders.vertex,
            fragmentShader: shaders.fragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        
        const mesh = new THREE.Points(geometry, material);
        
        return { mesh, uniforms };
    },
    
    /**
     * Crea la conexión neuronal (tipo dendrita/axón con señales)
     */
    createNeural: function(color1, color2) {
        const shaders = window.CosmicShaders.neural;
        const count = 8000;
        
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(count * 3);
        const tValues = new Float32Array(count);
        const angles = new Float32Array(count);
        const randoms = new Float32Array(count);
        const branches = new Float32Array(count);
        
        for (let i = 0; i < count; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
            
            tValues[i] = Math.random();
            angles[i] = Math.random() * Math.PI * 2;
            randoms[i] = Math.random();
            branches[i] = Math.floor(Math.random() * 5) / 5;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aT', new THREE.BufferAttribute(tValues, 1));
        geometry.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
        geometry.setAttribute('aBranch', new THREE.BufferAttribute(branches, 1));
        
        const uniforms = {
            uTime: { value: 0 },
            uColor1: { value: new THREE.Color(color1) },
            uColor2: { value: new THREE.Color(color2) },
            uLinkStrength: { value: 0 },
            uLinkDirection: { value: new THREE.Vector3(1, 0, 0) },
            uScreenEdge: { value: 300 },
            uFusionProgress: { value: 0 }  // 0 = embudo abierto, 1 = cerrado/fusionado
        };
        
        const material = new THREE.ShaderMaterial({
            uniforms: uniforms,
            vertexShader: shaders.vertex,
            fragmentShader: shaders.fragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        
        const mesh = new THREE.Points(geometry, material);
        mesh.visible = false;
        
        return { mesh, uniforms };
    },
    
    /**
     * Crea las partículas de sinapsis (punto de fusión)
     */
    createSynapse: function(color1, color2) {
        const shaders = window.CosmicShaders.synapse;
        const count = 3000;
        const radius = 60;
        
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const randoms = new Float32Array(count);
        const orbits = new Float32Array(count);
        
        for (let i = 0; i < count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = radius * Math.pow(Math.random(), 0.5);
            
            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = r * Math.cos(phi);
            
            sizes[i] = Math.random() * 7 + 3;
            randoms[i] = Math.random();
            orbits[i] = Math.random();
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
        geometry.setAttribute('aOrbit', new THREE.BufferAttribute(orbits, 1));
        
        const uniforms = {
            uTime: { value: 0 },
            uFusionStrength: { value: 0 },
            uColor1: { value: new THREE.Color(color1) },
            uColor2: { value: new THREE.Color(color2) },
            uLinkDirection: { value: new THREE.Vector3(1, 0, 0) }
        };
        
        const material = new THREE.ShaderMaterial({
            uniforms: uniforms,
            vertexShader: shaders.vertex,
            fragmentShader: shaders.fragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        
        const mesh = new THREE.Points(geometry, material);
        mesh.visible = false;
        
        return { mesh, uniforms };
    },
    
    /**
     * Crea la esfera unificada (cuando las ventanas se superponen)
     * Mezcla ambos colores en una sola esfera más grande
     */
    createUnifiedSphere: function(color1, color2) {
        const shaders = window.CosmicShaders.unified;
        const count = 20000; // Más partículas para mayor densidad
        const radius = 180;  // Esfera más grande
        
        const geometry = new THREE.BufferGeometry();
        
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const randoms = new Float32Array(count);
        const colorMixes = new Float32Array(count); // Qué tan mezclado está el color
        
        for (let i = 0; i < count; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const u = Math.random();
            const r = radius * Math.pow(u, 0.35);
            
            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = r * Math.cos(phi);
            
            sizes[i] = Math.random() * 7 + 2 + (Math.random() > 0.92 ? 10 : 0);
            randoms[i] = Math.random();
            colorMixes[i] = Math.random(); // Mezcla aleatoria entre colores
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1));
        geometry.setAttribute('aColorMix', new THREE.BufferAttribute(colorMixes, 1));
        
        const uniforms = {
            uTime: { value: 0 },
            uUnifyStrength: { value: 0 },
            uTransitionProgress: { value: 0 },  // Progreso de transición 0-1
            uColor1: { value: new THREE.Color(color1) },
            uColor2: { value: new THREE.Color(color2) }
        };
        
        const material = new THREE.ShaderMaterial({
            uniforms: uniforms,
            vertexShader: shaders.vertex,
            fragmentShader: shaders.fragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        
        const mesh = new THREE.Points(geometry, material);
        mesh.visible = false;
        
        return { mesh, uniforms };
    }
};
