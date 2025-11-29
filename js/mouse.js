/**
 * INTERACCIÓN CON EL MOUSE
 * Reactividad de las partículas al cursor
 */

window.CosmicMouse = {
    // Posición actual del mouse en coordenadas 3D
    position: new THREE.Vector3(0, 0, 0),
    
    // Posición suavizada
    smoothPosition: new THREE.Vector3(0, 0, 0),
    
    // Posición normalizada (-1 a 1)
    normalized: { x: 0, y: 0 },
    
    // Si el mouse está dentro de la ventana
    isInside: false,
    
    // Influencia actual (0 a 1)
    influence: 0,
    
    // Referencias necesarias
    camera: null,
    
    /**
     * Inicializa el sistema de mouse
     */
    init: function(camera) {
        this.camera = camera;
        this.setupListeners();
    },
    
    /**
     * Configura los event listeners del mouse
     */
    setupListeners: function() {
        const self = this;
        
        document.addEventListener('mousemove', function(e) {
            self.onMouseMove(e);
        });
        
        document.addEventListener('mouseenter', function() {
            self.isInside = true;
        });
        
        document.addEventListener('mouseleave', function() {
            self.isInside = false;
            self.influence = 0;
        });
    },
    
    /**
     * Maneja el movimiento del mouse
     */
    onMouseMove: function(event) {
        // Posición normalizada
        this.normalized.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.normalized.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Convertir a coordenadas 3D
        // Usamos un plano Z a cierta distancia de la cámara
        const vector = new THREE.Vector3(this.normalized.x, this.normalized.y, 0.5);
        vector.unproject(this.camera);
        
        const dir = vector.sub(this.camera.position).normalize();
        const distance = -this.camera.position.z / dir.z;
        
        this.position.copy(this.camera.position).add(dir.multiplyScalar(distance));
        
        this.isInside = true;
        this.influence = 1;
    },
    
    /**
     * Actualiza la posición suavizada (llamar cada frame)
     */
    update: function() {
        const config = window.CosmicConfig;
        const smoothing = config.mouse.smoothing;
        
        // Suavizar la posición
        this.smoothPosition.lerp(this.position, smoothing);
        
        // Decaer la influencia si el mouse está fuera
        if (!this.isInside) {
            this.influence *= 0.95;
        }
    },
    
    /**
     * Obtiene la posición actual para usar en shaders
     */
    getPosition: function() {
        return this.smoothPosition;
    },
    
    /**
     * Obtiene la influencia actual
     */
    getInfluence: function() {
        return this.influence;
    }
};
