import Phaser from "phaser";

export function createGameText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string | string[],
  style: Phaser.Types.GameObjects.Text.TextStyle = {},
): Phaser.GameObjects.Text {
  return scene.add.text(x, y, text, {
    fontFamily: "system-ui, sans-serif",
    ...style,
    resolution: window.devicePixelRatio || 1,
  });
}
