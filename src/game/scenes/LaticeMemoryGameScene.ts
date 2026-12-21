import Phaser from "phaser";
import defaultStarUrl from "../../assets/general/images/ifalei-star-starfolio.png";
import boardUrl from "../../assets/latice/images/bg_board_latice.png";
import tileBackUrl from "../../assets/latice/images/back_of_tuille.png";
import dauphinBleuUrl from "../../assets/latice/images/dauphin_bleu.png";
import dauphinRoseUrl from "../../assets/latice/images/dauphin_rose.png";
import epeeBleuUrl from "../../assets/latice/images/epee_bleu.png";
import epeeJauneUrl from "../../assets/latice/images/epee_jaune.png";
import plumeJauneUrl from "../../assets/latice/images/plume_jaune.png";
import plumeRougeUrl from "../../assets/latice/images/plume_rouge.png";
import tortueBleuFonceUrl from "../../assets/latice/images/tortue_bleu_fonce.png";
import tortueVertUrl from "../../assets/latice/images/tortue_vert.png";
import { PriceLock } from "../components/Generals/PriceLock";
import { StarCounter } from "../components/Generals/StarCounter";
import { createGameText } from "../components/Generals/createGameText";
import {
  LATICE_BOARD_KEY,
  LATICE_TILE_FRONT_KEYS,
  LaticeMemoryGame,
} from "../components/LaticeMemoryGame/LaticeMemoryGame";
import { LATICE_TILE_BACK_KEY } from "../components/LaticeMemoryGame/LaticeMemoryCard";

const START_BUTTON_WIDTH = 230;
const START_BUTTON_HEIGHT = 72;
const START_BUTTON_PRICE = 5;
const START_BUTTON_STORAGE_KEY =
  "starfolio-latice-memory-start-button-unlocked";
const BEST_SCORE_STORAGE_KEY = "starfolio-latice-memory-best-score";
const SCORE_MIN_FONT_SIZE = 16;
const SCORE_MAX_FONT_SIZE = 28;
const SCORE_BOX_HORIZONTAL_PADDING = 10;
const SCORE_BOX_VERTICAL_PADDING = 8;

export class LaticeMemoryGameScene extends Phaser.Scene {
  private startButton!: Phaser.GameObjects.Container;
  private startButtonHitZone!: Phaser.GameObjects.Zone;
  private startButtonPriceLock!: PriceLock;
  private starCounter!: StarCounter;
  private memoryGame: LaticeMemoryGame | undefined;
  private scoreBox!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private scoreSummaryText!: Phaser.GameObjects.Text;
  private currentScore = 0;
  private lastScore: number | undefined;
  private bestScore: number | undefined;

  constructor() {
    super("LaticeMemoryGameScene");
  }

  preload(): void {
    this.load.image("star_default", defaultStarUrl);
    this.load.image(LATICE_BOARD_KEY, boardUrl);
    this.load.image(LATICE_TILE_BACK_KEY, tileBackUrl);
    const tileUrls = [
      dauphinBleuUrl,
      dauphinRoseUrl,
      epeeBleuUrl,
      epeeJauneUrl,
      plumeJauneUrl,
      plumeRougeUrl,
      tortueBleuFonceUrl,
      tortueVertUrl,
    ];
    LATICE_TILE_FRONT_KEYS.forEach((key, index) => {
      this.load.image(key, tileUrls[index]);
    });
  }

