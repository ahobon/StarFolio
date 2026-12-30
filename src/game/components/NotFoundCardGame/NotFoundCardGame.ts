import Phaser from "phaser";
import { PriceLock } from "../Generals/PriceLock";
import { StarCounter } from "../Generals/StarCounter";
import { createGameText } from "../Generals/createGameText";
import { NotFoundCard } from "./NotFoundCard";

const CARD_COUNT = 12;
const DEFAULT_CARD_COLUMNS = 4;
const PORTRAIT_GRID_COLUMNS = 3;
const PORTRAIT_CARD_WIDTH_TO_HEIGHT_RATIO = 1 / 1.4;
const LANDSCAPE_CARD_WIDTH_TO_HEIGHT_RATIO = 1.5;
const MAX_CARD_VALUE = 5;
const BUTTON_WIDTH = 230;
const BUTTON_HEIGHT = 72;
const START_BUTTON_PRICE = 5;
const SCORE_MIN_FONT_SIZE = 16;
const SCORE_MAX_FONT_SIZE = 28;
const SCORE_FONT_SIZE_RATIO = 0.035;
const SCORE_BOX_HORIZONTAL_PADDING = 10;
const SCORE_BOX_VERTICAL_PADDING = 8;
const BUTTON_GLOW_TEXTURE = "not-found-start-button-glow";
const BEST_SCORE_STORAGE_KEY = "starfolio-not-found-best-score";
const START_BUTTON_UNLOCKED_STORAGE_KEY =
  "starfolio-not-found-start-button-unlocked";
const GAME_TOGGLE_CLEARANCE = 12;
const GAME_TOGGLE_SIZE_RATIO = 0.06;
const GAME_TOGGLE_MIN_SIZE = 40;
const GAME_TOGGLE_MAX_SIZE = 64;

export class NotFoundCardGame {
  private readonly startButton: Phaser.GameObjects.Container;
  private readonly buttonBackground: Phaser.GameObjects.Graphics;
  private readonly buttonGlow: Phaser.GameObjects.Image;
  private readonly startButtonHitZone: Phaser.GameObjects.Zone;
  private readonly startButtonPriceLock: PriceLock;
  private readonly scoreBox: Phaser.GameObjects.Graphics;
  private readonly scoreText: Phaser.GameObjects.Text;
  private readonly scoreSummaryText: Phaser.GameObjects.Text;
  private readonly cards: NotFoundCard[] = [];
  private hasStarted = false;
  private isFinishing = false;
  private isStartButtonUnlocked = false;
  private boardColumns = DEFAULT_CARD_COLUMNS;
  private zeroIndex: number | undefined;
  private currentScore = 0;
  private lastScore: number | undefined;
  private bestScore: number | undefined;
  private readonly scene: Phaser.Scene;
  private readonly starCounter: StarCounter;
  private readonly hoverProgress = { value: 0 };

