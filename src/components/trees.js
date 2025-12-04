import * as THREE from 'three'

/**
 * Створення дерев
 */
export function createTrees(scene, maxSize, envSize, plazaSizeX, plazaSizeZ, pathWidth, pathLength, path) {
    const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x5d4037 })
    const dirtMaterial = new THREE.MeshStandardMaterial({
        color: 0x8a5a2b,
        roughness: 1.0,
        metalness: 0.0
    })

    const createTree = (x, z, height = 1, radius = 0.6) => {
        // Не ставимо дерево в центрі доріжки
        const onPathCenter =
            Math.abs(x) < pathWidth * 0.6 &&
            z > plazaSizeZ * 0.4 &&
            z < plazaSizeZ * 0.4 + pathLength * 0.9
        if (onPathCenter) {
            return
        }

        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.1, 0.15, height, 8),
            trunkMaterial
        )
        trunk.position.set(x, height * 0.5, z)

        const crown = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 16, 16),
            treeMaterial
        )
        crown.position.set(x, height + radius * 0.4, z)

        scene.add(trunk)
        scene.add(crown)
    }

    const halfEnv = envSize * 0.5 * 0.9
    const treeRadiusOuter = Math.min(maxSize * 2.2, halfEnv)
    const treeRadiusInner = Math.min(maxSize * 1.4, halfEnv * 0.8)
    for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2
        const r = i % 2 === 0 ? treeRadiusOuter : treeRadiusInner
        const x = Math.cos(angle) * r
        const z = Math.sin(angle) * r
        createTree(x, z, 1 + Math.random() * 0.5, 0.5 + Math.random() * 0.3)
    }
}

