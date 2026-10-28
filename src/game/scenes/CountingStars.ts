export class CountingStars {
    private readonly scene: Phaser.Scene;

    private readonly container: Phaser.GameObjects.Container;

    private readonly backgroundShadow: Phaser.GameObjects.Rectangle;
    private readonly backgroundBorder: Phaser.GameObjects.Rectangle;
    private readonly backgroundContent: Phaser.GameObjects.Rectangle;

    private starAmount: number;
    private readonly starAmountShow: Phaser.GameObjects.Text;

    private WIDTH : number = 160
    private HEIGHT : number = 70;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.starAmount = 0;
        const screenWidth = this.scene.cameras.main.width;
        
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

        this.starAmountShow = this.scene.add.text(
            -this.WIDTH/2 + 25,
            -14,
            "",
            {
                fontSize: "28px",
                color: "#f7d749",
                fontStyle: "bold"
            }
        );

        const starImage = this.scene.add.image(
            this.WIDTH/2 - 25 - 20,
            0,
            "star_default"
        )
        .setScale(0.08)

        this.container = this.scene.add.container(screenWidth, 0, [
            this.backgroundShadow,
            this.backgroundBorder,
            this.backgroundContent,
            this.starAmountShow,
            starImage
        ]);

        this.updateStarAmount(0);
        this.backgroundShadow.setSize(this.WIDTH, this.HEIGHT);
        this.backgroundBorder.setSize(this.WIDTH - 15, this.HEIGHT - 15);
        this.backgroundContent.setSize(this.WIDTH - 20, this.HEIGHT - 20);

        this.container.setDepth(999);
        this.container.setPosition(screenWidth - this.WIDTH/2, this.HEIGHT/2)
        this.container.setVisible(true);
    }

    private updateStarAmount(value: number): void {
        if (this.starAmount + value <1000){
        this.starAmount += value;
        this.starAmountShow.setText(this.starAmount.toString());
        }
    }

    public starClicked(): void{
        this.updateStarAmount(1)
    }

    public buying(price: number): boolean{
        const canBuy: boolean = this.getStarAmount() >= price
        if (canBuy){
            this.updateStarAmount(-price);
        }
        return canBuy;
    }

    public getStarAmount(): number{
        return this.starAmount;
    }

    public getCovergage() : [number, number, number, number]{
        return [this.container.x - this.WIDTH/2 - 20, this.container.x + this.WIDTH/2 + 20, this.container.y - this.HEIGHT/2 - 20, this.container.y + this.HEIGHT/2 + 20]
    }

    public getWidth(): number {
        return this.WIDTH;
    }
    public getHeight(): number {
        return this.HEIGHT;
    }
}