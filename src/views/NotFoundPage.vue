<script setup lang="ts">
import Phaser from "phaser";
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { NotFoundCardGameScene } from "../game/scenes/NotFoundCardGameScene";

const router = useRouter();
const isPageHidden = ref(false);
const isPageTransitioning = ref(false);
const notFoundGameContainer = ref<HTMLDivElement | null>(null);
let appElement: HTMLElement | null = null;
let notFoundGame: Phaser.Game | undefined;
let isGamePaused = false;

function togglePage(): void {
  if (isPageTransitioning.value) {
    return;
  }

  if (isPageHidden.value) {
    if (notFoundGame && !isGamePaused) {
      notFoundGame.scene
        .getScene("NotFoundCardGameScene")
        .scene.pause();
      isGamePaused = true;
    }
  } else if (!notFoundGame) {
    const container = notFoundGameContainer.value;
    if (!container) {
      throw new Error('Unable to start the not-found scene: the game container is missing.');
    }

    notFoundGame = new Phaser.Game({
      type: Phaser.AUTO,
      width: 1280,
      height: 720,
      backgroundColor: "#001f25",
      parent: container,
      scene: [NotFoundCardGameScene],
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });
  }

  isPageTransitioning.value = true;
  isPageHidden.value = !isPageHidden.value;
}

function finishPageTransition(event: TransitionEvent): void {
  if (event.target === event.currentTarget && event.propertyName === 'transform') {
    isPageTransitioning.value = false;
    if (isPageHidden.value && notFoundGame && isGamePaused) {
      notFoundGame.scene
        .getScene("NotFoundCardGameScene")
        .scene.resume();
      isGamePaused = false;
    }
  }
}

onMounted(() => {
  appElement = document.getElementById('app');
  if (!appElement) {
    throw new Error('Unable to display the not-found page: the app element is missing.');
  }

  appElement.classList.add('not-found-page');
});

onBeforeUnmount(() => {
  notFoundGame?.destroy(true);
  appElement?.classList.remove('not-found-page');
});

</script>

<template>
  <div class="flex min-h-screen w-full flex-col cursor-default select-none bg-nightsky-dark">
    <div class="flex h-[15vh] w-full shrink-0 items-center justify-start border-b-4 border-purple-majenta bg-nightsky shadow-[inset_0_-14px_12px_-8px_var(--color-nightsky-dark)]">
      <h1 class="my-0 pl-4 text-3xl font-bold text-cyan-neon">Erreur 404</h1>
    </div>

    <div class="relative flex-1 overflow-hidden">
      <div
        ref="notFoundGameContainer"
        class="not-found-game-container"
        :class="{
          'not-found-game-container--revealed':
            isPageHidden && !isPageTransitioning,
        }"
      />
      <div
        class="not-found-page-content"
        :class="{ 'not-found-page-content--hidden': isPageHidden }"
      >
        <button
          type="button"
          aria-label="Masquer le contenu"
          :disabled="isPageTransitioning"
          class="not-found-toggle-button absolute right-0 top-8 flex items-center justify-center rounded-l-lg bg-nightsky-dark transition-shadow hover:shadow-[0_-8px_16px_-8px_var(--color-nightsky-light),-8px_0_16px_-8px_var(--color-nightsky-light),0_8px_16px_-8px_var(--color-nightsky-light)]"
          @click="togglePage"
        >
          <svg aria-hidden="true" class="h-[60%] w-[60%] fill-nightsky" viewBox="0 0 24 24">
            <path d="M19 3v18L4 12z" />
          </svg>
        </button>
        <div class="flex w-full flex-1 items-center justify-center">
          <div class="w-[50%] max-w-150 rounded-lg bg-nightsky-dark p-6 shadow-[0_0_20px_4px_var(--color-nightsky-light)]">
            <h2 class="mb-4 text-center text-2xl font-bold text-cyan-neon">
              404 : page not found
            </h2>
            <p class="text-cyan-neon text-lg text-center">
              Impossible de trouver la page que vous recherchez. Veuillez vérifier l'adresse URL saisie.
            </p>
          </div>
        </div>
        <button @click="router.back()" class="mb-[10vh] rounded bg-nightsky px-8 py-3 text-2xl font-bold text-purple-majenta shadow-[0_0_20px_4px_var(--color-nightsky-light)] transition-all duration-300 hover:bg-nightsky-light hover:shadow-[0_0_20px_4px_var(--color-cyan-neon)]">
          Retour
        </button>
      </div>

      <div
        aria-hidden="true"
        class="not-found-page-wipe"
        :class="{ 'not-found-page-wipe--active': isPageHidden }"
        @transitionend="finishPageTransition"
      />

      <button
        v-if="isPageHidden && !isPageTransitioning"
        type="button"
        aria-label="Afficher le contenu"
        class="not-found-toggle-button absolute left-0 top-8 flex items-center justify-center rounded-r-lg bg-nightsky-dark transition-shadow hover:shadow-[0_-8px_16px_-8px_var(--color-nightsky-light),8px_0_16px_-8px_var(--color-nightsky-light),0_8px_16px_-8px_var(--color-nightsky-light)]"
        @click="togglePage"
      >
        <svg aria-hidden="true" class="h-[60%] w-[60%] fill-nightsky" viewBox="0 0 24 24">
          <path d="M5 3v18l15-9z" />
        </svg>
      </button>
    </div>
  </div>
</template>
