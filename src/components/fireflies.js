import * as THREE from 'three'

/**
 * Система частинок: "світлячки" навколо палацу
 */
export function createFireflies(scene, maxSize) {
    const fireflyCount = 400
    const fireflyGeometry = new THREE.BufferGeometry()
    const positions = new Float32Array(fireflyCount * 3)
    const sizes = new Float32Array(fireflyCount)

    for (let i = 0; i < fireflyCount; i++) {
        const i3 = i * 3
        const radius = maxSize * 1.4
        const angle = Math.random() * Math.PI * 2
        const dist = radius * (0.4 + Math.random() * 0.6)
        positions[i3 + 0] = Math.cos(angle) * dist
        positions[i3 + 2] = Math.sin(angle) * dist
        positions[i3 + 1] = maxSize * 0.4 + Math.random() * maxSize * 0.8
        sizes[i] = 0.05 + Math.random() * 0.08
    }

    fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    fireflyGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))

    const fireflyMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
        },
        vertexShader: `
            attribute float size;
            uniform float uPixelRatio;
            uniform float uTime;
            varying float vAlpha;

            void main() {
                vec3 pos = position;
                pos.y += sin(uTime * 0.7 + position.x * 2.3 + position.z * 1.7) * 0.2;

                vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
                gl_Position = projectionMatrix * mvPosition;
                gl_PointSize = size * 100.0 * uPixelRatio / -mvPosition.z;

                vAlpha = 0.4 + 0.6 * sin(uTime * 2.0 + position.x * 3.0 + position.z * 1.9);
            }
        `,
        fragmentShader: `
            varying float vAlpha;

            void main() {
                float d = length(gl_PointCoord - 0.5);
                float mask = smoothstep(0.5, 0.0, d);
                vec3 color = vec3(0.9, 0.96, 1.0);
                gl_FragColor = vec4(color, vAlpha * mask);
            }
        `
    })

    const fireflies = new THREE.Points(fireflyGeometry, fireflyMaterial)
    scene.add(fireflies)
    
    return fireflyMaterial
}

