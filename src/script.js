import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createLights } from './components/lights.js'
import { loadEnvironment, createFog, createGround, createPlaza, createPath } from './components/environment.js'
import { createTrees } from './components/trees.js'
import { createBenches } from './components/benches.js'
import { createLamps } from './components/lamps.js'
import { createBushes } from './components/bushes.js'
import { createFireflies } from './components/fireflies.js'
import { createDebugUI } from './components/debug.js'

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

// Clock для анімацій
const clock = new THREE.Clock()

/**
 * Lights
 */
const lights = createLights(scene)

/**
 * HDR environment map
 */
loadEnvironment(scene)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

/**
 * Camera
 */
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height)
camera.position.set(0, 1, 3)
scene.add(camera)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.28

/**
 * Controls
 */
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Debug UI
 */
const debugUI = createDebugUI(
    lights.ambientLight,
    lights.directionalLight,
    lights.hemiLight,
    renderer
)
const { gui, debugParams } = debugUI

/**
 * Load model and create scene
 */
const loader = new GLTFLoader()
loader.load(
    '/models/palace/scene.gltf',
    (gltf) => {
        console.log('GLTF loaded', gltf)
        const model = gltf.scene

        // Обчислюємо розмір і центр моделі
        const box = new THREE.Box3().setFromObject(model)
        const size = new THREE.Vector3()
        const center = new THREE.Vector3()
        box.getSize(size)
        box.getCenter(center)

        // Масштабуємо, якщо занадто велика
        const maxSize = 10
        const currentMax = Math.max(size.x, size.y, size.z)
        const scale = currentMax > 0 ? maxSize / currentMax : 1
        model.scale.setScalar(scale)

        // Після масштабування ще раз рахуємо коробку і точно ставимо на y = 0
        const scaledBox = new THREE.Box3().setFromObject(model)
        const scaledCenter = new THREE.Vector3()
        scaledBox.getCenter(scaledCenter)

        // Центруємо по XZ навколо (0, 0) і ставимо низ на y = 0
        model.position.x += -scaledCenter.x
        model.position.z += -scaledCenter.z
        model.position.y += -scaledBox.min.y - 0.35

        // Оновлюємо матеріали моделі
        model.traverse((child) => {
            if (child.isMesh) {
                if (child.material) {
                    child.material.needsUpdate = true
                }
            }
        })

        scene.add(model)

        /**
         * Environment
         */
        const envSize = maxSize * 4

        // Ground
        createGround(scene, envSize)

        // Fog
        createFog(scene, envSize)
        
        // Налаштування туману в debug UI
        debugUI.setupFogControls()

        // Plaza
        const { plaza, plazaSizeX, plazaSizeZ } = createPlaza(scene, maxSize)

        // Path
        const { path, pathLength, pathWidth } = createPath(scene, maxSize, envSize, plazaSizeZ)

        /**
         * Scene elements
         */
        // Trees
        createTrees(scene, maxSize, envSize, plazaSizeX, plazaSizeZ, pathWidth, pathLength, path)

        // Benches
        const { frontZ } = createBenches(scene, plazaSizeX, plazaSizeZ)

        // Lamps
        createLamps(scene, maxSize, plazaSizeX, plazaSizeZ, pathWidth, pathLength, path, frontZ)

        // Bushes
        createBushes(scene, plazaSizeX, plazaSizeZ, pathWidth, pathLength, path)

        // Fireflies
        createFireflies(scene, maxSize)

        // Підлаштовуємо камеру й точку обертання під модель
        const fitDistance = maxSize * 2.0
        const target = new THREE.Vector3(0, maxSize * 0.4, 0)
        camera.position.set(0, maxSize * 0.6, fitDistance)
        camera.lookAt(target)

        // Робимо так, щоб OrbitControls крутилися саме навколо палацу
        controls.target.copy(target)
        controls.enableDamping = true
        controls.enablePan = true
        controls.minDistance = maxSize * 0.6
        controls.maxDistance = maxSize * 4.0
        controls.update()
    },
    (progressEvent) => {
        const total = progressEvent.total || 1
        console.log(`Loading model: ${((progressEvent.loaded / total) * 100).toFixed(1)}%`)
    },
    (error) => {
        console.error('Failed to load glTF', error)
    }
)

/**
 * Resize
 */
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Animate
 */
const tick = () => {
    const elapsedTime = clock.getElapsedTime()

    // Оновлюємо час у всіх матеріалів, що мають uniform uTime (частинки, туман)
    scene.traverse((object) => {
        const mat = object.material
        if (mat && mat.uniforms && mat.uniforms.uTime !== undefined) {
            mat.uniforms.uTime.value = elapsedTime
        }
    })

    controls.update()
renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()