  constructor(scene: Phaser.Scene, starCounter: StarCounter) {
    this.scene = scene;
    this.starCounter = starCounter;
    this.bestScore = this.readBestScore();
    this.createGlowTexture();
    this.buttonGlow = scene.add
      .image(0, 0, BUTTON_GLOW_TEXTURE)
      .setTint(0x006571)
      .setAlpha(0.45);
    this.buttonBackground = scene.add.graphics();
    this.updateButtonAppearance();
    const buttonText = createGameText(scene, 0, 0, "Commencer", {
        color: "#800b92",
        fontFamily: "system-ui, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.scoreBox = scene.add.graphics().setDepth(1).setVisible(false);
    this.scoreText = createGameText(scene, 0, 0, "Score\n0", {
        color: "#14d8e5",
        fontFamily: "system-ui, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        align: "center",
      })
      .setOrigin(0.5)
      .setDepth(2)
      .setVisible(false);
    this.scoreSummaryText = createGameText(scene, 0, 0, "", {
        color: "#14d8e5",
        fontFamily: "system-ui, sans-serif",
        fontSize: "22px",
        fontStyle: "bold",
        align: "center",
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.startButton = scene.add
      .container(0, 0, [this.buttonGlow, this.buttonBackground, buttonText])
      .setSize(BUTTON_WIDTH, BUTTON_HEIGHT);
    this.startButtonHitZone = scene.add.zone(0, 0, BUTTON_WIDTH, BUTTON_HEIGHT);
    this.startButtonHitZone.on("pointerover", this.highlightButton, this);
    this.startButtonHitZone.on("pointerout", this.resetButton, this);
    this.startButtonHitZone.on("pointerdown", this.start, this);
    this.startButtonPriceLock = PriceLock.lock(
      scene,
      this.startButton,
      START_BUTTON_PRICE,
      START_BUTTON_UNLOCKED_STORAGE_KEY,
    );
    this.startButtonPriceLock.container.on(
      "pointerdown",
      this.unlockStartButton,
      this,
    );
    this.startButtonPriceLock.container.on("pointerover", () => {
      this.startButtonPriceLock.showPriceTooltip(
        this.starCounter,
        scene.cameras.main.width - 24,
      );
      scene.input.setDefaultCursor("pointer");
    });
    this.startButtonPriceLock.container.on("pointerout", () => {
      this.startButtonPriceLock.hidePriceTooltip();
      scene.input.setDefaultCursor("default");
    });

    if (this.startButtonPriceLock.isUnlocked) {
      this.isStartButtonUnlocked = true;
      this.enableStartButton();
    }

    this.layout();
  }

  layout(): void {
    const { width, height } = this.scene.scale;
    if (!this.hasStarted) {
      const scoreLines = [
        ...(this.lastScore === undefined
          ? []
          : [`Dernier score : ${this.lastScore}`]),
        ...(this.bestScore === undefined
          ? []
          : [`Meilleur score : ${this.bestScore}`]),
      ];
      const hasScoreSummary = scoreLines.length > 0;
      if (hasScoreSummary) {
        this.scoreSummaryText
          .setText(scoreLines.join("\n\n"))
          .setPosition(width / 2, height / 2 - 48)
          .setVisible(true);
      }

      const buttonY = hasScoreSummary
        ? height / 2 + this.scoreSummaryText.height / 2 + 12
        : height / 2;
      this.startButton.setPosition(width / 2, buttonY);
      this.startButtonHitZone.setPosition(width / 2, buttonY);
      this.startButtonPriceLock.layout();
      return;
    }

    const requestedColumns = this.getGridColumns();
    const zeroIndex = this.zeroIndex;
    if (!this.isFinishing) {
      if (
        zeroIndex !== undefined &&
        requestedColumns !== this.boardColumns
      ) {
        this.boardColumns = requestedColumns;
        this.cards.forEach((card, index) => {
          card.setValue(
            this.getCardValue(index, zeroIndex, this.boardColumns),
          );
        });
      } else {
        this.boardColumns = requestedColumns;
      }
    }

    const columns = this.boardColumns;
    const rows = CARD_COUNT / columns;
    const shortestSide = Math.min(width, height);
    const padding = Math.max(12, Math.min(32, shortestSide * 0.04));
    const gap = Math.max(8, Math.min(24, shortestSide * 0.025));
    const gameToggleSize = Phaser.Math.Clamp(
      window.innerWidth * GAME_TOGGLE_SIZE_RATIO,
      GAME_TOGGLE_MIN_SIZE,
      GAME_TOGGLE_MAX_SIZE,
    );
    const isLandscapeCards =
      window.innerWidth / window.innerHeight >= 1.4;
    const cardWidthToHeightRatio = isLandscapeCards
      ? LANDSCAPE_CARD_WIDTH_TO_HEIGHT_RATIO
      : PORTRAIT_CARD_WIDTH_TO_HEIGHT_RATIO;
    const scoreRailWidth = this.layoutScoreBox() + gap;
    const gridAreaLeft = Math.max(
      padding,
      gameToggleSize + GAME_TOGGLE_CLEARANCE,
    );
    const gridAreaTop = padding;
    const gridAreaWidth = Math.max(
      0,
      width - gridAreaLeft - padding - scoreRailWidth,
    );
    const gridAreaHeight = Math.max(0, height - gridAreaTop - padding);
    const maxCardWidthByWidth =
      (gridAreaWidth - gap * (columns - 1)) / columns;
    const maxCardHeightByHeight =
      (gridAreaHeight - gap * (rows - 1)) / rows;
    const cardWidth = Math.min(
      220,
      Math.max(1, maxCardWidthByWidth),
      Math.max(1, maxCardHeightByHeight * cardWidthToHeightRatio),
    );
    const cardHeight = cardWidth / cardWidthToHeightRatio;
    const gridWidth = columns * cardWidth + (columns - 1) * gap;
    const gridLeft = gridAreaLeft + (gridAreaWidth - gridWidth) / 2;
    const gridTop = gridAreaTop;

    this.cards.forEach((card, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      card.layout(
        gridLeft + column * (cardWidth + gap) + cardWidth / 2,
        gridTop + row * (cardHeight + gap) + cardHeight / 2,
        cardWidth,
        cardHeight,
        isLandscapeCards,
      );
    });
  }

  private layoutScoreBox(): number {
    const { width, height } = this.scene.scale;
    const shortestSide = Math.min(width, height);
    const padding = Math.max(12, Math.min(32, shortestSide * 0.04));
    const fontSize = Phaser.Math.Clamp(
      shortestSide * SCORE_FONT_SIZE_RATIO,
      SCORE_MIN_FONT_SIZE,
      SCORE_MAX_FONT_SIZE,
    );
    this.scoreText.setFontSize(fontSize);

    const boxWidth = this.scoreText.width + SCORE_BOX_HORIZONTAL_PADDING * 2;
    const boxHeight = this.scoreText.height + SCORE_BOX_VERTICAL_PADDING * 2;
    const boxRight = width - padding;
    const boxTop = padding;
    const boxLeft = boxRight - boxWidth;

    this.scoreBox
      .clear()
      .fillStyle(0x006571, 0.2)
      .fillRoundedRect(boxLeft - 5, boxTop - 5, boxWidth + 10, boxHeight + 10, 13)
      .fillStyle(0x001f25, 1)
      .fillRoundedRect(boxLeft, boxTop, boxWidth, boxHeight, 8)
      .lineStyle(1, 0x006571, 0.65)
      .strokeRoundedRect(boxLeft, boxTop, boxWidth, boxHeight, 8);
    this.scoreText
      .setPosition(boxLeft + boxWidth / 2, boxTop + boxHeight / 2)
      .setVisible(true);
    this.scoreBox.setVisible(true);

    return boxWidth;
  }

  private start(): void {
    if (this.hasStarted || this.isFinishing || !this.isStartButtonUnlocked) {
      return;
    }

    this.clearButtonHighlight();
    this.hasStarted = true;
    this.currentScore = 0;
    this.starCounter.setVisible(false);
    this.scoreSummaryText.setVisible(false);
    this.scoreText.setText("Score\n0").setVisible(true);
    this.scoreBox.setVisible(true);
    this.startButton.setVisible(false);
    this.startButtonHitZone.disableInteractive();
    this.boardColumns = this.getGridColumns();
    this.zeroIndex = Phaser.Math.Between(0, CARD_COUNT - 1);

    for (let index = 0; index < CARD_COUNT; index++) {
      const value = this.getCardValue(
        index,
        this.zeroIndex,
        this.boardColumns,
      );
      this.cards.push(new NotFoundCard(this.scene, value, this.onCardRevealed));
    }
    this.layout();
  }

  private getGridColumns(): number {
    return window.innerHeight / window.innerWidth >= 1.4
      ? PORTRAIT_GRID_COLUMNS
      : DEFAULT_CARD_COLUMNS;
  }

  private getCardValue(
    index: number,
    zeroIndex: number,
    columns: number,
  ): number {
    if (index === zeroIndex) {
      return 0;
    }

    const zeroColumn = zeroIndex % columns;
    const zeroRow = Math.floor(zeroIndex / columns);
    const column = index % columns;
    const row = Math.floor(index / columns);
    return Math.abs(zeroColumn - column) + Math.abs(zeroRow - row);
  }

  private readonly onCardRevealed = (value: number): void => {
    if (!this.hasStarted || this.isFinishing) {
      return;
    }

    this.currentScore += 1;
    this.scoreText.setText(`Score\n${this.currentScore}`);
    this.layoutScoreBox();
    if (value === 0) {
      this.finishGame();
    }
  };

  private finishGame(): void {
    this.isFinishing = true;
    this.cards.forEach((card) => card.disableInteraction());
    this.disappearCardsByValue(MAX_CARD_VALUE);
  }

  private disappearCardsByValue(value: number): void {
    if (value < 0) {
      this.completeGame();
      return;
    }

    const cardsToDisappear = this.cards.filter((card) => card.value === value);
    if (cardsToDisappear.length === 0) {
      this.disappearCardsByValue(value - 1);
      return;
    }

    let remainingCards = cardsToDisappear.length;
    cardsToDisappear.forEach((card) => {
      card.disappear(() => {
        remainingCards -= 1;
        if (remainingCards === 0) {
          this.disappearCardsByValue(value - 1);
        }
      });
    });
  }

  private completeGame(): void {
    this.cards.length = 0;
    this.hasStarted = false;
    this.isFinishing = false;
    this.starCounter.setVisible(true);
    this.clearButtonHighlight();
    this.lastScore = this.currentScore;
    const isNewBest =
      this.bestScore === undefined || this.currentScore < this.bestScore;
    if (isNewBest) {
      this.bestScore = this.currentScore;
    }

    this.scoreText.setVisible(false);
    this.scoreBox.setVisible(false);
    this.startButton.setVisible(true);
    this.startButtonHitZone.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, BUTTON_WIDTH, BUTTON_HEIGHT),
      Phaser.Geom.Rectangle.Contains,
    );
    this.layout();
    if (isNewBest) {
      globalThis.localStorage.setItem(
        BEST_SCORE_STORAGE_KEY,
        String(this.currentScore),
      );
    }
  }

  private unlockStartButton(): void {
    if (this.isStartButtonUnlocked) {
      return;
    }

    if (!this.startButtonPriceLock.itemClicked(this.starCounter)) {
      return;
    }

    this.isStartButtonUnlocked = true;
    globalThis.localStorage.setItem(START_BUTTON_UNLOCKED_STORAGE_KEY, "true");
    this.enableStartButton();
  }

  private enableStartButton(): void {
    this.startButtonPriceLock.hide();
    this.startButtonPriceLock.container.disableInteractive();
    this.startButtonHitZone.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, BUTTON_WIDTH, BUTTON_HEIGHT),
      Phaser.Geom.Rectangle.Contains,
    );
  }

