import Phaser from "phaser";
import { LaticeMemoryCard } from "./LaticeMemoryCard";

export const LATICE_BOARD_KEY = "latice-board";
export const LATICE_TILE_FRONT_KEYS = [
  "latice-tile-dauphin-bleu",
  "latice-tile-dauphin-rose",
  "latice-tile-epee-bleu",
  "latice-tile-epee-jaune",
  "latice-tile-plume-jaune",
  "latice-tile-plume-rouge",
  "latice-tile-tortue-bleu-fonce",
  "latice-tile-tortue-vert",
] as const;

const TILE_POSITIONS = [
  [1, 1],
  [3, 1],
  [5, 1],
  [7, 1],
  [1, 3],
  [3, 3],
  [5, 3],
  [7, 3],
  [1, 5],
  [3, 5],
  [5, 5],
  [7, 5],
  [1, 7],
  [3, 7],
  [5, 7],
  [7, 7],
] as const;
const BOARD_COLUMNS = 9;
const BOARD_SIZE_RATIO = 1.125;
const MATCH_DELAY = 650;
const CARD_STAGGER_DELAY = 35;

export class LaticeMemoryGame {
  private readonly scene: Phaser.Scene;
  private readonly boardImage: Phaser.GameObjects.Image;
  private readonly cards: LaticeMemoryCard[];
  private readonly onWin: (score: number) => void;
  private readonly onReveal: () => void;
  private firstCard: LaticeMemoryCard | undefined;
  private isResolving = false;
  private isAnimating = false;
  private matchedPairs = 0;
  private currentScore = 0;

  constructor(
    scene: Phaser.Scene,
    onWin: (score: number) => void,
    onReveal: () => void,
  ) {
    this.scene = scene;
    this.onWin = onWin;
    this.onReveal = onReveal;
    this.boardImage = scene.add.image(0, 0, LATICE_BOARD_KEY);
    const values = [...Array.from({ length: 8 }, (_, index) => index), ...Array.from({ length: 8 }, (_, index) => index)];
    this.cards = this.shuffle(values).map(
      (value) =>
        new LaticeMemoryCard(
          scene,
          value,
          LATICE_TILE_FRONT_KEYS[value],
          this.handleCardSelected.bind(this),
        ),
    );
    this.layout();
    this.playEntrance();
  }

  layout(): void {
    const { width, height } = this.scene.scale;
    const boardSize = Math.min(width, height * BOARD_SIZE_RATIO);
    const boardLeft = (width - boardSize) / 2;
    const boardTop = (height - boardSize) / 2;
    const tileSize = boardSize / BOARD_COLUMNS;

    this.boardImage
      .setPosition(width / 2, height / 2)
      .setDisplaySize(boardSize, boardSize);

    this.cards.forEach((card, index) => {
      const [column, row] = TILE_POSITIONS[index];
      card.layout(
        boardLeft + (column + 0.5) * tileSize,
        boardTop + (row + 0.5) * tileSize,
        tileSize,
      );
    });
  }

  destroy(): void {
    this.cards.forEach((card) => card.destroy());
    this.boardImage.destroy();
  }

  private handleCardSelected(card: LaticeMemoryCard): void {
    if (
      this.isAnimating ||
      this.isResolving ||
      card.matched ||
      card === this.firstCard
    ) {
      return;
    }

    card.reveal(() => {
      this.currentScore += 1;
      this.onReveal();
      if (!this.firstCard) {
        this.firstCard = card;
        return;
      }

      this.isResolving = true;
      const previousCard = this.firstCard;
      if (previousCard.value === card.value) {
        previousCard.markMatched();
        card.markMatched();
        this.firstCard = undefined;
        this.isResolving = false;
        this.matchedPairs += 1;
        if (this.matchedPairs === LATICE_TILE_FRONT_KEYS.length) {
          this.playExit();
        }
        return;
      }

      this.scene.time.delayedCall(MATCH_DELAY, () => {
        previousCard.hide(() => {
          card.hide(() => {
            this.firstCard = undefined;
            this.isResolving = false;
          });
        });
      });
    });
  }

  private playEntrance(): void {
    this.isAnimating = true;
    const { width, height } = this.scene.scale;
    const bottomX = width / 2;
    const bottomY = height;
    let completedCards = 0;

    this.boardImage.setAlpha(0);
    this.scene.tweens.add({
      targets: this.boardImage,
      alpha: 1,
      duration: 300,
      ease: Phaser.Math.Easing.Cubic.Out,
    });

    this.cards.forEach((card, index) => {
      card.animateEntrance(
        bottomX,
        bottomY,
        index * CARD_STAGGER_DELAY,
        () => {
          completedCards += 1;
          if (completedCards === this.cards.length) {
            this.isAnimating = false;
          }
        },
      );
    });
  }

  private playExit(): void {
    this.isAnimating = true;
    const { width, height } = this.scene.scale;
    const bottomX = width / 2;
    const bottomY = height;
    let completedCards = 0;
    let boardFadeComplete = false;

    const finishExit = (): void => {
      if (boardFadeComplete && completedCards === this.cards.length) {
        this.onWin(this.currentScore);
      }
    };

    this.scene.tweens.add({
      targets: this.boardImage,
      alpha: 0,
      duration: 300,
      ease: Phaser.Math.Easing.Cubic.In,
      onComplete: () => {
        boardFadeComplete = true;
        finishExit();
      },
    });

    this.cards.forEach((card, index) => {
      card.animateExit(
        bottomX,
        bottomY,
        index * CARD_STAGGER_DELAY,
        () => {
          completedCards += 1;
          finishExit();
        },
      );
    });
  }

  private shuffle(values: number[]): number[] {
    for (let index = values.length - 1; index > 0; index -= 1) {
      const randomIndex = Phaser.Math.Between(0, index);
      [values[index], values[randomIndex]] = [
        values[randomIndex],
        values[index],
      ];
    }
    return values;
  }
}
