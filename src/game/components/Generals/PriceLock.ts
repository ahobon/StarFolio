import Phaser from "phaser";

import { PriceTooltip, type PriceLockedItem } from "./PriceTooltip";
import type { StarBalance } from "./StarWallet";

export class PriceLock {
  private readonly scene: Phaser.Scene;

  public readonly container: Phaser.GameObjects.Container;
  private readonly price: number;
  private readonly priceTooltip: PriceTooltip;
  private readonly lockedItem: PriceLockedItem;

  private readonly lockShadow: Phaser.GameObjects.Rectangle;
  private readonly moneyIcon: Phaser.GameObjects.Image;
  private readonly initialWidth: number;
  private readonly storageKey: string | undefined;
  private unlocked: boolean;

  constructor(
    scene: Phaser.Scene,
    item: PriceLockedItem,
    price: number,
    storageKey?: string,
  ) {
    this.scene = scene;
    this.storageKey = storageKey;
    this.unlocked =
      storageKey !== undefined &&
      globalThis.localStorage.getItem(storageKey) === "true";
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
      0.65,
    );

    const moneyIconSize = Math.min(item.displayWidth, item.displayHeight);
    this.moneyIcon = this.scene.add
      .image(0, 0, "star_default")
      .setDisplaySize(moneyIconSize, moneyIconSize)
      .setAlpha(0.5);

    this.container = this.scene.add.container(item.x, item.y, [
      this.lockShadow,
      this.moneyIcon,
    ]);

    this.priceTooltip = new PriceTooltip(scene, this.price);

    this.container.setDepth(item.depth + 3);
    this.container.setSize(item.displayWidth, item.displayHeight);
    this.container.setVisible(true);
    this.container.setInteractive();
    if (this.unlocked) {
      this.hide();
    }
  }

  public layout(): void {
    this.container
      .setScale(this.lockedItem.displayWidth / this.initialWidth)
      .setPosition(this.lockedItem.x, this.lockedItem.y);
    this.priceTooltip.layout(this.lockedItem);
  }

  public getCoverage(): [number, number, number, number] {
    return [
      this.container.x - this.container.displayWidth / 2,
      this.container.x + this.container.displayWidth / 2,
      this.container.y - this.container.displayHeight / 2,
      this.container.y + this.container.displayHeight / 2,
    ];
  }

  public static lock(
    scene: Phaser.Scene,
    item: PriceLockedItem,
    price: number,
    storageKey?: string,
  ): PriceLock {
    let locker: PriceLock;
    if (item.displayWidth <= 500) {
      locker = new PriceLock(scene, item, price, storageKey);
    } else {
      const fakeItem = new Phaser.GameObjects.Image(scene, item.x, item.y, "");
      locker = new PriceLock(scene, fakeItem, price, storageKey);
    }
    return locker;
  }

  public get isUnlocked(): boolean {
    return this.unlocked;
  }

  public hasEnough(starCounter: StarBalance): boolean {
    return starCounter.getStarAmount() >= this.price;
  }

  public itemClicked(starCounter: StarBalance): boolean {
    if (this.unlocked) {
      return true;
    }

    const isbought = starCounter.buying(this.price);
    if (isbought) {
      if (this.storageKey !== undefined) {
        globalThis.localStorage.setItem(this.storageKey, "true");
      }
      this.unlocked = true;
      this.hide();
      this.hidePriceTooltip();
    }
    return isbought;
  }

  public hidePriceTooltip(): void {
    this.priceTooltip.hide();
  }

  public showPriceTooltip(
    starCounter: StarBalance,
    maxRightPosition: number,
  ): void {
    const [x, y] = this.priceTooltip.calculatePSDPosition(
      this.lockedItem,
      maxRightPosition,
    );
    this.priceTooltip.show(x, y, this.hasEnough(starCounter));
  }

  public getPrice(): number {
    return this.price;
  }
  public getWidth(): number {
    return this.container.width;
  }
  public getHeight(): number {
    return this.container.height;
  }
  public show(): void {
    this.container.setVisible(true).setInteractive();
  }

  public hide(): void {
    this.container.setVisible(false).disableInteractive();
  }
}
