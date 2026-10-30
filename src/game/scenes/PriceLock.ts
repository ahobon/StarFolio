import Phaser from "phaser";

import { PriceShow } from "./PriceShow";
import type { CountingStars } from "./CountingStars"

export class PriceLock {
    private readonly scene: Phaser.Scene;

    public readonly container: Phaser.GameObjects.Container;
    private readonly price: number;
    private readonly priceShow: PriceShow;
    private readonly lockedItem: Phaser.GameObjects.Image;

    private readonly lockShadow: Phaser.GameObjects.Rectangle;
    private readonly moneyIcon: Phaser.GameObjects.Image;
    private readonly initialWidth: number;

    constructor(scene: Phaser.Scene, item : Phaser.GameObjects.Image, price: number) {
        this.scene = scene;
        if (price > 999) {
            this.price = 999;
        } else {
            this.price = price;
        }
        this.lockedItem = item;
        this.initialWidth = item.displayWidth;
        
        this.lockShadow = this.scene.add.rectangle(
            0,
            0,
            item.displayWidth,
            item.displayHeight,
            0x000000,
            0.65
        );

        this.moneyIcon = this.scene.add.image(
            0,
            0,
            "star_default"
        )
        .setDisplaySize(item.displayWidth, item.displayHeight)
        .setAlpha(0.5)

        this.container = this.scene.add.container(item.x, item.y, [
            this.lockShadow,
            this.moneyIcon
        ]);

        this.priceShow = new PriceShow(scene, this.price);

        this.container.setDepth(item.depth+3);
        this.container.setSize(item.displayWidth, item.displayHeight);
        this.container.setVisible(true);
        this.container.setInteractive();
    }

    public layout(): void {
        this.container
            .setScale(this.lockedItem.displayWidth / this.initialWidth)
            .setPosition(this.lockedItem.x, this.lockedItem.y);
        this.priceShow.layout(this.lockedItem);
    }

    public getCovergage() : [number, number, number, number]{
        const padding = 20 * (this.container.displayWidth / this.initialWidth);
        return [this.container.x - this.container.displayWidth/2 - padding,
             this.container.x + this.container.displayWidth/2 + padding,
              this.container.y - this.container.displayHeight/2 - padding,
               this.container.y + this.container.displayHeight/2 + padding]
    }


    public static lock(scene: Phaser.Scene, item : Phaser.GameObjects.Image, price: number) : PriceLock {
        let locker : PriceLock;
        if (item.displayWidth <= 500){
            locker = new PriceLock(scene, item, price)
        } else {
            const fakeItem = new Phaser.GameObjects.Image(
                scene,
                item.x,
                item.y,
                ""
            );
            locker = new PriceLock(scene, fakeItem, price)
        }
        return locker
    }
    
    public hasEnough(starCounter : CountingStars): boolean{
        return starCounter.getStarAmount() >= this.price;
    }

    public itemClicked(starCounter : CountingStars): boolean{
        const isbought =  starCounter.buying(this.price)
        if (isbought) {
            this.hide()
            this.hidePriceShow()
        }
        return isbought
    }

    public hidePriceShow(): void {
        this.priceShow.hide();
    }

    public showPriceShow(starCounter : CountingStars, maxRightPosition: number): void{
        const [x , y] = this.priceShow.calculatePSDPosition(this.lockedItem, maxRightPosition)
        this.priceShow.show(
            x,
            y,
            this.hasEnough(starCounter)
        )
    }

    public getPrice(): number{
        return this.price;
    }
    public getWidth(): number {
        return this.container.width;
    }
    public getHeight(): number {
        return this.container.height;
    }
    public show(): void {
        this.container.setVisible(true);
    }

    public hide(): void {
        this.container.setVisible(false);
    }
}