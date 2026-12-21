<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

interface ProjectHeaderStyle {
  default: string;
  colored: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    headerStyle?: ProjectHeaderStyle;
    onColorMode?: (enabled: boolean) => void;
    onGame?: () => void;
  }>(),
  {
    headerStyle: () => ({
      default:
        "border-b-grey-dark bg-grey-halfdark text-grey-light",
      colored:
        "border-b-grey-light bg-grey text-grey-light",
    }),
  },
);

const router = useRouter();
const isColorMode = ref(false);
const isGameVisible = ref(false);

function goToGalacticHome(): void {
  void router.push("/home");
}

function toggleColorMode(): void {
  isColorMode.value = !isColorMode.value;
  props.onColorMode?.(isColorMode.value);
}

function toggleGame(): void {
  isGameVisible.value = !isGameVisible.value;
  props.onGame?.();
}
</script>

<template>
  <header
    class="flex w-full items-center justify-between border-b-5 px-5"
    :class="
      isColorMode ? props.headerStyle.colored : props.headerStyle.default
    "
  >
    <p class="my-8 text-4xl font-medium tracking-[-1.68px]">
      {{ title }}
    </p>

    <div class="flex gap-3">
      <button
        type="button"
        aria-label="Retour à la page d'accueil"
        class="cursor-pointer rounded border border-current px-3 py-2"
        @click="goToGalacticHome"
      >
        Accueil
      </button>
      <button
        type="button"
        aria-label="Activer ou désactiver le mode coloré"
        :aria-pressed="isColorMode"
        class="cursor-pointer rounded border border-current px-3 py-2"
        @click="toggleColorMode"
      >
        Couleurs
      </button>
      <button
        type="button"
        :aria-label="
          isGameVisible
            ? 'Afficher le contenu du projet'
            : 'Accéder au mini-jeu du projet'
        "
        class="w-28 cursor-pointer rounded border border-current px-3 py-2"
        @click="toggleGame"
      >
        {{ isGameVisible ? "Projet" : "Mini-jeu" }}
      </button>
    </div>
  </header>
</template>
