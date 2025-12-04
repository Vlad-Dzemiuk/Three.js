import * as THREE from 'three'

/**
 * Створення лавок
 */
export function createBenches(scene, plazaSizeX, plazaSizeZ) {
    const benchMaterial = new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
    const benchLegMaterial = new THREE.MeshStandardMaterial({ color: 0x4e342e })

    const createBench = (x, z, rotationY) => {
        const seat = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.05, 0.2),
            benchMaterial
        )
        seat.position.set(x, 0.15, z)
        seat.rotation.y = rotationY

        const legGeometry = new THREE.BoxGeometry(0.05, 0.125, 0.15)
        const leftLeg = new THREE.Mesh(legGeometry, benchLegMaterial)
        const rightLeg = new THREE.Mesh(legGeometry, benchLegMaterial)

        leftLeg.position.set(-0.23, -0.09, 0)
        rightLeg.position.set(0.23, -0.09, 0)

        seat.add(leftLeg)
        seat.add(rightLeg)

        scene.add(seat)
    }

    // Відступи лавок ближче до краю площі
    const benchOffsetX = plazaSizeX * 0.5 * 0.9
    const benchOffsetZ = plazaSizeZ * 0.5 * 0.9

    // Передня сторона (+Z): 2 лавки по краях, обличчям до палацу
    const frontZ = benchOffsetZ
    createBench(-benchOffsetX, frontZ, Math.PI)
    createBench(benchOffsetX, frontZ, Math.PI)

    // Ліва сторона (-X): 3 лавки вздовж Z
    const sideInnerZ = benchOffsetZ * 0.5
    const sideBackZ = -benchOffsetZ * 0.5
    createBench(-benchOffsetX, sideInnerZ, -Math.PI / 2)
    createBench(-benchOffsetX, 0, -Math.PI / 2)
    createBench(-benchOffsetX, sideBackZ, -Math.PI / 2)

    // Права сторона (+X): 3 лавки вздовж Z
    createBench(benchOffsetX, sideInnerZ, Math.PI / 2)
    createBench(benchOffsetX, 0, Math.PI / 2)
    createBench(benchOffsetX, sideBackZ, Math.PI / 2)

    // Задня сторона (-Z): 4 лавки по ширині, обличчям до палацу
    const backZ = -benchOffsetZ
    const backInnerX = benchOffsetX * 0.6
    const backOuterX = benchOffsetX * 0.95
    createBench(-backOuterX, backZ, 0)
    createBench(-backInnerX, backZ, 0)
    createBench(backInnerX, backZ, 0)
    createBench(backOuterX, backZ, 0)

    return { frontZ, benchOffsetX, benchOffsetZ }
}

