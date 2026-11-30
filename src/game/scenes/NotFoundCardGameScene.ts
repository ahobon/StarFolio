import Phaser from "phaser";

export class NotFoundCardGameScene extends Phaser.Scene {
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super("NotFoundCardGameScene");
  }

  create(): void {
    this.message = this.add
      .text(0, 0, "ça fonctionne", {
        color: "#14d8e5",
        fontFamily: "system-ui, sans-serif",
        fontSize: "32px",
      })
      .setOrigin(0.5);

    this.layoutMessage();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layoutMessage, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layoutMessage, this);
    });
  }

  private layoutMessage(): void {
    this.message.setPosition(this.scale.width / 2, this.scale.height / 2);
  }
}
