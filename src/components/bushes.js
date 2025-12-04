import * as THREE from 'three'

/**
 * Створення кущів
 */
export function createBushes(scene, plazaSizeX, plazaSizeZ, pathWidth, pathLength, path) {
    const bushMaterial = new THREE.MeshStandardMaterial({ color: 0x3e8e41 })
    
    const createBush = (x, z, radius = 0.35) => {
        const pathStartZ = path.position.z - pathLength * 0.5
        const pathEndZ = path.position.z + pathLength * 0.5
        const onPath =
            Math.abs(x) <= pathWidth * 0.5 &&
            z >= pathStartZ &&
            z <= pathEndZ
        if (onPath) {
            return
        }

        const bush = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 16, 16),
            bushMaterial
        )
        bush.position.set(x, radius * 0.8, z)
        scene.add(bush)
    }

    const bushCountPerSide = 6
    for (let i = 0; i <= bushCountPerSide; i++) {
        const t = (i / bushCountPerSide) * 2 - 1
        const x = (plazaSizeX * 0.5 + 0.5) * t
        createBush(x, plazaSizeZ * 0.5 + 0.2)
        createBush(x, -plazaSizeZ * 0.5 - 0.2)
    }
    for (let i = 0; i <= bushCountPerSide; i++) {
        const t = (i / bushCountPerSide) * 2 - 1
        const z = (plazaSizeZ * 0.5 + 0.5) * t
        createBush(plazaSizeX * 0.5 + 0.2, z)
        createBush(-plazaSizeX * 0.5 - 0.2, z)
    }
}

