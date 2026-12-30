import Phaser from "phaser";
import cardBackUrl from "../../assets/notFoundCardgame/images/card_not_found_back_starfolio.png";
import cardFrontUrl from "../../assets/notFoundCardgame/images/card_not_found_front_starfolio.png";
import defaultStarUrl from "../../assets/general/images/ifalei-star-starfolio.png";
import { StarCounter } from "../components/Generals/StarCounter";
import { NotFoundCardGame } from "../components/NotFoundCardGame/NotFoundCardGame";
import {
  NOT_FOUND_CARD_BACK_KEY,
  NOT_FOUND_CARD_FRONT_KEY,
} from "../components/NotFoundCardGame/NotFoundCard";

export class NotFoundCardGameScene extends Phaser.Scene {
  private cardGame!: NotFoundCardGame;
  private starCounter!: StarCounter;

  constructor() {
    super("NotFoundCardGameScene");
  }

  preload(): void {
    this.load.image(NOT_FOUND_CARD_BACK_KEY, cardBackUrl);
    this.load.image(NOT_FOUND_CARD_FRONT_KEY, cardFrontUrl);
    this.load.image("star_default", defaultStarUrl);
  }

  create(): void {
    this.starCounter = new StarCounter(this);
    this.cardGame = new NotFoundCardGame(this, this.starCounter);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layoutCardGame, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layoutCardGame, this);
    });
  }

  private layoutCardGame(): void {
    this.cardGame.layout();
  }
}
