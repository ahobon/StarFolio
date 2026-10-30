import Phaser from "phaser";
import { gameConfig } from "./GameConfig";

export function createGame(parent: HTMLElement): Phaser.Game {
  parent.classList.add("game-page");

  return new Phaser.Game({
    ...gameConfig,
    parent,
  });
}