  private readBestScore(): number | undefined {
    const storedScore = globalThis.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    if (storedScore === null) {
      return undefined;
    }

    const bestScore = Number(storedScore);
    if (
      !Number.isInteger(bestScore) ||
      bestScore < 1 ||
      bestScore > CARD_COUNT
    ) {
      return undefined;
    }

    return bestScore;
  }

  private highlightButton(): void {
    this.animateHover(1);
    this.scene.input.setDefaultCursor("pointer");
  }

  private resetButton(): void {
    this.animateHover(0);
    this.scene.input.setDefaultCursor("default");
  }

  private clearButtonHighlight(): void {
    this.scene.tweens.killTweensOf(this.hoverProgress);
    this.hoverProgress.value = 0;
    this.updateButtonAppearance();
    this.scene.input.setDefaultCursor("default");
  }

  private animateHover(target: number): void {
    this.scene.tweens.killTweensOf(this.hoverProgress);
    this.scene.tweens.add({
      targets: this.hoverProgress,
      value: target,
      duration: 180,
      ease: Phaser.Math.Easing.Cubic.Out,
      onUpdate: () => this.updateButtonAppearance(),
    });
  }

  private updateButtonAppearance(): void {
    const progress = this.hoverProgress.value;
    const backgroundColor = this.interpolateColor(0x00343b, 0x006571, progress);
    const glowColor = this.interpolateColor(0x006571, 0x14d8e5, progress);

    this.buttonBackground
      .clear()
      .fillStyle(backgroundColor)
      .fillRoundedRect(
        -BUTTON_WIDTH / 2,
        -BUTTON_HEIGHT / 2,
        BUTTON_WIDTH,
        BUTTON_HEIGHT,
        12,
      );
    this.buttonGlow.setTint(glowColor).setAlpha(0.45 + progress * 0.45);
  }

  private interpolateColor(
    start: number,
    end: number,
    progress: number,
  ): number {
    const channel = (shift: number): number => {
      const startValue = (start >> shift) & 0xff;
      const endValue = (end >> shift) & 0xff;
      return Math.round(startValue + (endValue - startValue) * progress);
    };

    return Phaser.Display.Color.GetColor(channel(16), channel(8), channel(0));
  }

  private createGlowTexture(): void {
    if (this.scene.textures.exists(BUTTON_GLOW_TEXTURE)) {
      return;
    }

    const padding = 36;
    const texture = this.scene.textures.createCanvas(
      BUTTON_GLOW_TEXTURE,
      BUTTON_WIDTH + padding * 2,
      BUTTON_HEIGHT + padding * 2,
    );
    if (!texture) {
      throw new Error("Unable to create the start button glow texture.");
    }

    const context = texture.getContext();
    context.shadowColor = "#ffffff";
    context.shadowBlur = 28;
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 0;
    context.fillStyle = "#ffffff";
    context.beginPath();
    context.roundRect(padding, padding, BUTTON_WIDTH, BUTTON_HEIGHT, 12);
    context.fill();
    texture.refresh();
  }
}
