/**
 * SHADERS - Nebulosa Cósmica y Conexión tipo Tentáculos/Embudo
 * Sin brillo blanco - colores puros que se mantienen
 * Embudos que se cierran al fusionarse
 */

// =====================================================
// CÓDIGO DE RUIDO SIMPLEX COMPARTIDO
// =====================================================

const simplexNoiseGLSL = `
    vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    
    float snoise(vec3 v) {
        const vec2 C = vec2(1.0/6.0, 1.0/3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        
        vec3 i = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        
        i = mod(i, 289.0);
        vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
            
        float n_ = 0.142857142857;
        vec3 ns = n_ * D.wyz - D.xzx;
        
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        
        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
        
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;
        
        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
`;

// =====================================================
// SHADER DE NEBULOSA CÓSMICA (reactiva al mouse)
// Con mezcla progresiva de colores durante fusión
// =====================================================

const nebulaVertexShader = `
    uniform float uTime;
    uniform float uLinkStrength;
    uniform vec3 uLinkDirection;
    uniform vec3 uMousePos;
    uniform float uMouseInfluence;
    uniform float uColorMixAmount;  // Cuánto mezclar con el otro color (0-1)
    
    attribute float aSize;
    attribute float aRandom;
    
    varying float vAlpha;
    varying float vRandom;
    varying float vDistToCenter;
    varying float vColorMix;  // Para mezcla de colores en fragment
    
    ${simplexNoiseGLSL}
    
    void main() {
        vRandom = aRandom;
        
        vec3 pos = position;
        vec3 originalPos = position;
        
        // ═══ MOVIMIENTO ORGÁNICO DE NUBE ═══
        float noiseScale = 0.008;
        float timeScale = 0.3;
        
        float noise1 = snoise(pos * noiseScale + uTime * timeScale);
        float noise2 = snoise(pos * noiseScale * 1.5 - uTime * timeScale * 0.7);
        float noise3 = snoise(pos * noiseScale * 0.5 + uTime * timeScale * 0.5);
        
        float waveStrength = 20.0;
        pos.x += noise1 * waveStrength;
        pos.y += noise2 * waveStrength;
        pos.z += noise3 * waveStrength * 0.7;
        
        // Respiración
        float breathe = sin(uTime * 0.4 + aRandom * 6.28) * 0.08;
        pos *= 1.0 + breathe;
        
        // ═══ REACTIVIDAD CON EL MOUSE ═══
        vec3 toMouse = uMousePos - pos;
        float mouseDist = length(toMouse);
        float mouseRadius = 150.0;
        
        if (mouseDist < mouseRadius && uMouseInfluence > 0.0) {
            float pushStrength = (1.0 - mouseDist / mouseRadius);
            pushStrength = pow(pushStrength, 2.0) * 50.0 * uMouseInfluence;
            vec3 pushDir = normalize(pos - uMousePos);
            pos += pushDir * pushStrength;
        }
        
        // ═══ ATRACCIÓN HACIA OTRA VENTANA ═══
        float distFromCenter = length(originalPos);
        float normalizedDist = distFromCenter / 150.0;
        
        if (uLinkStrength > 0.0) {
            vec3 toOther = uLinkDirection;
            float pullFactor = uLinkStrength * normalizedDist * 0.5;
            pos += toOther * pullFactor * 60.0 * (0.5 + aRandom * 0.5);
        }
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // ═══ TAMAÑO ═══
        float sizeScale = 350.0 / -mvPosition.z;
        gl_PointSize = aSize * sizeScale;
        gl_PointSize = max(gl_PointSize, 1.5);
        
        // ═══ ALPHA ═══
        vDistToCenter = normalizedDist;
        vAlpha = (1.0 - normalizedDist * 0.3) * (0.4 + noise1 * 0.2);
        
        // ═══ MEZCLA DE COLOR PROGRESIVA ═══
        // Cada partícula tiene diferente cantidad de mezcla basada en su posición y ruido
        float mixVariation = sin(aRandom * 10.0 + uTime * 0.5) * 0.3 + 0.5;
        vColorMix = uColorMixAmount * mixVariation;
        
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const nebulaFragmentShader = `
    uniform vec3 uColor;
    uniform vec3 uGlowColor;
    uniform vec3 uOtherColor;  // Color del otro planeta para mezclar
    uniform float uTime;
    uniform float uColorMixAmount;
    
    varying float vAlpha;
    varying float vRandom;
    varying float vDistToCenter;
    varying float vColorMix;
    
    void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha = pow(alpha, 1.6);
        
        if (alpha < 0.01) discard;
        
        // Color base
        vec3 baseColor = mix(uColor, uGlowColor, 1.0 - vDistToCenter);
        
        // ═══ MEZCLA PROGRESIVA CON OTRO COLOR ═══
        // Durante fusión parcial, los colores empiezan a mezclarse
        vec3 color = mix(baseColor, uOtherColor, vColorMix);
        
        // Pulso sutil orgánico
        float pulse = sin(uTime * 2.0 + vRandom * 8.0) * 0.08 + 0.96;
        
        gl_FragColor = vec4(color * pulse, alpha * vAlpha);
    }
