const Phaser = window.Phaser;
import BootScene from "./BootScene.js";
import WasteScene from "./WasteScene.js";

let gameInstance = null;

export function startGame(containerId) {
    if (gameInstance) {
        return;
    }

    const config = {
        type: Phaser.AUTO,
        width: 900,
        height: 600,
        parent: containerId,
        backgroundColor: "#e8f5e9",
        scene: [BootScene, WasteScene],
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        }
    };

    gameInstance = new Phaser.Game(config);
}

export function stopGame() {
    if (gameInstance) {
        gameInstance.destroy(true);
        gameInstance = null;
    }
}