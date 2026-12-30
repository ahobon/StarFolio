import Phaser from "phaser";
import { createGameText } from "../Generals/createGameText";

type ProjectRow = {
    backing: Phaser.GameObjects.Rectangle;
    background: Phaser.GameObjects.Rectangle;
    title: Phaser.GameObjects.Text;
    projectName: string;
    expanded: boolean;
    isTruncated: boolean;
    expandTimer?: Phaser.Time.TimerEvent;
};

type WrappedTitle = {
    text: string;
    fontSize: number;
    width: number;
    height: number;
};

export class MenuBar {
    private static readonly MENU_PANEL_DEPTH = 10000;
    private static readonly MENU_ROW_BACKING_DEPTH = 10001;
    private static readonly MENU_TITLE_DEPTH = 10002;
    private static readonly MENU_BUTTON_DEPTH = 10003;

    public readonly planets: readonly Phaser.GameObjects.Image[];

    private readonly scene: Phaser.Scene;
    private readonly x: number;
    private readonly y: number;
    private readonly container: Phaser.GameObjects.Container;
    private readonly backgroundShadow: Phaser.GameObjects.Rectangle;
    private readonly backgroundBorder: Phaser.GameObjects.Rectangle;
    private readonly backgroundContent: Phaser.GameObjects.Rectangle;
    private readonly menuIcon: Phaser.GameObjects.Image;
    private readonly menuTitle: Phaser.GameObjects.Text;
    private readonly menuBackground: Phaser.GameObjects.Rectangle;
    private readonly projectRows: ProjectRow[] = [];
    private size = 0;
    private isMenuOpen = false;
    private closeMenuTimer?: Phaser.Time.TimerEvent;

