import Phaser from "phaser";

import galaxyBackgroundUrl from "../../assets/backgrounds/ifalei_bg_starfolio.png";
import backgroundMusicUrl from "../../assets/sounds/The_Beast_In_You_main_theme.mp3";
import defaultStarUrl from "../../assets/stars/ifalei_etoile_starfolio.png";

import musicOFFUrl from "../../assets/audio/starFolioMusicOFF.png";
import musicONUrl from "../../assets/audio/starFolioMusicON.png";

import { Galaxy } from "../../backend/models/Galaxy";
import { ProjectSmallDetails } from "./ProjectSmallDetails";
import { CountingStars } from "./CountingStars";
import { PriceLock } from "./PriceLock";

const PLANET_SCALE = 0.25;
const STAR_SCALE = 0.08;
const SCREEN_PADDING = 20

export class GalacticHomeScene extends Phaser.Scene {
  private galaxyBackground!: Phaser.GameObjects.Image;
  private planets: Phaser.GameObjects.Image[] = [];
  private detailsPanel!: ProjectSmallDetails;
  private readonly galaxy = new Galaxy();
  private starCounter! : CountingStars;
  private audioButton! : Phaser.GameObjects.Image;
  private audioState : boolean = false;
  private backgroundMusic! : Phaser.Sound.BaseSound;
  private musicLocker! : PriceLock;

  constructor() {
    super("GalacticHomeScene");
    this.galaxy.initPlanets();
  }

  private is_point_over(pointer: Phaser.Input.Pointer, image: Phaser.GameObjects.Image) {
    const distance = Phaser.Math.Distance.Between(
            pointer.worldX,
            pointer.worldY,
            image.x,
            image.y
        );
    return distance <= image.displayWidth / 2
  }

  preload(): void {
    for (const planet of this.galaxy.getPlanets()) {
      const planetImageName =`${planet.getProjectName().replace(/[\s-]/g, "_")}_planet`;
      const imagePath =`/planets/${planet.getImageName()}`;

      this.load.image(planetImageName, imagePath);
    }

    this.load.image("galaxy_bg", galaxyBackgroundUrl);
    this.load.image("star_default", defaultStarUrl);

    this.load.image("musicOFF", musicOFFUrl);
    this.load.image("musicON", musicONUrl);

    this.load.audio("background_music", backgroundMusicUrl);
  }

