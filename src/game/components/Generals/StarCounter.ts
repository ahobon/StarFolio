import Phaser from "phaser";
import { StarWallet } from "./StarWallet";
import { createGameText } from "./createGameText";

export class StarCounter {
    private readonly scene: Phaser.Scene;
    private readonly starWallet = new StarWallet();

    private readonly container: Phaser.GameObjects.Container;

    private readonly backgroundShadow: Phaser.GameObjects.Rectangle;
    private readonly backgroundBorder: Phaser.GameObjects.Rectangle;
    private readonly backgroundContent: Phaser.GameObjects.Rectangle;

    private readonly starAmountShow: Phaser.GameObjects.Text;

    private WIDTH = 160;
    private HEIGHT = 70;
    private starIcon!: Phaser.GameObjects.Image;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.backgroundShadow = this.scene.add.rectangle(
            0,
            0,
            this.WIDTH,
            this.HEIGHT,
            0x000000,
            0.65
        );

        this.backgroundBorder = this.scene.add.rectangle(
            0,
            0,
            this.WIDTH - 15,
            this.HEIGHT - 15,
            0xf7d749,
            1
        );

        this.backgroundContent = this.scene.add.rectangle(
            0,
            0,
            this.WIDTH - 20,
            this.HEIGHT - 20,
            0x001005,
            1
        );

        this.starAmountShow = createGameText(
            this.scene,
            -this.WIDTH/2 + 25,
            -14,
            "",
            {
                fontSize: "28px",
                color: "#f7d749",
                fontStyle: "bold"
            }
        );

        this.starIcon = this.scene.add.image(
            this.WIDTH/2 - 25 - 20,
            0,
            "star_default"
        )
        .setScale(0.08)

        this.container = this.scene.add.container(0, 0, [
            this.backgroundShadow,
            this.backgroundBorder,
            this.backgroundContent,
            this.starAmountShow,
            this.starIcon
        ]);

        this.updateStarAmount(0);
        this.backgroundShadow.setSize(this.WIDTH, this.HEIGHT);
        this.backgroundBorder.setSize(this.WIDTH - 15, this.HEIGHT - 15);
        this.backgroundContent.setSize(this.WIDTH - 20, this.HEIGHT - 20);

        this.container.setDepth(999);
        this.layout();
        this.scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
        this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
        });
        this.container.setVisible(true);
    }

    public layout(): void {
        const { width: screenWidth, height: screenHeight } = this.scene.cameras.main;
        const screenScale =
            0.35 * (screenWidth / 1280) + 0.65 * (screenHeight / 720);
        const scale = Math.max(screenScale, 120 / 160, 52 / 70);
        this.WIDTH = 160 * scale;
        this.HEIGHT = 70 * scale;

        this.backgroundShadow.setSize(this.WIDTH, this.HEIGHT);
        this.backgroundBorder.setSize(this.WIDTH - 15 * scale, this.HEIGHT - 15 * scale);
        this.backgroundContent.setSize(this.WIDTH - 20 * scale, this.HEIGHT - 20 * scale);
        this.starAmountShow
            .setFontSize(Math.max(16, 28 * scale))
            .setOrigin(0.5)
            .setAlign("center")
            .setPosition(-this.WIDTH / 4, 0);
        this.starIcon
            .setPosition(this.WIDTH / 2 - 45 * scale, 0)
            .setScale(0.08 * scale);

        this.container.setPosition(screenWidth - this.WIDTH / 2, this.HEIGHT / 2);
    }

    private updateStarAmount(value: number): void {
        if (value > 0) {
            this.starWallet.add(value);
        }
        this.starAmountShow.setText(this.starWallet.getStarAmount().toString());
    }

    public starClicked(): void {
        this.updateStarAmount(1);
    }

    public buying(price: number): boolean {
        const bought = this.starWallet.buying(price);
        if (bought) {
            this.starAmountShow.setText(this.starWallet.getStarAmount().toString());
        }
        return bought;
    }

    public getStarAmount(): number {
        return this.starWallet.getStarAmount();
    }

    public getCoverage(): [number, number, number, number] {
        return [
            this.container.x - this.WIDTH / 2,
            this.container.x + this.WIDTH / 2,
            this.container.y - this.HEIGHT / 2,
            this.container.y + this.HEIGHT / 2,
        ];
    }

    public getWidth(): number {
        return this.WIDTH;
    }

    public getHeight(): number {
        return this.HEIGHT;
    }

    public setVisible(visible: boolean): void {
        this.container.setVisible(visible);
    }
}