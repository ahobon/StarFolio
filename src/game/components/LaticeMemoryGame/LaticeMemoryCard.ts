import Phaser from "phaser";

export const LATICE_TILE_BACK_KEY = "latice-tile-back";

export class LaticeMemoryCard {
  private readonly container: Phaser.GameObjects.Container;
  private readonly backImage: Phaser.GameObjects.Image;
  private readonly frontImage: Phaser.GameObjects.Image;
  private readonly hitZone: Phaser.GameObjects.Zone;
  private readonly scene: Phaser.Scene;
  private readonly onSelected: (card: LaticeMemoryCard) => void;
  public readonly value: number;
  private targetX = 0;
  private targetY = 0;
  private isFaceUp = false;
  private isAnimating = false;
  private isMatched = false;

  constructor(
    scene: Phaser.Scene,
    value: number,
    frontTextureKey: string,
    onSelected: (card: LaticeMemoryCard) => void,
  ) {
    this.scene = scene;
    this.value = value;
    this.onSelected = onSelected;
    this.backImage = scene.add.image(0, 0, LATICE_TILE_BACK_KEY);
    this.frontImage = scene.add
      .image(0, 0, frontTextureKey)
      .setVisible(false);
    this.container = scene.add.container(0, 0, [
      this.backImage,
      this.frontImage,
    ]);
    this.hitZone = scene.add.zone(0, 0, 1, 1);
    this.hitZone.on("pointerdown", this.select, this);
    this.hitZone.on("pointerover", () => {
      scene.input.setDefaultCursor("pointer");
    });
    this.hitZone.on("pointerout", () => {
      scene.input.setDefaultCursor("default");
    });
  }

  get matched(): boolean {
    return this.isMatched;
  }

  layout(x: number, y: number, tileSize: number): void {
    this.targetX = x;
    this.targetY = y;
    this.backImage.setDisplaySize(tileSize, tileSize);
    this.frontImage.setDisplaySize(tileSize, tileSize);
    this.container
      .setPosition(x, y)
      .setScale(1)
      .setSize(tileSize, tileSize);
    this.hitZone.setPosition(x, y).setSize(tileSize, tileSize);
    if (this.isFaceUp || this.isMatched) {
      this.hitZone.disableInteractive();
    } else {
      this.hitZone.setInteractive(
        new Phaser.Geom.Rectangle(0, 0, tileSize, tileSize),
        Phaser.Geom.Rectangle.Contains,
      );
    }
  }

  animateEntrance(
      bottomX: number,
      bottomY: number,
      delay: number,
      onComplete: () => void,
    ): void {
      this.hitZone.disableInteractive();
      this.container
        .setPosition(bottomX, bottomY)
        .setAlpha(0);
      this.scene.tweens.add({
        targets: this.container,
        x: this.targetX,
        y: this.targetY,
        alpha: 1,
        delay,
        duration: 180,
        ease: Phaser.Math.Easing.Cubic.Out,
        onComplete: () => {
          this.enableInteraction();
          onComplete();
        },
      });
  }

  animateExit(
      bottomX: number,
      bottomY: number,
      delay: number,
      onComplete: () => void,
    ): void {
      this.hitZone.disableInteractive();
      this.scene.tweens.add({
        targets: this.container,
        x: bottomX,
        y: bottomY,
        alpha: 0,
        delay,
        duration: 180,
        ease: Phaser.Math.Easing.Cubic.In,
        onComplete,
      });
  }

  reveal(onComplete: () => void): void {
    if (this.isFaceUp || this.isAnimating || this.isMatched) {
      onComplete();
      return;
    }

    this.isAnimating = true;
    this.hitZone.disableInteractive();
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 0,
      duration: 140,
      ease: Phaser.Math.Easing.Cubic.In,
      onComplete: () => {
        this.backImage.setVisible(false);
        this.frontImage.setVisible(true);
        this.scene.tweens.add({
          targets: this.container,
          scaleX: 1,
          duration: 140,
          ease: Phaser.Math.Easing.Cubic.Out,
          onComplete: () => {
            this.isFaceUp = true;
            this.isAnimating = false;
            onComplete();
          },
        });
      },
    });
  }

  hide(onComplete: () => void): void {
    if (!this.isFaceUp || this.isAnimating) {
      onComplete();
      return;
    }

    this.isAnimating = true;
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 0,
      duration: 140,
      ease: Phaser.Math.Easing.Cubic.In,
      onComplete: () => {
        this.frontImage.setVisible(false);
        this.backImage.setVisible(true);
        this.scene.tweens.add({
          targets: this.container,
          scaleX: 1,
          duration: 140,
          ease: Phaser.Math.Easing.Cubic.Out,
          onComplete: () => {
            this.isFaceUp = false;
            this.isAnimating = false;
            this.hitZone.setInteractive(
              new Phaser.Geom.Rectangle(
                0,
                0,
                this.hitZone.width,
                this.hitZone.height,
              ),
              Phaser.Geom.Rectangle.Contains,
            );
            onComplete();
          },
        });
      },
    });
  }

  markMatched(): void {
    this.isMatched = true;
    this.hitZone.disableInteractive();
  }

  destroy(): void {
    this.scene.tweens.killTweensOf(this.container);
    this.hitZone.destroy();
    this.container.destroy(true);
  }

  private select(): void {
    if (this.isFaceUp || this.isAnimating || this.isMatched) {
      return;
    }

    this.onSelected(this);
  }

  private enableInteraction(): void {
    if (this.isFaceUp || this.isMatched) {
      return;
    }

    this.hitZone.setInteractive(
      new Phaser.Geom.Rectangle(
        0,
        0,
        this.hitZone.width,
        this.hitZone.height,
      ),
      Phaser.Geom.Rectangle.Contains,
    );
  }
}