`;

// =====================================================
// SHADER DE EMBUDO/TENTÁCULO (conexión tipo dendrita)
// Se cierra al fusionarse - sin brillos blancos
// =====================================================

const neuralVertexShader = `
    uniform float uTime;
    uniform float uLinkStrength;
    uniform vec3 uLinkDirection;
    uniform float uScreenEdge;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform float uFusionProgress;  // 0 = abierto, 1 = cerrado/fusionado
    
    attribute float aT;           // Posición en el flujo (0-1)
    attribute float aAngle;       // Ángulo de espiral
    attribute float aRandom;
    attribute float aBranch;      // Rama del tentáculo
    
    varying float vAlpha;
    varying float vT;
    varying vec3 vColor;
    
    ${simplexNoiseGLSL}
    
    void main() {
        vT = aT;
        
        float strength = uLinkStrength;
        
        // ═══ FORMA DE EMBUDO/TENTÁCULO ═══
        // Base ancha que se estrecha hacia la punta
        float baseRadius = 70.0 * strength;
        float tipRadius = 5.0 * strength;
        
        // Cuando la fusión aumenta, el embudo se CIERRA
        // La punta se hace más ancha y se junta
        float closeFactor = uFusionProgress;
        tipRadius = mix(tipRadius, baseRadius * 0.8, closeFactor);
        
        // Curva del estrechamiento
        float tCurve = pow(aT, 0.6);
        float radius = mix(baseRadius, tipRadius, tCurve);
        
        // Múltiples tentáculos/ramas
        float branchFactor = 1.0 - aBranch * 0.4 * aT;
        radius *= branchFactor;
        
        // Espiral orgánica
        float spiralTight = 6.0 + aBranch * 4.0;
        float angle = aAngle + uTime * 1.5 + aT * spiralTight;
        angle += aBranch * 6.28318 * 2.0 * aT; // Separación de ramas
        
        float x = cos(angle) * radius;
        float y = sin(angle) * radius;
        
        // ═══ LONGITUD ═══
        float baseLength = 280.0;
        float extraLength = uScreenEdge * 2.0;
        float totalLength = (baseLength + extraLength) * strength;
        
        // Cuando se fusiona, los tentáculos se acortan (se retraen)
        totalLength *= (1.0 - closeFactor * 0.3);
        
        // Dirección y orientación
        vec3 forward = normalize(uLinkDirection);
        vec3 worldUp = abs(forward.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 right = normalize(cross(worldUp, forward));
        vec3 up = cross(forward, right);
        
        // Curvatura orgánica de tentáculo
        float curve = sin(aT * 3.14159 + aBranch * 2.0) * 25.0 * strength;
        float curveY = cos(aT * 3.14159 * 0.5 + aBranch) * 18.0 * strength;
        
        // Ondulación suave
        float wave = sin(aT * 8.0 + uTime * 2.0 + aRandom * 3.0) * 8.0 * strength;
        
        // Turbulencia
        float turb = snoise(vec3(aT * 4.0 + uTime * 0.5, aBranch * 8.0, aRandom * 4.0));
        float turbStrength = 10.0 * strength * (0.2 + aT * 0.5);
        
        // Posición final
        vec3 pos = right * (x + turb * turbStrength + curve * (1.0 - aT) + wave)
                 + up * (y + turb * turbStrength * 0.5 + curveY)
                 + forward * (aT * totalLength);
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // ═══ TAMAÑO ═══
        // Las partículas son más grandes en la base, pequeñas en la punta
        float sizeFactor = mix(2.5, 0.8, aT) * branchFactor;
        float size = (2.0 + aRandom * 3.0) * strength * sizeFactor;
        gl_PointSize = size * (250.0 / -mvPosition.z);
        gl_PointSize = max(gl_PointSize, 1.0);
        
        // Cuando se fusiona completamente, las partículas desaparecen
        if (closeFactor > 0.9) {
            gl_PointSize *= (1.0 - (closeFactor - 0.9) * 10.0);
        }
        
        // ═══ COLOR - gradiente puro sin blanco ═══
        vColor = mix(uColor1, uColor2, aT);
        
        // ═══ ALPHA ═══
        float flowAlpha = sin(aT * 3.14159) * 0.7 + 0.3;
        vAlpha = flowAlpha * strength;
        
        // Fade out cuando se fusiona
        vAlpha *= (1.0 - closeFactor * 0.8);
        
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const neuralFragmentShader = `
    uniform float uTime;
    uniform float uLinkStrength;
    
    varying float vAlpha;
    varying float vT;
    varying vec3 vColor;
    
    void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha = pow(alpha, 1.3);
        
        if (alpha < 0.01) discard;
        
        // Color puro sin brillos blancos
        vec3 color = vColor;
        
        // Solo un sutil realce del núcleo con el mismo color
        float core = max(0.0, 1.0 - dist * 2.5);
        color += vColor * core * 0.3;
        
        gl_FragColor = vec4(color, alpha * vAlpha);
    }
`;

// =====================================================
// SHADER DE PUNTO DE FUSIÓN (donde se juntan los tentáculos)
// Partículas que orbitan - colores mezclados sin blanco
// =====================================================

const synapseVertexShader = `
    uniform float uTime;
    uniform float uFusionStrength;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uLinkDirection;
    
    attribute float aSize;
    attribute float aRandom;
    attribute float aOrbit;
    
    varying float vAlpha;
    varying vec3 vColor;
    
    ${simplexNoiseGLSL}
    
    void main() {
        vec3 pos = position;
        
        // ═══ MOVIMIENTO ORGÁNICO ═══
        float noise1 = snoise(pos * 0.02 + uTime * 0.5);
        float noise2 = snoise(pos * 0.025 - uTime * 0.4);
        float noise3 = snoise(pos * 0.015 + uTime * 0.45);
        
        float chaos = uFusionStrength * 2.0;
        pos.x += noise1 * 25.0 * chaos;
        pos.y += noise2 * 25.0 * chaos;
        pos.z += noise3 * 18.0 * chaos;
        
        // Órbita suave
        float orbitSpeed = 1.5 + aOrbit * 2.0;
        float orbitRadius = (20.0 + aOrbit * 30.0) * uFusionStrength;
        
        pos.x += cos(uTime * orbitSpeed + aRandom * 6.28) * orbitRadius * 0.4;
        pos.y += sin(uTime * orbitSpeed + aRandom * 6.28) * orbitRadius * 0.4;
        pos.z += sin(uTime * orbitSpeed * 0.6 + aRandom * 3.14) * orbitRadius * 0.25;
        
        // Respiración
        float breathe = sin(uTime * 2.0 + aRandom * 6.28) * 0.15 * uFusionStrength;
        pos *= 1.0 + breathe;
        
        // Posicionar en la conexión
        pos += uLinkDirection * 40.0 * uFusionStrength;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // Tamaño
        float pulseFactor = 1.0 + sin(uTime * 3.0 + aRandom * 8.0) * 0.2;
        gl_PointSize = aSize * uFusionStrength * pulseFactor * (280.0 / -mvPosition.z);
        gl_PointSize = max(gl_PointSize, 1.0);
        
        // ═══ COLOR MEZCLADO - sin blanco ═══
        float colorMix = sin(aRandom * 10.0 + uTime * 1.5) * 0.5 + 0.5;
        vColor = mix(uColor1, uColor2, colorMix);
        
        vAlpha = (0.5 + noise1 * 0.2) * uFusionStrength;
        
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const synapseFragmentShader = `
    uniform float uTime;
    
    varying float vAlpha;
    varying vec3 vColor;
    
    void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha = pow(alpha, 1.4);
        
        if (alpha < 0.01) discard;
        
        // Color puro con realce del mismo tono
        vec3 color = vColor;
        
        float core = max(0.0, 1.0 - dist * 2.0);
        color += vColor * core * 0.25;
        
        gl_FragColor = vec4(color, alpha * vAlpha);
    }
`;

// =====================================================
// SHADER DE ESFERA UNIFICADA (cuando ventanas se superponen)
// Mezcla ambos colores en una sola esfera majestuosa
// =====================================================

const unifiedVertexShader = `
    uniform float uTime;
    uniform float uUnifyStrength;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform float uTransitionProgress;
    
    attribute float aSize;
    attribute float aRandom;
    attribute float aColorMix;
    
    varying float vAlpha;
    varying vec3 vColor;
    varying float vDistToCenter;
    
    ${simplexNoiseGLSL}
    
    void main() {
        vec3 pos = position;
        vec3 originalPos = position;
        float dist = length(position);
        float normalizedDist = dist / 180.0;
        
        // ═══ ESPIRAL SUAVE DE CONVERGENCIA ═══
        float spiralPhase = smoothstep(0.0, 0.5, uTransitionProgress);
        float spiralAngle = uTime * 0.4 + aRandom * 6.28 + normalizedDist * 6.0;
        
        float spiralStrength = spiralPhase * 0.3;
        pos.x += cos(spiralAngle) * spiralStrength * normalizedDist * 30.0;
        pos.y += sin(spiralAngle) * spiralStrength * normalizedDist * 30.0;
        
        // ═══ MOVIMIENTO ORGÁNICO ═══
        float noiseScale = 0.006;
        float timeScale = 0.25;
        
        float noise1 = snoise(pos * noiseScale + uTime * timeScale);
        float noise2 = snoise(pos * noiseScale * 1.3 - uTime * timeScale * 0.8);
        float noise3 = snoise(pos * noiseScale * 0.7 + uTime * timeScale * 0.6);
        
        float waveStrength = 18.0 * uUnifyStrength;
        pos.x += noise1 * waveStrength;
        pos.y += noise2 * waveStrength;
        pos.z += noise3 * waveStrength * 0.7;
        
        // Respiración suave
        float breathe = sin(uTime * 0.35 + aRandom * 6.28) * 0.06 * uUnifyStrength;
        pos *= 1.0 + breathe;
        
        // Rotación orbital sutil
        float orbitAngle = uTime * 0.25 + aRandom * 6.28;
        float orbitRadius = 8.0 * uUnifyStrength * (0.5 + noise1 * 0.5);
        pos.x += cos(orbitAngle) * orbitRadius;
        pos.y += sin(orbitAngle) * orbitRadius;
        
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        
        // ═══ TAMAÑO - sin brillos extra ═══
        float sizeVariation = 1.0 + sin(uTime * 2.0 + aRandom * 10.0) * 0.15;
        float sizeScale = 380.0 / -mvPosition.z;
        gl_PointSize = aSize * sizeScale * sizeVariation * max(uUnifyStrength, 0.3);
        gl_PointSize = max(gl_PointSize, 1.5);
        
        // ═══ COLOR - FUSIÓN SUAVE DE AMBOS COLORES ═══
        // Mezcla ondulante y orgánica entre los dos colores
        float colorWave = sin(uTime * 0.5 + aColorMix * 6.28 + aRandom * 3.14) * 0.5 + 0.5;
        float colorNoise = snoise(originalPos * 0.01 + uTime * 0.15) * 0.25 + 0.5;
        
        // Mezcla dinámica que evoluciona con el tiempo
        float dynamicMix = mix(aColorMix, colorWave * colorNoise, 0.5);
        vColor = mix(uColor1, uColor2, dynamicMix);
        
        // Sin brillos extra - colores puros fusionados
        
        // ═══ ALPHA ═══
        vDistToCenter = normalizedDist;
        vAlpha = (1.0 - normalizedDist * 0.2) * (0.55 + noise1 * 0.15);
        vAlpha *= smoothstep(0.0, 0.4, uUnifyStrength);  // Aparición muy suave
        
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const unifiedFragmentShader = `
    uniform float uTime;
    uniform float uUnifyStrength;
    
    varying float vAlpha;
    varying vec3 vColor;
    varying float vDistToCenter;
    
    void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);
        
        // Borde suave
        float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
        alpha = pow(alpha, 1.5);
        
        if (alpha < 0.01) discard;
        
        // ═══ COLOR PURO - SOLO FUSIÓN DE COLORES ═══
        vec3 color = vColor;
        
        // Núcleo sutil (mismo color, sin brillo blanco)
        float core = max(0.0, 1.0 - dist * 2.2);
        color += vColor * core * 0.25;
        
        // Pulso orgánico muy sutil
        float pulse = sin(uTime * 1.0 + vDistToCenter * 5.0) * 0.05 + 0.97;
        
        gl_FragColor = vec4(color * pulse, alpha * vAlpha);
    }
`;

// =====================================================
// EXPORTAR SHADERS
// =====================================================

window.CosmicShaders = {
    nebula: {
        vertex: nebulaVertexShader,
        fragment: nebulaFragmentShader
    },
    neural: {
        vertex: neuralVertexShader,
        fragment: neuralFragmentShader
    },
    synapse: {
        vertex: synapseVertexShader,
        fragment: synapseFragmentShader
    },
    unified: {
        vertex: unifiedVertexShader,
        fragment: unifiedFragmentShader
    }
};
