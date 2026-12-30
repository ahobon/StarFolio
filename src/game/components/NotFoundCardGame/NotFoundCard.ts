import Phaser from "phaser";
import { createGameText } from "../Generals/createGameText";

export const NOT_FOUND_CARD_BACK_KEY = "not-found-card-back";
export const NOT_FOUND_CARD_FRONT_KEY = "not-found-card-front";
const NOT_FOUND_CARD_GLOW_KEY = "not-found-card-glow";
const CARD_GLOW_PADDING = 40;
const CARD_GLOW_DURATION = 180;
const CARD_TEXTURE_WIDTH = 160;
const CARD_TEXTURE_HEIGHT = 240;

export class NotFoundCard {
  private readonly container: Phaser.GameObjects.Container;
  private readonly cardImage: Phaser.GameObjects.Image;
  private readonly valueText: Phaser.GameObjects.Text;
  private readonly cardGlow: Phaser.GameObjects.Image;
  private readonly hitZone: Phaser.GameObjects.Zone;
  private isFlipped = false;
  private isAnimating = false;
  private isHovered = false;
  private readonly scene: Phaser.Scene;
  private cardValue: number;
  private readonly onRevealed: (value: number) => void;

  constructor(
    scene: Phaser.Scene,
    value: number,
    onRevealed: (value: number) => void,
  ) {
    this.scene = scene;
    this.cardValue = value;
    this.onRevealed = onRevealed;
    this.createGlowTexture();
    this.cardGlow = scene.add
      .image(0, 0, NOT_FOUND_CARD_GLOW_KEY)
      .setTint(0x14d8e5)
      .setAlpha(0)
      .setVisible(false);
    this.cardImage = scene.add.image(0, 0, NOT_FOUND_CARD_BACK_KEY);
    this.valueText = createGameText(scene, 0, 0, String(this.cardValue), {
        color: "#ffffff",
        fontFamily: "system-ui, sans-serif",
        fontSize: "30px",
        fontStyle: "bold",
        stroke: "#001f25",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.container = scene.add.container(0, 0, [
      this.cardGlow,
      this.cardImage,
      this.valueText,
    ]);
    this.hitZone = scene.add.zone(0, 0, 1, 1);
    this.hitZone.on("pointerover", this.showGlow, this);
    this.hitZone.on("pointerout", this.hideGlow, this);
    this.hitZone.on("pointerdown", this.flip, this);
  }

  get value(): number {
    return this.cardValue;
  }

  setValue(value: number): void {
    this.cardValue = value;
    this.valueText.setText(String(value));
  }

  layout(
    x: number,
    y: number,
    cardWidth: number,
    cardHeight: number,
    rotate: boolean,
  ): void {
    const textureWidth = rotate ? cardHeight : cardWidth;
    const textureHeight = rotate ? cardWidth : cardHeight;

    this.cardImage.setDisplaySize(textureWidth, textureHeight);
    this.cardGlow.setScale(textureWidth / CARD_TEXTURE_WIDTH);
    this.valueText
      .setFontSize(Math.max(20, Math.min(cardWidth, cardHeight) * 0.42))
      .setAngle(rotate ? -90 : 0);
    this.container
      .setPosition(x, y)
      .setSize(cardWidth, cardHeight)
      .setAngle(rotate ? 90 : 0);
    this.hitZone
      .setPosition(x, y)
      .setSize(cardWidth, cardHeight)
      .setInteractive(
        new Phaser.Geom.Rectangle(0, 0, cardWidth, cardHeight),
        Phaser.Geom.Rectangle.Contains,
      );
  }

  disableInteraction(): void {
    this.hitZone.disableInteractive();
    this.scene.tweens.killTweensOf(this.container);
  }

  disappear(onComplete: () => void): void {
    this.isHovered = false;
    this.hitZone.disableInteractive();
    this.scene.tweens.killTweensOf(this.cardGlow);
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      scaleX: 0,
      duration: 220,
      ease: Phaser.Math.Easing.Cubic.In,
      onComplete: () => {
        this.hitZone.destroy();
        this.container.destroy(true);
        onComplete();
      },
    });
  }

  private showGlow(): void {
    if (this.isFlipped || this.isAnimating) {
      return;
    }

    this.isHovered = true;
    this.scene.tweens.killTweensOf(this.cardGlow);
    this.cardGlow.setVisible(true);
    this.scene.tweens.add({
      targets: this.cardGlow,
      alpha: 0.9,
      duration: CARD_GLOW_DURATION,
      ease: Phaser.Math.Easing.Cubic.Out,
    });
    this.scene.input.setDefaultCursor("pointer");
  }

  private hideGlow(): void {
    this.isHovered = false;
    this.scene.tweens.killTweensOf(this.cardGlow);
    this.scene.tweens.add({
      targets: this.cardGlow,
      alpha: 0,
      duration: CARD_GLOW_DURATION,
      ease: Phaser.Math.Easing.Cubic.Out,
      onComplete: () => {
        if (!this.isHovered) {
          this.cardGlow.setVisible(false);
        }
      },
    });
    this.scene.input.setDefaultCursor("default");
  }

  private flip(): void {
    if (this.isFlipped || this.isAnimating) {
      return;
    }

    this.isAnimating = true;
    this.hitZone.disableInteractive();
    this.scene.tweens.add({
      targets: this.container,
      scaleY: 0,
      duration: 160,
      ease: Phaser.Math.Easing.Cubic.In,
      onComplete: () => {
        this.cardImage.setTexture(NOT_FOUND_CARD_FRONT_KEY);
        this.valueText.setVisible(true);
        this.scene.tweens.add({
          targets: this.container,
          scaleY: 1,
          duration: 160,
          ease: Phaser.Math.Easing.Cubic.Out,
          onComplete: () => {
            this.isFlipped = true;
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
            this.onRevealed(this.value);
          },
        });
      },
    });
  }

  private createGlowTexture(): void {
    if (this.scene.textures.exists(NOT_FOUND_CARD_GLOW_KEY)) {
      return;
    }

    const texture = this.scene.textures.createCanvas(
      NOT_FOUND_CARD_GLOW_KEY,
      CARD_TEXTURE_WIDTH + CARD_GLOW_PADDING * 2,
      CARD_TEXTURE_HEIGHT + CARD_GLOW_PADDING * 2,
    );
    if (!texture) {
      throw new Error("Unable to create the not-found card glow texture.");
    }

    const context = texture.getContext();
    context.shadowColor = "#ffffff";
    context.shadowBlur = 28;
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 0;
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.roundRect(
      CARD_GLOW_PADDING,
      CARD_GLOW_PADDING,
      CARD_TEXTURE_WIDTH,
      CARD_TEXTURE_HEIGHT,
      18,
    );
    context.fill();
    texture.refresh();
  }
}
