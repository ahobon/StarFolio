import Phaser from "phaser";
import { gameConfig } from "./GameConfig";

export function createGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    ...gameConfig,
    parent,
  });
}