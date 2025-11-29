/**
 * COMUNICACIÓN ENTRE VENTANAS
 * Manejo de localStorage y sincronización
 */

window.CosmicCommunication = {
    windowId: null,
    isGreen: true,
    otherWindow: null,
    linkStrength: 0,
    linkDirection: { x: 0, y: 0 },
    rawDistance: 1000,
    isOverlapping: false,          // Las ventanas están superpuestas (parcial o total)
    overlapAmount: 0,              // Cuánto se superponen (0-1)
    isFullyOverlapping: false,     // Una ventana está COMPLETAMENTE dentro de la otra
    partialOverlapProgress: 0,     // Progreso de la unión parcial (animación transitoria)
    funnelGrowth: 0,               // Animación de crecimiento del embudo (0-1)
    
    /**
     * Inicializa la comunicación
     */
    init: function() {
        this.windowId = Date.now().toString(36) + Math.random().toString(36).substr(2);
        this.determineRole();
        this.setupListeners();
        this.startUpdates();
    },
    
    /**
     * Determina si esta ventana es el planeta verde o rojo
     */
    determineRole: function() {
        const stored = localStorage.getItem('cosmic_planets_v2');
        let windows = stored ? JSON.parse(stored) : {};
        
        // Limpiar ventanas antiguas
        const now = Date.now();
        Object.keys(windows).forEach(id => {
            if (now - windows[id].timestamp > 2000) {
                delete windows[id];
            }
        });
        
        // Primera ventana = verde, segunda = rojo
        const existingGreen = Object.values(windows).find(w => w.isGreen);
        this.isGreen = !existingGreen;
        
        localStorage.setItem('cosmic_planets_v2', JSON.stringify(windows));
        
        console.log(`🌌 Planeta ${this.isGreen ? 'ESMERALDA 💚' : 'RUBÍ ❤️'} iniciado`);
    },
    
    /**
     * Configura los event listeners
     */
    setupListeners: function() {
        const self = this;
        
        // Escuchar cambios de otras ventanas
        window.addEventListener('storage', function(e) {
            if (e.key === 'cosmic_planets_v2' && e.newValue) {
                const windows = JSON.parse(e.newValue);
                self.checkOtherWindow(windows);
            }
        });
        
        // Limpiar al cerrar
        window.addEventListener('beforeunload', function() {
            const stored = localStorage.getItem('cosmic_planets_v2');
            if (stored) {
                const windows = JSON.parse(stored);
                delete windows[self.windowId];
                localStorage.setItem('cosmic_planets_v2', JSON.stringify(windows));
            }
        });
    },
    
    /**
     * Inicia las actualizaciones periódicas
     */
    startUpdates: function() {
        const self = this;
        const config = window.CosmicConfig;
        
        // Primera actualización inmediata
        this.updatePosition();
        
        // Actualizaciones periódicas
        setInterval(function() {
            self.updatePosition();
        }, config.connection.updateInterval);
    },
    
    /**
     * Actualiza la posición de esta ventana
     */
    updatePosition: function() {
        const stored = localStorage.getItem('cosmic_planets_v2');
        let windows = stored ? JSON.parse(stored) : {};
        
        // Limpiar ventanas antiguas
        const now = Date.now();
        Object.keys(windows).forEach(id => {
            if (now - windows[id].timestamp > 2000) {
                delete windows[id];
            }
        });
        
        // Guardar nuestra posición
        windows[this.windowId] = {
            x: window.screenX + window.innerWidth / 2,
            y: window.screenY + window.innerHeight / 2,
            width: window.innerWidth,
            height: window.innerHeight,
            isGreen: this.isGreen,
            timestamp: now
        };
        
        localStorage.setItem('cosmic_planets_v2', JSON.stringify(windows));
        
        // Verificar otra ventana
        this.checkOtherWindow(windows);
    },
    
    /**
     * Verifica y calcula la conexión con otra ventana
     */
    checkOtherWindow: function(windows) {
        const config = window.CosmicConfig;
        const others = Object.entries(windows).filter(([id]) => id !== this.windowId);
        
        if (others.length > 0) {
            const [, other] = others[0];
            this.otherWindow = other;
            
            // Centro de nuestra ventana
            const myX = window.screenX + window.innerWidth / 2;
            const myY = window.screenY + window.innerHeight / 2;
            
            // Dirección y distancia
            const dx = other.x - myX;
            const dy = other.y - myY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            this.rawDistance = distance;
            
            // ═══ DETECCIÓN DE SUPERPOSICIÓN ═══
            // Bordes de nuestra ventana
            const myLeft = window.screenX;
            const myRight = window.screenX + window.innerWidth;
            const myTop = window.screenY;
            const myBottom = window.screenY + window.innerHeight;
            
            // Bordes de la otra ventana (usando centro y dimensiones)
            const otherLeft = other.x - other.width / 2;
            const otherRight = other.x + other.width / 2;
            const otherTop = other.y - other.height / 2;
            const otherBottom = other.y + other.height / 2;
            
            // Calcular área de superposición
            const overlapX = Math.max(0, Math.min(myRight, otherRight) - Math.max(myLeft, otherLeft));
            const overlapY = Math.max(0, Math.min(myBottom, otherBottom) - Math.max(myTop, otherTop));
            
            const overlapArea = overlapX * overlapY;
            const myArea = window.innerWidth * window.innerHeight;
            const otherArea = other.width * other.height;
            const smallerArea = Math.min(myArea, otherArea);
            
            // ═══ PORCENTAJE DE SUPERPOSICIÓN ═══
            // Calculamos qué porcentaje de la ventana más pequeña está cubierto
            const overlapRatio = overlapArea / smallerArea;
            this.overlapAmount = Math.min(overlapRatio, 1);
            this.isOverlapping = this.overlapAmount > 0.05;
            
            // ═══ DETECCIÓN DE SUPERPOSICIÓN COMPLETA ═══
            // Una ventana está completamente dentro de la otra cuando overlap >= 95%
            this.isFullyOverlapping = this.overlapAmount >= 0.95;
            
            // ═══ ANIMACIÓN DE UNIÓN PARCIAL (TRANSITORIA) ═══
            // Cuando hay superposición parcial, animación que crece hacia unión completa
            if (this.isOverlapping && !this.isFullyOverlapping) {
                // Progreso transitorio basado en cuánto se superponen
                const targetPartial = this.overlapAmount;
                const partialSpeed = 0.04;
                if (this.partialOverlapProgress < targetPartial) {
                    this.partialOverlapProgress = Math.min(this.partialOverlapProgress + partialSpeed, targetPartial);
                } else {
                    this.partialOverlapProgress = Math.max(this.partialOverlapProgress - partialSpeed, targetPartial);
                }
            } else if (this.isFullyOverlapping) {
                // Mantener en máximo cuando es completa
                this.partialOverlapProgress = 1;
            } else {
                // Reducir cuando no hay superposición
                this.partialOverlapProgress = Math.max(this.partialOverlapProgress - 0.05, 0);
            }
            
            // ═══ FUERZA DEL VÍNCULO ═══
            let strength = Math.max(0, 1 - distance / config.connection.maxDistance);
            strength = Math.pow(strength, 0.4);
            
            // Si hay superposición, aumentar fuerza
            if (this.isOverlapping) {
                strength = Math.max(strength, 0.7 + this.overlapAmount * 0.3);
            }
            
            this.linkStrength = strength;
            
            // ═══ ANIMACIÓN DE CRECIMIENTO DEL EMBUDO ═══
            // El embudo crece gradualmente cuando hay conexión
            const targetGrowth = strength > 0.05 ? 1 : 0;
            const growthSpeed = 0.03;
            
            if (this.funnelGrowth < targetGrowth) {
                this.funnelGrowth = Math.min(this.funnelGrowth + growthSpeed, targetGrowth);
            } else if (this.funnelGrowth > targetGrowth) {
                this.funnelGrowth = Math.max(this.funnelGrowth - growthSpeed * 2, targetGrowth);
            }
            
            // Dirección normalizada
            if (distance > 0) {
                this.linkDirection.x = dx / distance;
                this.linkDirection.y = -dy / distance;
            }
        } else {
            this.otherWindow = null;
            this.linkStrength = 0;
            this.rawDistance = 1000;
            this.isOverlapping = false;
            this.isFullyOverlapping = false;
            this.overlapAmount = 0;
            this.partialOverlapProgress = Math.max(this.partialOverlapProgress - 0.05, 0);
            this.funnelGrowth = Math.max(this.funnelGrowth - 0.05, 0);
        }
    },
    
    /**
     * Obtiene los colores según el rol
     */
    getColors: function() {
        const config = window.CosmicConfig;
        
        if (this.isGreen) {
            return {
                main: config.colors.emerald.main,
                glow: config.colors.emerald.glow,
                other: config.colors.ruby.main
            };
        } else {
            return {
                main: config.colors.ruby.main,
                glow: config.colors.ruby.glow,
                other: config.colors.emerald.main
            };
        }
    },
    
    /**
     * Verifica si se debe activar la fusión
     */
    shouldFuse: function() {
        const config = window.CosmicConfig;
        return this.linkStrength >= config.connection.fusionThreshold;
    }
};
