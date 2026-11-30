import Phaser from "phaser";

export class PriceTooltip {
    private readonly scene: Phaser.Scene;

    private readonly container: Phaser.GameObjects.Container;

    private readonly backgroundShadow: Phaser.GameObjects.Rectangle;
    private readonly backgroundBorder: Phaser.GameObjects.Rectangle;
    private readonly backgroundContent: Phaser.GameObjects.Rectangle;

    private readonly starPriceShow: Phaser.GameObjects.Text;
    private readonly WIDTH: number;
    private readonly HEIGHT: number = 60;
    private scale = 1;
    private item?: Phaser.GameObjects.Image;
    private maxRightRatio = 1;

    constructor(scene: Phaser.Scene, starPrice: number) {
        this.scene = scene;
        const screenWidth = this.scene.cameras.main.width;

        this.starPriceShow = this.scene.add.text(
            0,
            -12,
            "",
            {
                fontSize: "24px",
                color: "#f7d749",
                fontStyle: "bold"
            }
        );
        this.updateStarPrice(starPrice);

        const horizontalPadding = 16;
        const iconSize = 26;
        const iconGap = 8;
        this.WIDTH = Math.ceil(
            horizontalPadding * 2 + this.starPriceShow.width + iconGap + iconSize
        );
        this.starPriceShow.setX(-this.WIDTH / 2 + horizontalPadding);

        this.backgroundShadow = this.scene.add.rectangle(
            0,
            0,
            this.WIDTH,
            this.HEIGHT,
            0x000000,
            0.65
        );

        this.backgroundShadow.setSize(this.WIDTH, this.HEIGHT);

        this.backgroundBorder = this.scene.add.rectangle(
            0,
            0,
            this.WIDTH - 12,
            this.HEIGHT - 12,
            0xf7d749,
            1
        );

        this.backgroundContent = this.scene.add.rectangle(
            0,
            0,
            this.WIDTH - 18,
            this.HEIGHT - 18,
            0x001005,
            1
        );

        const starImage = this.scene.add.image(
            this.WIDTH / 2 - horizontalPadding - iconSize / 2,
            0,
            "star_default"
        )
        .setDisplaySize(iconSize, iconSize);

        this.container = this.scene.add.container(-1000, -1000, [
            this.backgroundShadow,
            this.backgroundBorder,
            this.backgroundContent,
            this.starPriceShow,
            starImage
        ]);

        this.container.setDepth(1001);
        this.container.setSize(this.WIDTH, this.HEIGHT);
        this.updateScale();
        this.container.setPosition(screenWidth - this.WIDTH / 2, this.HEIGHT / 2);
        this.container.setVisible(false);
        this.scene.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);
        this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.onResize, this);
        });
    }

    private updateStarPrice(value: number): void {
        this.starPriceShow.setText(value.toString());
    }

    public getWidth(): number {
        return this.container.width;
    }
    public getHeight(): number {
        return this.container.height;
    }

    private updateScale(): void {
        if (!this.item) {
            return;
        }

        this.scale = this.item.displayHeight / 72;
        this.container.setScale(this.scale);
    }

    private onResize(): void {
        this.layout();
    }

    public layout(item?: Phaser.GameObjects.Image): void {
        if (item) {
            this.item = item;
        }
        this.updateScale();

        if (this.item && this.container.visible) {
            const maxRightPosition = this.scene.cameras.main.width * this.maxRightRatio;
            const [x, y] = this.getPosition(this.item, maxRightPosition);
            this.container.setPosition(x, y);
        }
    }

    public calculatePSDPosition(item: Phaser.GameObjects.Image, maxPSDXPosition: number): [ PSDX: number, PSDY: number ] {    
        this.maxRightRatio = maxPSDXPosition / this.scene.cameras.main.width;
        this.layout(item);
        return this.getPosition(item, maxPSDXPosition);
    }

    private getPosition(item: Phaser.GameObjects.Image, maxPSDXPosition: number): [ PSDX: number, PSDY: number ] {
        const PANEL_WIDTH = this.getWidth() * this.scale;
        const ITEM_PADDING = 10 * this.scale;

        let PSDX: number;

        const itemLeft: number = item.x - item.displayWidth / 2 - ITEM_PADDING;
        const itemRight: number = item.x + item.displayWidth / 2 + ITEM_PADDING;

        const availableRight: number = maxPSDXPosition - itemRight;

        if (availableRight >= PANEL_WIDTH) {
            PSDX = itemRight + PANEL_WIDTH / 2;
        } else {
            PSDX = itemLeft - PANEL_WIDTH / 2;
        }
        const PSDY = item.y

        return [PSDX, PSDY];
    }

    public show( rawPSDX: number, rawPSDY: number, hasEnough :boolean): void {
        const PSDX = rawPSDX;
        const PSDY = rawPSDY;

        //if (starCounter.getStarAmount() < this.starPrice) {
        if (!hasEnough){
            this.starPriceShow.setColor("#f13050")
        }

        // Placement du panneau
        this.container.setPosition(PSDX, PSDY);

        this.container.setVisible(true);
    }

    public hide(): void {
        this.container.setVisible(false);
        this.starPriceShow.setColor("#f7d749")
    }
}