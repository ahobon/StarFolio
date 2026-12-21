import Phaser from "phaser";

import galaxyBackgroundUrl from "../../assets/galacticHome/images/ifalei-galaxy-background.png";
import backgroundMusicUrl from "../../assets/galacticHome/audio/the-beast-in-you-main-theme.mp3";
import defaultStarUrl from "../../assets/general/images/ifalei-star-starfolio.png";

import musicOFFUrl from "../../assets/galacticHome/images/starfolio-music-off.png";
import musicONUrl from "../../assets/galacticHome/images/starfolio-music-on.png";

import { Galaxy } from "../../models/Galaxy";
import { ProjectDetailsPanel } from "../components/GalacticHome/ProjectDetailsPanel";
import { StarCounter } from "../components/Generals/StarCounter";
import { MenuBar } from "../components/GalacticHome/MenuBar";
import { PriceLock } from "../components/Generals/PriceLock";

const SCREEN_PADDING_RATIO = 0.03;
const MIN_STAR_SIZE = 30;
const STAR_COVERAGE_GAP = 5;
const MIN_PLANET_SIZE = 40;
const BASE_PLANET_SIZE = 120;
const BASE_VIEWPORT_WIDTH = 1280;
const BASE_VIEWPORT_HEIGHT = 720;
const PLANET_ASPECT_RATIO_THRESHOLD = 1.8;
const MUSIC_UNLOCKED_STORAGE_KEY = "starfolio-galactic-home-music-unlocked";

export class GalacticHomeScene extends Phaser.Scene {
  private galaxyBackground!: Phaser.GameObjects.Image;
  private planets: Phaser.GameObjects.Image[] = [];
  private detailsPanel!: ProjectDetailsPanel;
  private readonly galaxy = new Galaxy();
  private starCounter! : StarCounter;
  private menuBar! : MenuBar;
  private audioButton! : Phaser.GameObjects.Image;
  private audioState : boolean = false;
  private backgroundMusic! : Phaser.Sound.BaseSound;
  private musicLocker! : PriceLock;

  constructor() {
    super("GalacticHomeScene");
    this.galaxy.initPlanets();
  }

  private isPointOver(pointer: Phaser.Input.Pointer, image: Phaser.GameObjects.Image) {
    const distance = Phaser.Math.Distance.Between(
            pointer.worldX,
            pointer.worldY,
            image.x,
            image.y
        );
    return distance <= image.displayWidth / 2
  }

  private getScreenPadding(): number {
    const { width, height } = this.cameras.main;
    return Math.min(width, height) * SCREEN_PADDING_RATIO;
  }

  private layoutGalaxyBackground(): void {
    const { width, height } = this.cameras.main;
    const smallestBackgroundDimension = Math.min(
      this.galaxyBackground.width,
      this.galaxyBackground.height
    );
    const screenDiagonal = Math.hypot(width, height);
    const backgroundScale = screenDiagonal / smallestBackgroundDimension;

    this.galaxyBackground
      .setPosition(width / 2, height / 2)
      .setScale(backgroundScale);
  }

  private getMusicButtonSize(): number {
    const { width, height } = this.cameras.main;
    const screenScale = Math.sqrt((width / 1280) * (height / 720));
    return Phaser.Math.Clamp(72 * screenScale, 44, 104);
  }

  private getStarSize(): number {
    const { width, height } = this.cameras.main;
    return Math.max(MIN_STAR_SIZE, Math.min(width, height) / 18);
  }

  private getStarSpawnCoverages(): [number, number, number, number][] {
    const padding = this.getStarSize() / 2 + STAR_COVERAGE_GAP;
    const objectCoverages = [
      this.starCounter.getCoverage(),
      this.menuBar.getCoverage(),
      this.musicLocker.getCoverage(),
    ];

    return objectCoverages.map(([left, right, top, bottom]) => [
      left - padding,
      right + padding,
      top - padding,
      bottom + padding,
    ]);
  }

