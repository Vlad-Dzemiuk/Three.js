import GUI from 'lil-gui'

/**
 * Створення Debug UI
 */
export function createDebugUI(ambientLight, directionalLight, hemiLight, renderer) {
    const gui = new GUI()
    gui.hide()

    const debugParams = {
        showGUI: false,
        ambientIntensity: 0.01,
        directionalIntensity: 0.25,
        directionalColor: '#9fb4ff',
        hemiIntensity: 0.02,
        exposure: 0.28,
        fogIntensity: 1,
        fogColor: '#8090a8'
    }

    // Функція для показу/приховування GUI
    window.addEventListener('keydown', (event) => {
        if (event.key.toLowerCase() === 'h') {
            debugParams.showGUI = !debugParams.showGUI
            if (debugParams.showGUI) {
                gui.show()
            } else {
                gui.hide()
            }
        }
    })

    // Налаштування світла
    const lightFolder = gui.addFolder('Світло')
    lightFolder.add(ambientLight, 'intensity', 0, 0.1, 0.001).name('Ambient інтенсивність')
    lightFolder.add(directionalLight, 'intensity', 0, 1, 0.01).name('Directional інтенсивність')
    lightFolder.addColor(debugParams, 'directionalColor').name('Directional колір').onChange((value) => {
        directionalLight.color.set(value)
    })
    lightFolder.add(hemiLight, 'intensity', 0, 0.1, 0.001).name('Hemisphere інтенсивність')
    lightFolder.add(directionalLight.position, 'x', -50, 50, 0.5).name('Directional X')
    lightFolder.add(directionalLight.position, 'y', 0, 50, 0.5).name('Directional Y')
    lightFolder.add(directionalLight.position, 'z', -50, 50, 0.5).name('Directional Z')

    // Налаштування рендерера
    const rendererFolder = gui.addFolder('Рендерер')
    rendererFolder.add(debugParams, 'exposure', 0, 2, 0.01).name('Експозиція').onChange((value) => {
        renderer.toneMappingExposure = value
    })

    // Налаштування туману
    const setupFogControls = () => {
        if (window.fogMaterial) {
            const fogFolder = gui.addFolder('Туман')
            fogFolder.add(debugParams, 'fogIntensity', 0, 2, 0.1).name('Інтенсивність').onChange((value) => {
                if (window.fogMaterial && window.fogMaterial.uniforms) {
                    window.fogMaterial.uniforms.uIntensity.value = value
                }
            })
            fogFolder.addColor(debugParams, 'fogColor').name('Колір').onChange((value) => {
                if (window.fogMaterial && window.fogMaterial.uniforms) {
                    window.fogMaterial.uniforms.uFogColor.value.set(value)
                }
            })
        }
    }

    return { gui, debugParams, setupFogControls }
}