  create(): void {
    const { width, height } = this.cameras.main;

    this.detailsPanel = new ProjectSmallDetails(this);
    this.starCounter = new CountingStars(this);

    this.galaxyBackground = this.add.image(
        width / 2,
        height / 2,
        "galaxy_bg"
      )
      .setOrigin(0.5);

    const backgroundScale = Math.max(
      width / this.galaxyBackground.width,
      height / this.galaxyBackground.height
    );

    this.galaxyBackground.setScale(backgroundScale);

    // MUSIQUE //
    this.backgroundMusic = this.sound.add(
        "background_music",
        {
          loop: true,
          volume: 0.5,
        }
      )
    this.backgroundMusic.play();
    this.backgroundMusic.pause();

    this.audioButton = this.add.image(
      width - 40,
      this.starCounter.getHeight() + 30,
      "musicOFF"
    )
    .setScale(0.25)
    .setInteractive()
    .setDepth(500);

    this.audioButton.on("pointerdown", () => {
      if (this.audioState) {
        this.audioButton.setTexture("musicOFF");
        this.backgroundMusic.pause();
      } else {
        this.audioButton.setTexture("musicON");
        this.backgroundMusic.resume();
      }
      this.audioState = !this.audioState
    });
    this.musicLocker = PriceLock.lock(this, this.audioButton, 5);
    this.musicLocker.container.on("pointerdown", () => {
      this.musicLocker.itemClicked(this.starCounter);
    })
    this.musicLocker.container.on("pointerover", () => {
      this.musicLocker.showPriceShow(this.starCounter, width-SCREEN_PADDING);
    })
    this.musicLocker.container.on("pointerout", () => {
      this.musicLocker.hidePriceShow();
    })

    // PLANET //
    for (const planet of this.galaxy.getPlanets()) {
      const angle = Phaser.Math.DegToRad(
        ((planet.getStartingAngle() % 360) + 360) % 360
      );

      const x = width / 2 + planet.getDistance() * Math.cos(angle);

      const y = height / 2 + planet.getDistance() * Math.sin(angle);

      const planetImage = this.add.image(
          x,
          y,
          `${planet
            .getProjectName()
            .replace(/[\s-]/g, "_")}_planet`
        )
        .setScale(PLANET_SCALE);

      planetImage.setData("name", planet.getProjectName())
        .setData("description", planet.getProjectDescription())
        .setData("route", planet.getPageWay());

      this.planets.push(planetImage);
      planetImage.setInteractive()
      .on("pointerdown", () => {
        window.location.href = planet.getPageWay();
      });
    };

    const stars: Phaser.GameObjects.Image[] = [];

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      this.planets.forEach(
      (planet) => {
        if(this.is_point_over(pointer, planet)){
          planet.setScale(PLANET_SCALE * 1.2);

          const { PSDX, PSDY } = this.detailsPanel.calculatePSDPosition(
            planet,
            width - SCREEN_PADDING,
            SCREEN_PADDING,
            height - SCREEN_PADDING
          );

          this.detailsPanel.show(
              PSDX,
              PSDY,
              planet.getData("name"),
              planet.getData("description")
          );
        }else{
          if (planet.scale != PLANET_SCALE){
          planet.setScale(PLANET_SCALE);
          this.detailsPanel.hide();
        }}
      })
    })

    this.time.addEvent({
      delay: 5000,
      callback: () => {
        const [randomX, randomY] = this.getValideRandomPosition([this.starCounter.getCovergage(), this.musicLocker.getCovergage()]);

        const star = this.add.image(
            randomX,
            randomY,
            "star_default"
          )
          .setScale(STAR_SCALE)
          .setInteractive();

        star.on("pointerdown", () => {
            this.starCounter.starClicked();
            star.destroy();
            stars.splice(
              stars.indexOf(star),
              1
            );
          },
        );
        stars.push(star);
      },
      loop: true,
    });

  }

  private getValideRandomPosition(coverages: [number, number, number, number][]): [number, y : number]{
    const { width, height } = this.cameras.main;
    let valide = false;
    let randomX: number = 0;
    let randomY: number = 0;
    while (!valide) {
      randomX = (Math.random() * (width - (SCREEN_PADDING * 4))) + (SCREEN_PADDING * 2);
      randomY = (Math.random() * (height - (SCREEN_PADDING * 4))) + (SCREEN_PADDING * 2);
      valide = true;
      for (const coverage of coverages){
        if ( valide && (randomX >= coverage[0] && randomX <= coverage[1] && randomY >= coverage[2] && randomY <= coverage[3])){
          valide = false;
        }
      }
    }
    return [randomX, randomY];
  }

  update(
    _time: number,
    delta: number
  ): void {
    const defaultSpeed = (0.06 * delta) / 2000;

    this.galaxyBackground.rotation -= defaultSpeed;

    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;

    const rotationSpeed = Phaser.Math.RadToDeg(defaultSpeed * 1.5);

    this.planets.forEach(
      (planet) => {
        const offsetX = planet.x - centerX;
        const offsetY = planet.y - centerY;

        const radius = Math.hypot(
          offsetX,
          offsetY
        );

        const angle = Phaser.Math.DegToRad(
            Phaser.Math.RadToDeg(Math.atan2(offsetY, offsetX)) - rotationSpeed
          );

        planet.setPosition(
          centerX + Math.cos(angle) * radius,
          centerY + Math.sin(angle) * radius
        );
      }
    );
  }
}