    constructor(
        planets: readonly Phaser.GameObjects.Image[],
        scene: Phaser.Scene,
        x: number,
        y: number
    ) {
        this.planets = planets;
        this.scene = scene;
        this.x = x;
        this.y = y;
        this.backgroundShadow = this.scene.add.rectangle(
            0,
            0,
            0,
            0,
            0x000000,
            0.65
        );
        this.backgroundBorder = this.scene.add.rectangle(
            0,
            0,
            0,
            0,
            0xe2f0ff,
            1
        );
        this.backgroundContent = this.scene.add.rectangle(
            0,
            0,
            0,
            0,
            0x001005,
            1
        );
        this.menuIcon = this.scene.add.image(0, 0, "star_default");
        this.menuTitle = createGameText(this.scene, 0, 0, "Projets", {
                fontSize: "24px",
                color: "#E2F0FF",
                fontStyle: "bold",
            })
            .setOrigin(0.5)
            .setDepth(MenuBar.MENU_TITLE_DEPTH)
            .setVisible(false);
        this.menuBackground = this.scene.add
            .rectangle(0, 0, 0, 0, 0x000000, 0.8)
            .setOrigin(0.5)
            .setDepth(MenuBar.MENU_PANEL_DEPTH)
            .setVisible(false)
            .setInteractive();
        for (const planet of this.planets) {
            const projectName = planet.getData("name");
            if (typeof projectName !== "string") {
                throw new Error("Planet image is missing its project name.");
            }
            const route = planet.getData("route");
            if (typeof route !== "string") {
                throw new Error(`Planet "${projectName}" is missing its project route.`);
            }

            const backing = this.scene.add
                .rectangle(0, 0, 0, 0, 0x000000, 0.8)
                .setOrigin(0.5)
                .setDepth(MenuBar.MENU_ROW_BACKING_DEPTH)
                .setVisible(false);
            const background = this.scene.add
                .rectangle(0, 0, 0, 0, 0xe2f0ff, 0)
                .setOrigin(0.5)
                .setDepth(MenuBar.MENU_TITLE_DEPTH)
                .setVisible(false)
                .setInteractive();
            const title = createGameText(this.scene, 0, 0, projectName, {
                    fontSize: "24px",
                    color: "#E2F0FF",
                    fontStyle: "bold",
                    align: "left",
                })
                .setOrigin(0, 0.5)
                .setDepth(MenuBar.MENU_TITLE_DEPTH + 1)
                .setVisible(false);

            const row: ProjectRow = {
                backing,
                background,
                title,
                projectName,
                expanded: false,
                isTruncated: false,
            };
            background.on("pointerover", () => {
                background.setFillStyle(0xe2f0ff, 0.2);
                this.startRowExpansionTimer(row);
            });
            background.on("pointerout", () => {
                background.setFillStyle(0xe2f0ff, 0);
                this.collapseRow(row);
            });
            background.on(
                "pointerdown",
                (
                    _pointer: Phaser.Input.Pointer,
                    _localX: number,
                    _localY: number,
                    event: Phaser.Types.Input.EventData
                ) => {
                    event.stopPropagation();
                    window.location.href = `${import.meta.env.BASE_URL}#${route}`;
                }
            );
            this.projectRows.push(row);
        }
        this.container = this.scene.add.container(0, 0, [
            this.backgroundShadow,
            this.backgroundBorder,
            this.backgroundContent,
            this.menuIcon,
        ]);
        this.container.setDepth(MenuBar.MENU_BUTTON_DEPTH);
        this.container.on("pointerdown", this.toggleMenu, this);
        this.menuBackground.on("pointerdown", this.stopMenuClickPropagation, this);
        this.scene.input.on("pointermove", this.handlePointerMove, this);
        this.layout();
        this.scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
        this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
            this.scene.input.off("pointermove", this.handlePointerMove, this);
            this.clearCloseMenuTimer();
            this.projectRows.forEach((row) => row.expandTimer?.remove(false));
        });
    }

    public layout(): void {
        const { width: screenWidth, height: screenHeight } = this.scene.cameras.main;
        const screenScale =
            0.35 * (screenWidth / 1280) + 0.65 * (screenHeight / 720);
        const scale = Math.max(screenScale, 120 / 160, 52 / 70);
        this.size = 70 * scale;

        this.backgroundShadow.setSize(this.size, this.size);
        this.backgroundBorder.setSize(this.size - 15 * scale, this.size - 15 * scale);
        this.backgroundContent.setSize(this.size - 20 * scale, this.size - 20 * scale);
        this.menuIcon
            .setPosition(0, 0)
            .setDisplaySize(this.size * 0.55, this.size * 0.55);

        this.container
            .setSize(this.size, this.size)
            .setPosition(this.x + this.size / 2, this.y + this.size / 2)
            .setInteractive(
                new Phaser.Geom.Rectangle(
                    0,
                    0,
                    this.size,
                    this.size
                ),
                Phaser.Geom.Rectangle.Contains
            );

        if (this.isMenuOpen) {
            this.layoutMenuBackground(screenWidth, screenHeight);
        }
    }

    public openMenu(): void {
        this.clearCloseMenuTimer();
        const { width, height } = this.scene.cameras.main;
        this.layoutMenuBackground(width, height);
        this.isMenuOpen = true;
        this.menuBackground.setVisible(true);
        this.menuTitle.setVisible(true);
        this.projectRows.forEach(({ background, title }) => {
            background.setVisible(true);
            title.setVisible(true);
        });
        this.projectRows.forEach(({ backing, expanded }) =>
            backing.setVisible(expanded)
        );
    }

    public closeMenu(): void {
        this.clearCloseMenuTimer();
        this.isMenuOpen = false;
        this.menuBackground.setVisible(false);
        this.menuTitle.setVisible(false);
        this.projectRows.forEach(({ background, title }) => {
            background.setVisible(false);
            title.setVisible(false);
        });
        this.projectRows.forEach(({ backing }) => backing.setVisible(false));
        this.projectRows.forEach((row) => {
            row.expandTimer?.remove(false);
            row.expandTimer = undefined;
            row.expanded = false;
            row.background.setFillStyle(0xe2f0ff, 0);
        });
    }

    private toggleMenu(
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData
    ): void {
        event.stopPropagation();
        if (this.isMenuOpen) {
            this.closeMenu();
        } else {
            this.openMenu();
        }
    }

    private stopMenuClickPropagation(
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData
    ): void {
        event.stopPropagation();
    }

    private handlePointerMove(pointer: Phaser.Input.Pointer): void {
        if (!this.isMenuOpen) {
            return;
        }

        const pointerIsOverMenu =
            this.menuBackground.getBounds().contains(pointer.worldX, pointer.worldY) ||
            this.container.getBounds().contains(pointer.worldX, pointer.worldY) ||
            this.projectRows.some(({ background }) =>
                background.getBounds().contains(pointer.worldX, pointer.worldY)
            );

        if (pointerIsOverMenu) {
            this.clearCloseMenuTimer();
        } else if (!this.closeMenuTimer) {
            this.closeMenuTimer = this.scene.time.delayedCall(500, () => {
                this.closeMenuTimer = undefined;
                this.closeMenu();
            });
        }
    }

    private clearCloseMenuTimer(): void {
        this.closeMenuTimer?.remove(false);
        this.closeMenuTimer = undefined;
    }

    private startRowExpansionTimer(row: ProjectRow): void {
        if (!row.isTruncated) {
            return;
        }

        row.expandTimer?.remove(false);
        row.expandTimer = this.scene.time.delayedCall(1000, () => {
            row.expandTimer = undefined;
            row.expanded = true;
            this.layoutMenuBackground(
                this.scene.cameras.main.width,
                this.scene.cameras.main.height
            );
        });
    }

    private collapseRow(row: ProjectRow): void {
        row.expandTimer?.remove(false);
        row.expandTimer = undefined;
        if (!row.expanded) {
            return;
        }

        row.expanded = false;
        this.layoutMenuBackground(
            this.scene.cameras.main.width,
            this.scene.cameras.main.height
        );
    }

    private wrapProjectTitle(
        title: Phaser.GameObjects.Text,
        projectName: string,
        maxWidth: number,
        initialFontSize: number
    ): WrappedTitle {
        const words = projectName.trim().split(/\s+/);
        let fontSize = initialFontSize;

        while (fontSize >= 1) {
            title.setFontSize(fontSize);
            const lines: string[] = [];
            let retryWithSmallerFont = false;

            for (const word of words) {
                const currentLine = lines[lines.length - 1];
                const candidate = currentLine ? `${currentLine} ${word}` : word;
                title.setText(candidate);

                if (title.width <= maxWidth) {
                    if (currentLine) {
                        lines[lines.length - 1] = candidate;
                    } else {
                        lines.push(word);
                    }
                    continue;
                }

                title.setText(word);
                if (title.width > maxWidth) {
                    retryWithSmallerFont = true;
                    break;
                } else {
                    lines.push(word);
                }
            }
            if (retryWithSmallerFont) {
                fontSize--;
                continue;
            }

            if (words.length > 1 && lines.length > 1) {
                const lastLineWords = lines[lines.length - 1].split(/\s+/);
                const previousLineWords = lines[lines.length - 2].split(/\s+/);
                if (lastLineWords.length === 1 && previousLineWords.length > 0) {
                    const balancedLastLine =
                        `${previousLineWords[previousLineWords.length - 1]} ${lastLineWords[0]}`;
                    title.setText(balancedLastLine);
                    if (title.width <= maxWidth) {
                        previousLineWords.pop();
                        if (previousLineWords.length === 0) {
                            lines.splice(lines.length - 2, 1);
                        } else {
                            lines[lines.length - 2] = previousLineWords.join(" ");
                        }
                        lines[lines.length - 1] = balancedLastLine;
                    } else {
                        fontSize--;
                        continue;
                    }
                }
            }

            const wrappedText = lines.join("\n");
            title.setText(wrappedText);
            return {
                text: wrappedText,
                fontSize,
                width: title.width,
                height: title.height,
            };
        }

        title.setFontSize(1).setText(projectName);
        return {
            text: projectName,
            fontSize: 1,
            width: title.width,
            height: title.height,
        };
    }

    private layoutMenuBackground(width: number, height: number): void {
        const isNarrowPortrait = height / width >= 1.2;
        const panelWidth = width * (isNarrowPortrait ? 0.8 : 1 / 3);
        const isRightAligned = this.x >= width * 0.8;
        const panelLeft = isRightAligned ? width - panelWidth : 0;
        const panelRight = panelLeft + panelWidth;
        const titleFontSize = this.size * 0.75;
        const contentPadding = Math.min(this.size * 0.1, panelWidth * 0.05);
        const rowGap = contentPadding;
        const rowsTop = this.y + this.size + contentPadding;
        const rowsAvailableHeight = Math.max(
            0,
            height - rowsTop - contentPadding - rowGap * Math.max(0, this.projectRows.length - 1)
        );
        const rowHeight = this.projectRows.length > 0
            ? Math.max(
                1,
                Math.min(
                    this.size * 0.8,
                    rowsAvailableHeight / this.projectRows.length
                )
            )
            : 0;
        const rowWidth = Math.max(1, panelWidth - contentPadding * 2);
        const rowTextWidth = Math.max(1, rowWidth - contentPadding * 2);
        const titleAvailableWidth = Math.max(
            1,
            panelWidth - this.size - contentPadding * 2
        );

        this.menuBackground
            .setSize(panelWidth, height)
            .setPosition(panelLeft + panelWidth / 2, height / 2)
            .setInteractive(
                new Phaser.Geom.Rectangle(
                    0,
                    0,
                    panelWidth,
                    height
                ),
                Phaser.Geom.Rectangle.Contains
            );

        this.menuTitle.setFontSize(titleFontSize);
        const titleRegionWidth = Math.max(
            1,
            isRightAligned
                ? this.x - panelLeft - contentPadding * 2
                : titleAvailableWidth
        );
        if (this.menuTitle.width > titleRegionWidth) {
            this.menuTitle.setFontSize(
                titleFontSize * (titleRegionWidth / this.menuTitle.width)
            );
        }
        this.menuTitle.setPosition(
            isRightAligned
                ? panelLeft + contentPadding + titleRegionWidth / 2
                : this.x + this.size + contentPadding + titleRegionWidth / 2,
            this.y + this.size / 2
        );

        let rowOffsetY = 0;
        this.projectRows.forEach((row) => {
            const { backing, background, title, projectName } = row;
            const rowY = rowsTop + rowOffsetY + rowHeight / 2;
            const fontSize = Math.max(12, Math.min(this.size * 0.4, rowHeight * 0.5));
            title.setFontSize(fontSize);
            title.setText(projectName);
            const fullTitleWidth = title.width;
            row.isTruncated = fullTitleWidth > rowTextWidth;
            const baseRowX = panelLeft + contentPadding;
            const maxExpandedWidth = Math.max(
                1,
                isRightAligned
                    ? panelRight - contentPadding * 2
                    : width - baseRowX - contentPadding
            );
            const wrappedTitle = row.expanded
                ? this.wrapProjectTitle(
                    title,
                    projectName,
                    Math.max(1, maxExpandedWidth - contentPadding * 2),
                    fontSize
                )
                : undefined;
            const currentRowWidth = row.expanded
                ? Math.min(
                    maxExpandedWidth,
                    (wrappedTitle?.width ?? fullTitleWidth) + contentPadding * 2
                )
                : rowWidth;
            const rowX = row.expanded && isRightAligned
                ? panelRight - contentPadding - currentRowWidth
                : baseRowX;
            const currentRowHeight = row.expanded && wrappedTitle
                ? Math.max(rowHeight, wrappedTitle.height + contentPadding * 2)
                : rowHeight;
            backing
                .setVisible(row.expanded)
                .setSize(
                    currentRowWidth + contentPadding * 2,
                    currentRowHeight + contentPadding
                )
                .setPosition(
                    rowX + currentRowWidth / 2,
                    rowsTop + rowOffsetY + currentRowHeight / 2
                );
            background
                .setSize(currentRowWidth, currentRowHeight)
                .setPosition(
                    rowX + currentRowWidth / 2,
                    rowsTop + rowOffsetY + currentRowHeight / 2
                )
                .setInteractive(
                    new Phaser.Geom.Rectangle(0, 0, currentRowWidth, currentRowHeight),
                    Phaser.Geom.Rectangle.Contains
                );
            const pointer = this.scene.input.activePointer;
            const pointerIsOverRow =
                this.isMenuOpen &&
                background.getBounds().contains(pointer.worldX, pointer.worldY);
            background.setFillStyle(0xe2f0ff, pointerIsOverRow ? 0.2 : 0);

            if (row.expanded && wrappedTitle) {
                title
                    .setFontSize(wrappedTitle.fontSize)
                    .setText(wrappedTitle.text)
                    .setPosition(
                        rowX + contentPadding,
                        rowsTop + rowOffsetY + currentRowHeight / 2
                    );
            } else {
                const titleCharacters = Array.from(projectName);
                let visibleCharacterCount = titleCharacters.length;
                while (title.width > rowTextWidth && visibleCharacterCount > 0) {
                    visibleCharacterCount--;
                    title.setText(
                        `${titleCharacters.slice(0, visibleCharacterCount).join("").trimEnd()}...`
                    );
                }
                title.setPosition(
                    rowX + contentPadding,
                    rowY
                );
            }

            rowOffsetY += currentRowHeight + rowGap;
        });
    }

    public getCoverage(): [number, number, number, number] {
        return [
            this.x,
            this.x + this.size,
            this.y,
            this.y + this.size,
        ];
    }
}