  private layoutMusicButton(): void {
    const { width, height } = this.cameras.main;
    const buttonSize = this.getMusicButtonSize();
    const buttonGap = Math.min(width, height) * 0.01;
    const rightPadding = width * SCREEN_PADDING_RATIO * 0.5;

    this.audioButton
      .setDisplaySize(buttonSize, buttonSize)
      .setPosition(
        width - rightPadding - buttonSize / 2,
        this.starCounter.getHeight() + buttonGap + buttonSize / 2
      );
    this.musicLocker.layout();
  }

  preload(): void {
    for (const planet of this.galaxy.getPlanets()) {
      const planetImageName =`${planet.getProjectName().replace(/[\s-]/g, "_")}_planet`;
      const imagePath = `${import.meta.env.BASE_URL}planets/${planet.getImageName()}`;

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

    this.detailsPanel = new ProjectDetailsPanel(this);
    this.starCounter = new StarCounter(this);

    this.galaxyBackground = this.add.image(
        width / 2,
        height / 2,
        "galaxy_bg"
      )
      .setOrigin(0.5);

    this.layoutGalaxyBackground();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layoutGalaxyBackground, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layoutGalaxyBackground, this);
    });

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

    const musicButtonSize = this.getMusicButtonSize();
    this.audioButton = this.add.image(width, 0, "musicOFF")
    .setDisplaySize(musicButtonSize, musicButtonSize)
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
    this.musicLocker = PriceLock.lock(
      this,
      this.audioButton,
      5,
      MUSIC_UNLOCKED_STORAGE_KEY,
    );
    this.layoutMusicButton();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layoutMusicButton, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layoutMusicButton, this);
    });
    this.musicLocker.container.on("pointerdown", () => {
      this.musicLocker.itemClicked(this.starCounter);
    })
    this.musicLocker.container.on("pointerover", () => {
      this.musicLocker.showPriceTooltip(
        this.starCounter,
        this.cameras.main.width - this.getScreenPadding()
      );
    })
    this.musicLocker.container.on("pointerout", () => {
      this.musicLocker.hidePriceTooltip();
    })

    // PLANET //
    const getPlanetLayoutScale = (): number => {
      const { width: screenWidth, height: screenHeight } = this.cameras.main;
      const aspectRatio =
        Math.max(screenWidth, screenHeight) / Math.min(screenWidth, screenHeight);
      return Math.max(1, aspectRatio / PLANET_ASPECT_RATIO_THRESHOLD);
    };
    const getPlanetSize = (): number => {
      const { width: screenWidth, height: screenHeight } = this.cameras.main;
      const viewportScale = Math.sqrt(
        (screenWidth * screenHeight) /
          (BASE_VIEWPORT_WIDTH * BASE_VIEWPORT_HEIGHT)
      );
      return Math.max(MIN_PLANET_SIZE, BASE_PLANET_SIZE * viewportScale);
    };

    for (const planet of this.galaxy.getPlanets()) {
      const angle = Phaser.Math.DegToRad(
        ((planet.getStartingAngle() % 360) + 360) % 360
      );

      const orbitRadius =
        planet.getOrbitPercentage() *
        (Math.min(width, height) / 200) *
        getPlanetLayoutScale();
      const x = width / 2 + orbitRadius * Math.cos(angle);

      const y = height / 2 + orbitRadius * Math.sin(angle);

      const planetImage = this.add.image(
          x,
          y,
          `${planet
            .getProjectName()
            .replace(/[\s-]/g, "_")}_planet`
        );
      planetImage.setScale(getPlanetSize() / planetImage.width);

      planetImage.setData("name", planet.getProjectName())
        .setData("description", planet.getProjectDescription())
        .setData("route", planet.getRoute())
        .setData("orbitPercentage", planet.getOrbitPercentage());

      this.planets.push(planetImage);
      planetImage.setInteractive()
      .on("pointerdown", () => {
        window.location.href = `${import.meta.env.BASE_URL}#${planet.getRoute()}`;
      });
    };

    this.menuBar = new MenuBar(
      this.planets,
      this,
      0,
      0
    );

    const stars: Phaser.GameObjects.Image[] = [];
    let previousWidth = width;
    let previousHeight = height;

    const resizeObjects = (): void => {
      const { width: currentWidth, height: currentHeight } = this.cameras.main;
      const previousCenterX = previousWidth / 2;
      const previousCenterY = previousHeight / 2;
      const currentCenterX = currentWidth / 2;
      const currentCenterY = currentHeight / 2;
      const currentViewportSize = Math.min(currentWidth, currentHeight);
      const coverages = this.getStarSpawnCoverages();

      this.planets.forEach((planet) => {
        const offsetX = planet.x - previousCenterX;
        const offsetY = planet.y - previousCenterY;
        const angle = Math.atan2(offsetY, offsetX);
        const orbitPercentage: number = planet.getData("orbitPercentage");
        const orbitRadius =
          orbitPercentage *
          (currentViewportSize / 200) *
          getPlanetLayoutScale();

        planet
          .setPosition(
            currentCenterX + Math.cos(angle) * orbitRadius,
            currentCenterY + Math.sin(angle) * orbitRadius
          )
          .setScale(getPlanetSize() / planet.width);
      });

      for (let index = stars.length - 1; index >= 0; index--) {
        const star = stars[index];
        const x = (star.x / previousWidth) * currentWidth;
        const y = (star.y / previousHeight) * currentHeight;
        const position = this.isPositionAvailable(x, y, coverages)
          ? [x, y] as [number, number]
          : this.getValidRandomPosition(coverages);

        if (!position) {
          star.destroy();
          stars.splice(index, 1);
          continue;
        }

        star
          .setPosition(position[0], position[1])
          .setScale(this.getStarSize() / star.width);
      }

      previousWidth = currentWidth;
      previousHeight = currentHeight;
      this.detailsPanel.hide();
    };

    this.scale.on(Phaser.Scale.Events.RESIZE, resizeObjects);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, resizeObjects);
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      this.planets.forEach(
      (planet) => {
        if(this.isPointOver(pointer, planet)){
          planet.setScale((getPlanetSize() / planet.width) * 1.2);

          const { width: currentWidth, height: currentHeight } = this.cameras.main;
          const currentPadding = this.getScreenPadding();
          const { PSDX, PSDY } = this.detailsPanel.calculatePSDPosition(
            planet,
            planet.getData("name"),
            planet.getData("description"),
            currentPadding,
            currentWidth - currentPadding,
            currentPadding,
            currentHeight - currentPadding
          );

          this.detailsPanel.show(PSDX, PSDY);
        }else{
          const planetScale = getPlanetSize() / planet.width;
          if (planet.scale !== planetScale) {
            planet.setScale(planetScale);
            this.detailsPanel.hide();
          }
        }
      })
    })

    this.time.addEvent({
      delay: 5000,
      callback: () => {
        const position = this.getValidRandomPosition(
          this.getStarSpawnCoverages()
        );
        if (!position) {
          return;
        }
        const [randomX, randomY] = position;

        const star = this.add.image(
            randomX,
            randomY,
            "star_default"
          )
          .setInteractive();
        star.setScale(this.getStarSize() / star.width);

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

  private isPositionAvailable(
    x: number,
    y: number,
    coverages: [number, number, number, number][]
  ): boolean {
    return coverages.every(
      ([left, right, top, bottom]) =>
        x < left || x > right || y < top || y > bottom
    );
  }

  private getValidRandomPosition(
    coverages: [number, number, number, number][]
  ): [number, number] | undefined {
    const { width, height } = this.cameras.main;
    const screenPadding = this.getScreenPadding();

    for (let attempt = 0; attempt < 100; attempt++) {
      const x = Math.random() * (width - screenPadding * 4) + screenPadding * 2;
      const y = Math.random() * (height - screenPadding * 4) + screenPadding * 2;
      if (this.isPositionAvailable(x, y, coverages)) {
        return [x, y];
      }
    }

    const step = Math.max(10, screenPadding);
    for (let y = screenPadding * 2; y <= height - screenPadding * 2; y += step) {
      for (let x = screenPadding * 2; x <= width - screenPadding * 2; x += step) {
        if (this.isPositionAvailable(x, y, coverages)) {
          return [x, y];
        }
      }
    }

    return undefined;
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