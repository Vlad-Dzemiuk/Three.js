import * as THREE from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

/**
 * HDR environment map
 */
export function loadEnvironment(scene) {
    const rgbeLoader = new RGBELoader()
    rgbeLoader.load('/hdr/my_env.hdr', (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping
        scene.environment = texture
        scene.background = texture
    })
}

/**
 * Створення туману
 */
export function createFog(scene, envSize) {
    const fogSize = envSize * 1.05
    const fogGeometry = new THREE.PlaneGeometry(fogSize, fogSize, 1, 1)

    const fogMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
            uTime: { value: 0 },
            uFogColor: { value: new THREE.Color(0x8090a8) },
            uIntensity: { value: 1 }
        },
        vertexShader: `
            varying vec3 vWorldPosition;
            varying vec2 vUv;

            void main() {
                vUv = uv;
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * viewMatrix * worldPosition;
            }
        `,
        fragmentShader: `
            varying vec3 vWorldPosition;
            varying vec2 vUv;

            uniform float uTime;
            uniform vec3 uFogColor;
            uniform float uIntensity;

            float hash(vec2 p) {
                return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }

            float noise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);

                float a = hash(i);
                float b = hash(i + vec2(1.0, 0.0));
                float c = hash(i + vec2(0.0, 1.0));
                float d = hash(i + vec2(1.0, 1.0));

                vec2 u = f * f * (3.0 - 2.0 * f);

                return mix(a, b, u.x) +
                       (c - a) * u.y * (1.0 - u.x) +
                       (d - b) * u.x * u.y;
            }

            void main() {
                vec2 p = vWorldPosition.xy * 0.4 + vec2(uTime * 0.08, uTime * 0.05);

                float n = noise(p);
                n = smoothstep(0.2, 1.0, n);

                float heightFactor = smoothstep(0.6, -0.1, vWorldPosition.y);

                float dist = length(vWorldPosition.xz - cameraPosition.xz);
                float distFactor = smoothstep(4.0, 35.0, dist);

                float alpha = n * heightFactor * distFactor * uIntensity;

                if (alpha <= 0.02) discard;

                vec3 color = uFogColor;
                gl_FragColor = vec4(color, alpha);
            }
        `
    })

    const fog = new THREE.Mesh(fogGeometry, fogMaterial)
    fog.rotation.x = -Math.PI * 0.5
    fog.position.y = 0.05
    scene.add(fog)

    // Зберігаємо посилання для debug UI
    window.fogMaterial = fogMaterial

    return fogMaterial
}

/**
 * Створення землі
 */
export function createGround(scene, envSize) {
    const groundGeometry = new THREE.PlaneGeometry(envSize, envSize)
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x4f5a3b,
        roughness: 1.0,
        metalness: 0.0
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI * 0.5
    ground.position.y = 0
    scene.add(ground)
    return ground
}

/**
 * Створення площі (plaza)
 */
export function createPlaza(scene, maxSize) {
    const plazaSizeX = maxSize * 2.0
    const plazaSizeZ = maxSize * 1.6
    const plazaGeometry = new THREE.PlaneGeometry(plazaSizeX, plazaSizeZ)
    const textureLoader = new THREE.TextureLoader()

    const plazaColorTex = textureLoader.load('/textures/cobblestone_diffuse.jpg')
    plazaColorTex.wrapS = THREE.RepeatWrapping
    plazaColorTex.wrapT = THREE.RepeatWrapping
    plazaColorTex.repeat.set(plazaSizeX / maxSize * 12, plazaSizeZ / maxSize * 12)

    const plazaNormalTex = textureLoader.load('/textures/cobblestone_normal.jpg')
    plazaNormalTex.wrapS = THREE.RepeatWrapping
    plazaNormalTex.wrapT = THREE.RepeatWrapping
    plazaNormalTex.repeat.copy(plazaColorTex.repeat)

    const plazaMaterial = new THREE.MeshStandardMaterial({
        map: plazaColorTex,
        normalMap: plazaNormalTex,
        roughness: 0.8,
        metalness: 0.0
    })
    const plaza = new THREE.Mesh(plazaGeometry, plazaMaterial)
    plaza.rotation.x = -Math.PI * 0.5
    plaza.position.y = 0.02
    scene.add(plaza)

    return { plaza, plazaSizeX, plazaSizeZ }
}

/**
 * Створення доріжки
 */
export function createPath(scene, maxSize, envSize, plazaSizeZ) {
    const pathLength = envSize * 0.5 - plazaSizeZ * 0.5
    const pathWidth = maxSize * 0.4
    const pathGeometry = new THREE.PlaneGeometry(pathWidth, pathLength)
    const textureLoader = new THREE.TextureLoader()

    const pathColorTex = textureLoader.load('/textures/cobblestone_diffuse.jpg')
    pathColorTex.wrapS = THREE.RepeatWrapping
    pathColorTex.wrapT = THREE.RepeatWrapping
    pathColorTex.repeat.set(pathWidth / maxSize * 20, pathLength / maxSize * 20)

    const pathNormalTex = textureLoader.load('/textures/cobblestone_normal.jpg')
    pathNormalTex.wrapS = THREE.RepeatWrapping
    pathNormalTex.wrapT = THREE.RepeatWrapping
    pathNormalTex.repeat.copy(pathColorTex.repeat)

    const pathMaterial = new THREE.MeshStandardMaterial({
        map: pathColorTex,
        normalMap: pathNormalTex,
        roughness: 0.85,
        metalness: 0.0
    })
    const path = new THREE.Mesh(pathGeometry, pathMaterial)
    path.rotation.x = -Math.PI * 0.5
    const pathStartZ = plazaSizeZ * 0.5
    const pathEndZ = envSize * 0.5
    path.position.set(0, 0.021, (pathStartZ + pathEndZ) * 0.5)
    scene.add(path)

    return { path, pathLength, pathWidth }
}

