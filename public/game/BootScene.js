const Phaser = window.Phaser;

export default class BootScene extends Phaser.Scene {
    constructor() {
        super("BootScene");
    }

    preload() {
        this.load.image("background", "assets/background/bg.png");
    }

    create() {
        this.scene.start("WasteScene");
    }
}