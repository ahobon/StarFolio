import Phaser from "phaser";
import { createGameText } from "../Generals/createGameText";

export class ProjectDetailsPanel {
    private readonly scene: Phaser.Scene;

    private readonly container: Phaser.GameObjects.Container;

    private readonly backgroundShadow: Phaser.GameObjects.Rectangle;
    private readonly backgroundBorder: Phaser.GameObjects.Rectangle;
    private readonly backgroundContent: Phaser.GameObjects.Rectangle;

    private readonly titleText: Phaser.GameObjects.Text;
    private readonly descriptionText: Phaser.GameObjects.Text;

    private readonly padding = 15;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        
        this.backgroundShadow = this.scene.add.rectangle(
            0,
            0,
            200,
            100,
            0x000000,
            0.65
        );

        this.backgroundBorder = this.scene.add.rectangle(
            0,
            0,
            190,
            90,
            0xe2f0ff,
            1
        );

        this.backgroundContent = this.scene.add.rectangle(
            0,
            0,
            180,
            80,
            0x001005,
            1
        );

        this.titleText = createGameText(
            this.scene,
            0,
            0,
            "",
            {
                fontSize: "24px",
                color: "#E2F0FF",
                fontStyle: "bold"
            }
        );

        this.descriptionText = createGameText(
            this.scene,
            0,
            0,
            "",
            {
                fontSize: "16px",
                color: "#E2F0FF",
                fontStyle: "600"
            }
        );

        this.container = this.scene.add.container(0, 0, [
            this.backgroundShadow,
            this.backgroundBorder,
            this.backgroundContent,
            this.titleText,
            this.descriptionText
        ]);

        this.container.setDepth(1000);

        this.hide();
    }

    private  setTitleText(title: string): void {
        this.titleText.setText(title);
    }
    private setDescriptionText(description: string): void {
        this.descriptionText.setText(description);
    }
    public getWidth(): number {
        return this.container.width;
    }
    public getHeight(): number {
        return this.container.height;
    }
    private setSize(width: number, height: number): void {
        this.container.setSize(width, height);
    }

    public calculatePSDPosition(
        planet: Phaser.GameObjects.Image,
        title: string,
        description: string,
        minPSDXPosition: number,
        maxPSDXPosition: number,
        minPSDYPosition: number,
        maxPSDYPosition: number
    ): { PSDX: number; PSDY: number } {
        const viewport = this.scene.cameras.main;
        const maxPanelWidth = Math.min(
            viewport.width / 4,
            maxPSDXPosition - minPSDXPosition
        );
        this.updateContent(title, description, maxPanelWidth);
        
        const PANEL_WIDTH = this.getWidth();
        const PANEL_HEIGHT = this.getHeight();
        const PLANET_X_PADDING = 10;

        let PSDX: number;
        let PSDY: number;

        const planetLeft: number = planet.x - planet.displayWidth / 2 - PLANET_X_PADDING;

        const planetRight: number = planet.x + planet.displayWidth / 2 + PLANET_X_PADDING;

        const planetTop: number = planet.y - planet.displayHeight / 2;


        const availableRight: number = maxPSDXPosition - planetRight;

        if (availableRight >= PANEL_WIDTH) {
            PSDX = planetRight + PANEL_WIDTH / 2;
        } else {
            PSDX = planetLeft - PANEL_WIDTH / 2;
        }
        PSDX = Phaser.Math.Clamp(
            PSDX,
            minPSDXPosition + PANEL_WIDTH / 2,
            maxPSDXPosition - PANEL_WIDTH / 2
        );

        PSDY = PANEL_HEIGHT / 2 + planetTop - 20;

        PSDY = Phaser.Math.Clamp(
            PSDY,
            minPSDYPosition + PANEL_HEIGHT / 2,
            maxPSDYPosition - PANEL_HEIGHT / 2
        );

        return { PSDX, PSDY };
    }

    private updateContent(title: string, description: string, maxWidth: number): void {
        const viewportHeight = this.scene.cameras.main.height;
        const titleFontSize = Math.max(20, Math.min(40, 30 * viewportHeight / 1080));
        const descriptionFontSize = Math.max(16, Math.min(30, 22 * viewportHeight / 1080));
        const maxTextWidth = Math.max(1, maxWidth - this.padding * 2 - 20);

        this.titleText.setFontSize(titleFontSize);
        this.titleText.setWordWrapWidth(maxTextWidth);
        this.descriptionText.setFontSize(descriptionFontSize);
        this.descriptionText.setWordWrapWidth(maxTextWidth);
        this.setTitleText(title);
        this.setDescriptionText(description);
        this.truncateDescription(viewportHeight * 0.4);

        const contentWidth = Math.max(
            this.titleText.width,
            this.descriptionText.width
        ) + this.padding * 2;

        const contentHeight =
            this.titleText.height +
            this.descriptionText.height +
            this.padding * 2 +
            5;
        const width = Math.min(maxWidth, contentWidth + 20);
        const height = contentHeight + 20;

        this.setSize(width, height);

        this.backgroundShadow.setSize(width, contentHeight + 20);
        this.backgroundBorder.setSize(width - 15, height - 15);
        this.backgroundContent.setSize(contentWidth, contentHeight);

        this.titleText.setPosition(-contentWidth / 2 + this.padding, -contentHeight / 2 + this.padding);

        this.descriptionText.setPosition(-contentWidth / 2 + this.padding, 
            -contentHeight / 2 + this.padding + this.titleText.height + 5
        );
    }

    private truncateDescription(maxHeight: number): void {
        const lines = this.descriptionText.getWrappedText();
        const lineHeight = this.descriptionText.height / Math.max(1, lines.length);
        const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));

        if (lines.length <= maxLines) {
            return;
        }

        const truncatedLines = lines.slice(0, maxLines);
        let lastLine = truncatedLines[truncatedLines.length - 1];

        while (lastLine.length > 0) {
            truncatedLines[truncatedLines.length - 1] = `${lastLine.trimEnd()}...`;
            this.descriptionText.setText(truncatedLines.join("\n"));

            if (this.descriptionText.height <= maxHeight) {
                return;
            }

            lastLine = lastLine.slice(0, -1);
        }

        truncatedLines[truncatedLines.length - 1] = "...";
        this.descriptionText.setText(truncatedLines.join("\n"));
    }

    public show(PSDX: number, PSDY: number): void {
        this.container.setPosition(PSDX, PSDY);
        this.container.setVisible(true);
    }

    public hide(): void {
        this.container.setVisible(false);
    }
}