  create(): void {
    this.bestScore = this.readBestScore();
    this.scoreBox = this.add.graphics().setVisible(false);
    this.scoreText = createGameText(this, 0, 0, "Score\n0", {
      color: "#f5f5f5",
      fontSize: "24px",
      fontStyle: "bold",
      align: "center",
    })
      .setOrigin(0.5)
      .setVisible(false);
    this.scoreSummaryText = createGameText(this, 0, 0, "", {
      color: "#f5f5f5",
      fontSize: "22px",
      fontStyle: "bold",
      align: "center",
    })
      .setOrigin(0.5)
      .setVisible(false);

    this.starCounter = new StarCounter(this);

    const buttonBackground = this.add.graphics();
    buttonBackground
      .fillStyle(0x1e1e1e, 1)
      .fillRoundedRect(
        -START_BUTTON_WIDTH / 2,
        -START_BUTTON_HEIGHT / 2,
        START_BUTTON_WIDTH,
        START_BUTTON_HEIGHT,
        12,
      )
      .lineStyle(2, 0xf5f5f5, 1)
      .strokeRoundedRect(
        -START_BUTTON_WIDTH / 2,
        -START_BUTTON_HEIGHT / 2,
        START_BUTTON_WIDTH,
        START_BUTTON_HEIGHT,
        12,
      );
    const buttonText = createGameText(
      this,
      0,
      0,
      "Commencer",
      {
        color: "#f5f5f5",
        fontSize: "28px",
        fontStyle: "bold",
      },
    ).setOrigin(0.5);

    this.startButton = this.add.container(0, 0, [
      buttonBackground,
      buttonText,
    ]);
    this.startButton.setSize(START_BUTTON_WIDTH, START_BUTTON_HEIGHT);
    this.startButtonHitZone = this.add.zone(
      0,
      0,
      START_BUTTON_WIDTH,
      START_BUTTON_HEIGHT,
    );
    this.startButtonHitZone.on("pointerdown", this.startGame, this);
    this.startButtonPriceLock = PriceLock.lock(
      this,
      this.startButton,
      START_BUTTON_PRICE,
      START_BUTTON_STORAGE_KEY,
    );
    this.startButtonPriceLock.container.on(
      "pointerdown",
      this.unlockStartButton,
      this,
    );
    this.startButtonPriceLock.container.on("pointerover", () => {
      this.startButtonPriceLock.showPriceTooltip(
        this.starCounter,
        this.cameras.main.width - 24,
      );
      this.input.setDefaultCursor("pointer");
    });
    this.startButtonPriceLock.container.on("pointerout", () => {
      this.startButtonPriceLock.hidePriceTooltip();
      this.input.setDefaultCursor("default");
    });

    if (this.startButtonPriceLock.isUnlocked) {
      this.enableStartButton();
    }

    this.layoutStartButton();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layoutScene, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layoutScene, this);
      this.memoryGame?.destroy();
    });
  }

  private unlockStartButton(): void {
    if (this.startButtonPriceLock.itemClicked(this.starCounter)) {
      this.enableStartButton();
    }
  }

  private enableStartButton(): void {
    this.startButtonHitZone
      .setInteractive(
        new Phaser.Geom.Rectangle(
          0,
          0,
          START_BUTTON_WIDTH,
          START_BUTTON_HEIGHT,
        ),
        Phaser.Geom.Rectangle.Contains,
      )
      .setPosition(this.startButton.x, this.startButton.y);
  }

  private startGame(): void {
    if (this.memoryGame) {
      return;
    }

    this.startButton.setVisible(false);
    this.startButtonHitZone.disableInteractive();
    this.currentScore = 0;
    this.scoreSummaryText.setVisible(false);
    this.scoreText.setText("Score\n0").setVisible(true);
    this.scoreBox.setVisible(true);
    this.starCounter.setVisible(false);
    this.layoutScoreBox();
    this.memoryGame = new LaticeMemoryGame(
      this,
      (score) => this.completeGame(score),
      () => this.updateScore(),
    );
  }

  private layoutStartButton(): void {
    const { width, height } = this.scale;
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
    } else {
      this.scoreSummaryText.setVisible(false);
    }

    const buttonY = hasScoreSummary
      ? height / 2 + this.scoreSummaryText.height / 2 + 12
      : height / 2;
    this.startButton.setPosition(width / 2, buttonY);
    this.startButtonHitZone.setPosition(width / 2, buttonY);
    this.startButtonPriceLock.layout();
  }

  private layoutScene(): void {
    if (this.memoryGame) {
      this.memoryGame.layout();
      this.layoutScoreBox();
    } else {
      this.layoutStartButton();
    }
  }

  private updateScore(): void {
    this.currentScore += 1;
    this.scoreText.setText(`Score\n${this.currentScore}`);
    this.layoutScoreBox();
  }

  private completeGame(score: number): void {
    this.memoryGame?.destroy();
    this.memoryGame = undefined;
    this.currentScore = score;
    this.lastScore = score;
    const isNewBest =
      this.bestScore === undefined || score < this.bestScore;
    if (isNewBest) {
      this.bestScore = score;
      globalThis.localStorage.setItem(
        BEST_SCORE_STORAGE_KEY,
        String(score),
      );
    }

    this.scoreText.setVisible(false);
    this.scoreBox.setVisible(false);
    this.starCounter.setVisible(true);
    this.startButton.setVisible(true);
    this.enableStartButton();
    this.layoutStartButton();
  }

  private layoutScoreBox(): void {
    const { width, height } = this.scale;
    const shortestSide = Math.min(width, height);
    const fontSize = Phaser.Math.Clamp(
      shortestSide * 0.035,
      SCORE_MIN_FONT_SIZE,
      SCORE_MAX_FONT_SIZE,
    );
    this.scoreText.setFontSize(fontSize);

    const boxWidth =
      this.scoreText.width + SCORE_BOX_HORIZONTAL_PADDING * 2;
    const boxHeight =
      this.scoreText.height + SCORE_BOX_VERTICAL_PADDING * 2;
    const padding = Math.max(12, Math.min(32, shortestSide * 0.04));
    const boxLeft = width - padding - boxWidth;
    const boxTop = padding;

    this.scoreBox
      .clear()
      .fillStyle(0x808080, 0.35)
      .fillRoundedRect(
        boxLeft - 5,
        boxTop - 5,
        boxWidth + 10,
        boxHeight + 10,
        13,
      )
      .fillStyle(0x1e1e1e, 1)
      .fillRoundedRect(boxLeft, boxTop, boxWidth, boxHeight, 8)
      .lineStyle(1, 0xf5f5f5, 0.65)
      .strokeRoundedRect(boxLeft, boxTop, boxWidth, boxHeight, 8);
    this.scoreText.setPosition(
      boxLeft + boxWidth / 2,
      boxTop + boxHeight / 2,
    );
  }

  private readBestScore(): number | undefined {
    const storedScore = globalThis.localStorage.getItem(
      BEST_SCORE_STORAGE_KEY,
    );
    if (storedScore === null) {
      return undefined;
    }

    const bestScore = Number(storedScore);
    if (!Number.isInteger(bestScore) || bestScore < 16) {
      return undefined;
    }

    return bestScore;
  }
}
