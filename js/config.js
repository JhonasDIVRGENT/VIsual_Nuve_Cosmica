/**
 * CONFIGURACIÓN GLOBAL
 * Parámetros ajustables del sistema
 */

window.CosmicConfig = {
    // Partículas
    particles: {
        nebula: 18000,           // Partículas de la nebulosa principal
        funnel: 4000,            // Partículas del embudo de conexión
        fusion: 8000             // Partículas de la nube de fusión
    },
    
    // Dimensiones
    dimensions: {
        nebulaRadius: 140,       // Radio base de la nebulosa
        funnelLength: 300,       // Longitud máxima del embudo
        fusionRadius: 100        // Radio de la nube de fusión
    },
    
    // Conexión entre ventanas
    connection: {
        maxDistance: 1200,       // Distancia máxima para detectar conexión (aumentada)
        fusionThreshold: 0.75,   // Umbral para activar fusión (reducido para más fácil)
        heartThreshold: 0.92,    // Umbral para el corazón
        updateInterval: 40       // Intervalo de actualización (ms)
    },
    
    // Colores (en hexadecimal)
    colors: {
        emerald: {
            main: 0x00ff99,      // Verde esmeralda principal
            glow: 0x66ffcc,      // Brillo verde claro
            core: 0xaaffee       // Núcleo brillante
        },
        ruby: {
            main: 0xff2255,      // Rojo rubí principal  
            glow: 0xff6699,      // Brillo rosa
            core: 0xffaacc       // Núcleo brillante
        },
        fusion: {
            center: 0xffffaa,    // Centro de fusión (dorado)
            outer: 0xffcc66      // Exterior de fusión
        }
    },
    
    // Interacción con mouse
    mouse: {
        influenceRadius: 150,    // Radio de influencia del mouse
        repulsionStrength: 50,   // Fuerza de repulsión
        smoothing: 0.1           // Suavizado del movimiento
    },
    
    // Animación
    animation: {
        rotationSpeed: 0.0008,   // Velocidad de rotación base
        breatheSpeed: 0.4,       // Velocidad de respiración
        pulseSpeed: 1.5          // Velocidad de pulso
    }
};
