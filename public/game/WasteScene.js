const Phaser = window.Phaser;

export default class WasteScene extends Phaser.Scene {
    constructor() {
        super("WasteScene");

        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.combo = 0;
        this.maxLevel = 3;
        this.scoreSubmitted = false;
    }

    create() {
        this.createUI();
        this.createBins();
        this.spawnWasteItems();
        this.startTimer();
    }

    createUI() {
        this.scoreText = this.add.text(20, 20, "Score: 0", {
            fontSize: "22px",
            color: "#2d7a3e"
        });

        this.timerText = this.add.text(750, 20, "Time: 60", {
            fontSize: "22px",
            color: "#d32f2f"
        });

        this.levelText = this.add.text(450, 20, "Level 1", {
            fontSize: "22px",
            color: "#000"
        }).setOrigin(0.5);
    }

    createBins() {
        this.bins = {
            wet: this.createBin(150, 500, "Wet"),
            dry: this.createBin(450, 500, "Dry"),
            hazardous: this.createBin(750, 500, "Hazardous")
        };
    }

    createBin(x, y, label) {
        const bin = this.add.rectangle(x, y, 200, 120, 0xa5d6a7)
            .setStrokeStyle(3, 0x2d7a3e);

        this.add.text(x, y, label, {
            fontSize: "20px",
            color: "#000"
        }).setOrigin(0.5);

        return bin;
    }

    spawnWasteItems() {
        const wasteTypes = [
            { name: "Banana", type: "wet" },
            { name: "Newspaper", type: "dry" },
            { name: "Battery", type: "hazardous" },
            { name: "Apple", type: "wet" },
            { name: "Plastic", type: "dry" },
            { name: "Medicine", type: "hazardous" }
        ];

        Phaser.Utils.Array.Shuffle(wasteTypes);

        this.wasteItems = [];

        wasteTypes.forEach((item, index) => {
            const waste = this.add.text(100 + index * 130, 200, item.name, {
                fontSize: "18px",
                backgroundColor: "#ffffff",
                padding: { x: 10, y: 5 },
                color: "#000"
            }).setInteractive({ draggable: true });

            waste.setData("type", item.type);

            this.input.setDraggable(waste);

            this.input.on("drag", (pointer, gameObject, dragX, dragY) => {
                gameObject.x = dragX;
                gameObject.y = dragY;
            });

            this.input.on("dragend", (pointer, gameObject) => {
                this.checkDrop(gameObject);
            });

            this.wasteItems.push(waste);
        });
    }

    checkDrop(item) {
        const correctType = item.getData("type");
        let droppedCorrectly = false;

        Object.keys(this.bins).forEach(binType => {
            const bin = this.bins[binType];
            if (Phaser.Geom.Rectangle.Contains(bin.getBounds(), item.x, item.y)) {
                if (binType === correctType) {
                    droppedCorrectly = true;
                }
            }
        });

        if (droppedCorrectly) {
            this.handleCorrect(item);
        } else {
            this.handleWrong(item);
        }
    }

    handleCorrect(item) {
        this.score += 100;
        this.combo++;

        if (this.combo >= 3) {
            this.score += 50;
        }

        item.destroy();

        this.updateScoreUI();

        if (this.children.list.filter(obj => obj.type === "Text" && obj.active).length <= 6) {
            this.nextLevel();
        }
    }

    handleWrong(item) {
        this.combo = 0;
        this.score -= 20;

        this.updateScoreUI();

        this.tweens.add({
            targets: item,
            x: 450,
            y: 200,
            duration: 300
        });
    }

    updateScoreUI() {
        this.scoreText.setText("Score: " + this.score);

        const scoreEl = document.getElementById("gameScore");
        if (scoreEl) {
            scoreEl.textContent = this.score;
        }
    }

    nextLevel() {
        this.level++;

        if (this.level > this.maxLevel) {
            this.winGame();
            return;
        }

        this.levelText.setText("Level " + this.level);
        this.spawnWasteItems();
    }

    startTimer() {
        this.timerEvent = this.time.addEvent({
            delay: 1000,
            callback: () => {
                this.timeLeft--;
                this.timerText.setText("Time: " + this.timeLeft);

                if (this.timeLeft <= 0) {
                    this.gameOver();
                }
            },
            loop: true
        });
    }

    async submitScore() {
        if (this.scoreSubmitted) return;

        const API_URL = window.location.hostname === "localhost"
            ? "http://localhost:5000"
            : "https://your-backend-url.onrender.com";

        try {
            const response = await fetch(`${API_URL}/api/score/update`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: "demoUser",
                    game: "waste",
                    score: this.score
                })
            });

            const data = await response.json();
            console.log("Updated Eco Points:", data.totalEcoPoints);

            this.scoreSubmitted = true;

        } catch (error) {
            console.error("Score submission failed", error);
        }
    }

    async winGame() {
        this.timerEvent.remove();
        await this.submitScore();

        this.add.text(450, 300, "🎉 YOU WIN!", {
            fontSize: "40px",
            color: "#2d7a3e"
        }).setOrigin(0.5);
    }

    async gameOver() {
        this.timerEvent.remove();
        await this.submitScore();

        this.add.text(450, 300, "⛔ GAME OVER", {
            fontSize: "40px",
            color: "#d32f2f"
        }).setOrigin(0.5);
    }
}