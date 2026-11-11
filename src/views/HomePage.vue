<template>
  <div ref="gameContainer" class="home-page"></div>
</template>

<script setup lang="ts">
import Phaser from "phaser";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { gameConfig } from "../game/GameConfig";

const gameContainer = ref<HTMLDivElement | null>(null);
let game: Phaser.Game | undefined;
let appElement: HTMLElement | null = null;

onMounted(() => {
  const container = gameContainer.value;
  if (!container) {
    throw new Error("Unable to start the home page: the game container is missing.");
  }

  appElement = container.parentElement;
  if (!appElement) {
    throw new Error("Unable to start the home page: the app element is missing.");
  }

  appElement.classList.add("game-page");
  game = new Phaser.Game({ ...gameConfig, parent: container });
});

onBeforeUnmount(() => {
  game?.destroy(true);
  appElement?.classList.remove("game-page");
});
</script>
