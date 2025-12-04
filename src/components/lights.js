import * as THREE from 'three'

/**
 * Lights — темна ніч з єдиним джерелом (місяць) + дуже слабке небо
 */
export function createLights(scene) {
    // Майже повна темрява, ледве помітне навколишнє світло
    const ambientLight = new THREE.AmbientLight(0x050509, 0.01)
    scene.add(ambientLight)

    // "Місяць" як головне джерело світла — робимо його помітним, але не денним
    const directionalLight = new THREE.DirectionalLight(0x9fb4ff, 0.25)
    directionalLight.position.set(-25.0, 18.0, -8.0)
    scene.add(directionalLight)

    // Дуже слабке синювате світлиння неба
    const hemiLight = new THREE.HemisphereLight(0x181b2b, 0x010103, 0.02)
    scene.add(hemiLight)

    return {
        ambientLight,
        directionalLight,
        hemiLight
    }
}

