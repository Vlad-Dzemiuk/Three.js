import * as THREE from 'three'

/**
 * Створення ліхтарів
 */
export function createLamps(scene, maxSize, plazaSizeX, plazaSizeZ, pathWidth, pathLength, path, frontZ) {
    const lampPostMaterial = new THREE.MeshStandardMaterial({ color: 0x424242 })
    const lampHeadMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffe0,
        emissive: 0xffffaa,
        emissiveIntensity: 1.5
    })

    const createLamp = (x, z) => {
        const post = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.08, 1.25, 12),
            lampPostMaterial
        )
        post.position.set(x, 0.625, z)

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 16, 16),
            lampHeadMaterial
        )
        head.position.set(0, 0.7, 0)
        post.add(head)

        // Ліхтарі випромінюють світло
        const light = new THREE.PointLight(0xfff2c2, 0.8, maxSize * 0.8)
        light.position.set(0, 0.7, 0)
        
        post.add(light)
        scene.add(post)
    }

    // Lamps уздовж всієї доріжки
    const pathStartZ = path.position.z - pathLength * 0.5
    const pathEndZ = path.position.z + pathLength * 0.5
    const lampsCountPerSide = 4 // кількість ліхтарів з кожного боку
    
    for (let i = 0; i <= lampsCountPerSide; i++) {
        const t = i / lampsCountPerSide
        const dz = pathStartZ + t * (pathEndZ - pathStartZ)
        createLamp(path.position.x - pathWidth * 0.6, dz)
        createLamp(path.position.x + pathWidth * 0.6, dz)
    }

    // Ліхтарі навколо палацу
    const edgeLampsCount = 16
    const halfPlazaX = plazaSizeX * 0.5
    const halfPlazaZ = plazaSizeZ * 0.5
    const edgeOffset = 0.3
    
    for (let i = 0; i < edgeLampsCount; i++) {
        let lx, lz
        const side = Math.floor(i / 4)
        
        if (side === 0) {
            // Передня сторона (+Z)
            const t = (i % 4) / 3
            lx = (halfPlazaX - edgeOffset) * (t * 2 - 1)
            lz = halfPlazaZ - edgeOffset
        } else if (side === 1) {
            // Права сторона (+X)
            lx = halfPlazaX - edgeOffset
            const t = (i % 4) / 3
            lz = (halfPlazaZ - edgeOffset) * (t * 2 - 1)
        } else if (side === 2) {
            // Задня сторона (-Z)
            const t = (i % 4) / 3
            lx = (halfPlazaX - edgeOffset) * (t * 2 - 1)
            lz = -(halfPlazaZ - edgeOffset)
        } else {
            // Ліва сторона (-X)
            lx = -(halfPlazaX - edgeOffset)
            const t = (i % 4) / 3
            lz = (halfPlazaZ - edgeOffset) * (t * 2 - 1)
        }
        
        const pathStartZ = path.position.z - pathLength * 0.5
        const pathEndZ = path.position.z + pathLength * 0.5
        const onPath = Math.abs(lx) <= pathWidth * 0.5 && lz >= pathStartZ && lz <= pathEndZ
        
        if (!onPath) {
            createLamp(lx, lz)
        }
    }
}

