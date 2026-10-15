import Phaser from "phaser";
import galaxyBackgroundUrl from "../../assets/backgrounds/ifalei_bg_starfolio.png";
import planetCyanUrl from "../../assets/planets/ifalei_planette_starfolio.png";
import backgroundMusicUrl from "../../assets/sounds/The_Beast_In_You_main_theme.mp3";
import defaultStarUrl from "../../assets/stars/ifalei_etoile_starfolio.png";

const PLANET_SCALE = 0.25;
const STAR_SCALE = 0.08;

export class GalacticHomeScene extends Phaser.Scene {
  private galaxyBackground!: Phaser.GameObjects.Image;
  private planets: Phaser.GameObjects.Image[] = [];

  constructor() {
    super("GalacticHomeScene");
  }

  preload(): void {
    this.load.image("galaxy_bg", galaxyBackgroundUrl);
    this.load.image("star_default", defaultStarUrl);
    this.load.image("planet_cyan", planetCyanUrl);
    this.load.audio("background_music", backgroundMusicUrl);
  }

  create(): void {
    const { width, height } = this.cameras.main;
    this.galaxyBackground = this.add
      .image(width / 2, height / 2, "galaxy_bg")
      .setOrigin(0.5);

    const backgroundScale = Math.max(
      width / this.galaxyBackground.width,
      height / this.galaxyBackground.height,
    );
    this.galaxyBackground.setScale(backgroundScale);

    this.sound.add("background_music", { loop: true, volume: 0.5 }).play();

    const planetCyan = this.add
      .image(200, 200, "planet_cyan")
      .setScale(PLANET_SCALE);
    const planetBlue = this.add
      .image(500, 300, "planet_cyan")
      .setScale(PLANET_SCALE);
    this.planets = [planetCyan, planetBlue];

    const stars: Phaser.GameObjects.Image[] = [];
    this.time.addEvent({
      delay: 10000,
      callback: () => {
        const randomX = Math.random() * width;
        const randomY = Math.random() * height;
        const star = this.add
          .image(randomX, randomY, "star_default")
          .setScale(STAR_SCALE)
          .setInteractive();

        star.on("pointerdown", () => {
          star.destroy();
          stars.splice(stars.indexOf(star), 1);
        });

        stars.push(star);
      },
      loop: true,
    });

    this.planets.forEach((planet) => {
      planet.setInteractive();
      planet.on("pointerover", () => {
        planet.setScale(PLANET_SCALE * 1.2);
      });
      planet.on("pointerout", () => {
        planet.setScale(PLANET_SCALE);
      });
    });
  }

  update(_time: number, delta: number): void {
    const default_speed = (0.06 * delta) / 1000;
    this.galaxyBackground.rotation -= default_speed;
    // faire tourner les planètes autour du centre de l'écran sans anti_horaire
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;
    const rotationSpeed = default_speed * 1.5; // Adjust the speed of rotation for planets
    this.planets.forEach((planet) => {
      const offsetX = planet.x - centerX;
      const offsetY = planet.y - centerY;
      const radius = Math.hypot(offsetX, offsetY);
      const angle = Math.atan2(offsetY, offsetX) - rotationSpeed;

      planet.setPosition(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius,
      );
    });
  }
}