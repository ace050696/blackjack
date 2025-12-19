import { useRef } from 'react';
import { PhaserGame } from './PhaserGame';

/**
 * Main App Component - Blackjack Game
 * This is a simple wrapper that hosts the Phaser game
 */
function App() {
    // Reference to the PhaserGame component
    const phaserRef = useRef();

    // Event emitted from the PhaserGame component when scene is ready
    const currentScene = (scene) => {
        // You can interact with the scene here if needed
        console.log('Current scene:', scene.scene.key);
    }

    return (
        <div id="app">
            <PhaserGame ref={phaserRef} currentActiveScene={currentScene} />
        </div>
    )
}

export default App
