# 🌌 Planetas Cósmicos Entrelazados

**Autor:** JHONAS Dev  
**Instagram:** [@jhonas_10_01](https://instagram.com/jhonas_10_01)

Una experiencia visual interactiva que simula dos nebulosas cósmicas que se comunican y fusionan entre múltiples ventanas del navegador.

---

## 📸 Vista Previa

```
┌─────────────────┐     ┌─────────────────┐
│   🟢 Esmeralda  │◄───►│    🔴 Rubí      │
│                 │     │                 │
│   ∿∿∿∿∿∿∿∿∿∿   │     │   ∿∿∿∿∿∿∿∿∿∿   │
│   Nebulosa 1    │     │   Nebulosa 2    │
└─────────────────┘     └─────────────────┘
        │                       │
        └───────┬───────────────┘
                │
        🔗 Conexión via
          localStorage
```

---

## 🚀 Tecnologías Utilizadas

| Tecnología | Uso | Versión |
|------------|-----|---------|
| **Three.js** | Renderizado 3D WebGL | r134 |
| **GLSL** | Shaders personalizados | ES 3.0 |
| **WebGL** | API de gráficos 3D | 2.0 |
| **localStorage** | Comunicación entre ventanas | Nativo |
| **CSS3** | Estilos y animaciones | - |
| **JavaScript ES6+** | Lógica principal | Vanilla |

---

## 📁 Arquitectura del Proyecto

```
Prueba4/
│
├── 📄 index.html          # Punto de entrada HTML
├── 🎨 style.css           # Estilos globales y animaciones
├── ⚙️ main.js             # Orquestador principal
├── 📦 three.min.js        # Librería Three.js (local)
│
└── 📂 js/                 # Módulos del proyecto
    ├── 🔧 config.js       # Configuración global
    ├── 🎭 shaders.js      # Shaders GLSL
    ├── 📐 geometry.js     # Geometrías y materiales
    ├── 📡 communication.js # Comunicación localStorage
    └── 🖱️ mouse.js        # Interacción con cursor
```

---

## 🔧 Descripción de Módulos

### 1. `config.js` - Configuración Global

```javascript
window.CosmicConfig = {
    colors: {
        emerald: { main: '#00ff88', glow: '#00ffaa' },
        ruby: { main: '#ff3366', glow: '#ff6699' }
    },
    particles: {
        nebula: 15000,
        neural: 8000,
        synapse: 3000,
        unified: 20000
    },
    connection: {
        maxDistance: 1500,
        fusionThreshold: 0.85
    }
};
```

**Responsabilidad:** Centraliza todos los parámetros ajustables del proyecto.

---

### 2. `shaders.js` - Shaders GLSL

Este módulo contiene todos los shaders escritos en **GLSL (OpenGL Shading Language)**.

#### ¿Qué es un Shader?

Un shader es un programa que se ejecuta directamente en la **GPU** (tarjeta gráfica), permitiendo efectos visuales complejos con alto rendimiento.

```
┌─────────────────────────────────────────────────────┐
│                    PIPELINE GPU                      │
├─────────────────────────────────────────────────────┤
│                                                      │
│   Vértices ──► VERTEX SHADER ──► Posiciones 3D      │
│                     │                                │
│                     ▼                                │
│              Rasterización                           │
│                     │                                │
│                     ▼                                │
│   Píxeles ◄── FRAGMENT SHADER ◄── Colores           │
│                                                      │
└─────────────────────────────────────────────────────┘
```

#### Shaders del Proyecto:

| Shader | Descripción |
|--------|-------------|
| `nebulaVertex` | Posiciona partículas con ruido Simplex, reacción al mouse |
| `nebulaFragment` | Color de partículas con gradiente suave |
| `neuralVertex` | Embudo/tentáculo con crecimiento animado |
| `neuralFragment` | Mezcla de colores en el embudo |
| `synapseVertex` | Partículas orbitando en punto de conexión |
| `synapseFragment` | Colores de la sinapsis |
| `unifiedVertex` | Esfera fusionada con movimiento orgánico |
| `unifiedFragment` | Fusión pura de ambos colores |

#### Ruido Simplex 3D

El proyecto usa **ruido Simplex** para crear movimiento orgánico en las partículas:

```glsl
float snoise(vec3 v) {
    // Genera valores pseudo-aleatorios suaves (-1.0 a 1.0)
    // Usado para movimiento de "respiración" de la nebulosa
}
```

---

### 3. `geometry.js` - Geometrías y Materiales

Crea todas las geometrías de partículas usando `THREE.BufferGeometry`.

#### Sistema de Partículas:

```javascript
function createNebula(color, glowColor, otherColor) {
    const geometry = new THREE.BufferGeometry();
    const count = 15000;
    
    // Arrays para datos de partículas
    const positions = new Float32Array(count * 3);  // x, y, z
    const sizes = new Float32Array(count);          // tamaño
    const randoms = new Float32Array(count);        // aleatoriedad
    
    // Distribución esférica con densidad central
    for (let i = 0; i < count; i++) {
        const radius = Math.pow(Math.random(), 0.5) * 120;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    
    // Material con shader personalizado
    const material = new THREE.ShaderMaterial({
        vertexShader: shaders.vertex,
        fragmentShader: shaders.fragment,
        uniforms: { uTime: { value: 0 }, ... },
        transparent: true,
        blending: THREE.AdditiveBlending
    });
    
    return new THREE.Points(geometry, material);
}
```

#### Geometrías Creadas:

| Geometría | Partículas | Forma |
|-----------|------------|-------|
| 🌫️ Nebula | 15,000 | Esfera con densidad central |
| 🧠 Neural | 8,000 | Cono/Embudo direccional |
| ⚡ Synapse | 3,000 | Órbitas en punto de conexión |
| 🌟 Unified | 20,000 | Esfera fusionada grande |

---

### 4. `communication.js` - Comunicación Entre Ventanas

Permite que múltiples ventanas del navegador se comuniquen en tiempo real usando `localStorage`.

#### ¿Cómo Funciona?

```
┌─────────────┐                    ┌─────────────┐
│  Ventana 1  │                    │  Ventana 2  │
│  (Esmeralda)│                    │   (Rubí)    │
└──────┬──────┘                    └──────┬──────┘
       │                                  │
       │  localStorage.setItem()          │
       │  ┌──────────────────────────┐    │
       └─►│     localStorage         │◄───┘
           │                          │
           │  cosmic_window_abc: {    │
           │    x: 100, y: 200,       │
           │    width: 800,           │
           │    height: 600,          │
           │    isGreen: true         │
           │  }                       │
           └──────────────────────────┘
                      │
                      ▼
              'storage' event
              (notifica cambios)
```

#### Variables de Estado:

```javascript
Comm = {
    linkStrength: 0,        // 0-1 fuerza de conexión
    linkDirection: {x,y},   // Dirección hacia otra ventana
    isOverlapping: false,   // Ventanas superpuestas
    isFullyOverlapping: false,  // Superposición completa (>95%)
    overlapAmount: 0,       // Porcentaje de superposición
    partialOverlapProgress: 0,  // Animación de transición
    funnelGrowth: 0         // Crecimiento del embudo
}
```

---

### 5. `mouse.js` - Interacción con Cursor

Rastrea el mouse y lo convierte a coordenadas 3D para que la nebulosa reaccione.

```javascript
// Conversión de pantalla a mundo 3D
const x = (event.clientX / window.innerWidth) * 2 - 1;
const y = -(event.clientY / window.innerHeight) * 2 + 1;

// La nebulosa se "atrae" hacia el cursor
nebulaUniforms.uMousePos.value.set(x * 100, y * 100, 0);
nebulaUniforms.uMouseInfluence.value = smoothedInfluence;
```

---

### 6. `main.js` - Orquestador Principal

Coordina todos los módulos y ejecuta el loop de animación.

#### Flujo de Inicialización:

```
1. Comm.init()         → Registrar ventana en localStorage
2. initScene()         → Crear Scene, Camera, Renderer
3. createObjects()     → Crear nebulosa, embudo, sinapsis, esfera
4. Mouse.init()        → Iniciar tracking del cursor
5. createUI()          → Crear indicadores visuales
6. animate()           → Iniciar loop de renderizado
```

#### Loop de Animación:

```javascript
function animate() {
    requestAnimationFrame(animate);
    
    const time = clock.getElapsedTime();
    
    Comm.update();           // Actualizar comunicación
    Mouse.update();          // Actualizar posición mouse
    
    updateNebula(time);      // Siempre visible
    updateNeural(time);      // Si linkStrength > 0.3
    updateSynapse(time);     // Si embudo visible
    updateUnifiedSphere(time); // Si superpuestas
    updateUI();              // Actualizar indicadores
    
    renderer.render(scene, camera);
}
```

---

## 🎨 Estados Visuales

```
┌────────────────────────────────────────────────────────────────┐
│                      ESTADOS DEL SISTEMA                        │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ESTADO 1: Sin Conexión (linkStrength < 0.1)                   │
│  ──────────────────────────────────────────                    │
│     🟢              🔴                                         │
│   Nebulosa        Nebulosa                                     │
│   solitaria       solitaria                                    │
│   • Solo partículas flotando, reactivas al mouse               │
│                                                                 │
│  ESTADO 2: Conexión Débil (0.3 < linkStrength < 0.5)           │
│  ───────────────────────────────────────────────               │
│     🟢 ─────∿∿∿∿∿───── 🔴                                     │
│   • Embudo aparece gradualmente                                │
│   • Animación orgánica de crecimiento                          │
│                                                                 │
│  ESTADO 3: Conexión Fuerte (0.5 < linkStrength < 0.85)         │
│  ─────────────────────────────────────────────────             │
│     🟢 ═══════⚡═══════ 🔴                                     │
│   • Sinapsis aparece en punto medio                            │
│   • Partículas orbitando, embudo extendido                     │
│                                                                 │
│  ESTADO 4: Superposición Parcial                               │
│  ───────────────────────────────                               │
│        ┌───────┐                                               │
│     🟢 │  🔴   │  Fusionando...                                │
│        └───────┘                                               │
│   • Colores empiezan a mezclarse progresivamente               │
│   • Nebulosa se comprime                                       │
│                                                                 │
│  ESTADO 5: Unificación Completa (>95% superposición)           │
│  ───────────────────────────────────────────────               │
│           ┌─────────┐                                          │
│           │   🟣    │  UNIÓN CÓSMICA                           │
│           └─────────┘                                          │
│   • Una sola esfera fusionada                                  │
│   • Colores completamente mezclados                            │
│   • Transición suave y elegante                                │
│                                                                 │
└────────────────────────────────────────────────────────────────┘
```

---

## 🧮 Conceptos Técnicos Clave

### 1. Buffer Geometry

Three.js usa `BufferGeometry` para alto rendimiento:

```javascript
// 15,000 partículas × 3 componentes = 45,000 valores
const positions = new Float32Array(15000 * 3);
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
```

### 2. Additive Blending

```javascript
blending: THREE.AdditiveBlending
```

Los colores se **suman** en lugar de reemplazarse:
- Verde (0,1,0) + Rojo (1,0,0) = Amarillo brillante (1,1,0)

### 3. Uniforms vs Attributes

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| **Uniform** | Mismo valor para TODAS las partículas | `uTime`, `uMouse` |
| **Attribute** | Valor ÚNICO por partícula | `position`, `aRandom` |

### 4. Depth Write Desactivado

```javascript
depthWrite: false
```

Permite que las partículas transparentes se vean unas a través de otras.

---

## 🎮 Cómo Usar

### Opción 1: Live Server (VS Code)
1. Instalar extensión "Live Server"
2. Click derecho en `index.html` → "Open with Live Server"

### Opción 2: Servidor Local
```bash
# Con Node.js
npx serve .

# Con Python
python -m http.server 8000
```

### Interacción:
1. **Abrir DOS ventanas** del navegador (no pestañas)
2. **Posicionar lado a lado**
3. **Mover el mouse** sobre las partículas
4. **Acercar ventanas** para ver el embudo crecer
5. **Superponer parcialmente** para ver fusión de colores
6. **Superponer completamente** para unificación total

---

## 🔧 Personalización

### Cambiar Colores
En `js/config.js`:
```javascript
colors: {
    emerald: { main: '#00ff88', glow: '#00ffaa' },
    ruby: { main: '#ff3366', glow: '#ff6699' }
}
```

### Cambiar Partículas
```javascript
particles: {
    nebula: 20000,  // Más = más detalle, más GPU
}
```

### Cambiar Umbrales
```javascript
// En main.js - updateNeural()
const appearThreshold = 0.3;  // Cuándo aparece el embudo

// En main.js - updateSynapse()
const threshold = 0.6;  // Cuándo aparece la sinapsis
```

---

## 📊 Rendimiento

| Componente | Partículas | Impacto GPU |
|------------|------------|-------------|
| Nebulosa | 15,000 | Medio |
| Embudo | 8,000 | Bajo |
| Sinapsis | 3,000 | Bajo |
| Esfera Unificada | 20,000 | Alto |

**Recomendaciones:**
- ✅ GPU dedicada para mejor experiencia
- ✅ Chrome/Edge ofrecen mejor WebGL
- ⚠️ Reducir partículas en dispositivos móviles

---

## 🙏 Créditos

Proyecto creado con pasión por la programación creativa.

```
     ✦
    ╱ ╲
   ╱   ╲
  ╱ ⭐  ╲
 ╱       ╲
╱─────────╲
   JHONAS
    Dev
    
📸 @jhonas_10_01
```

---

## 📜 Licencia

MIT License - Libre para uso personal y comercial.

---

**¡Gracias por explorar este proyecto!** 🌌✨
