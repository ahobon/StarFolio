<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";

const props = withDefaults(
  defineProps<{
    title: string;
    coloredStyle?: string;
    onGame?: () => void;
  }>(),
  {
    coloredStyle: "",
  },
);

const router = useRouter();

const isColorMode = ref(false);
const isGameVisible = ref(false);

onMounted(() => {
  isColorMode.value =
    document.documentElement.dataset.theme === "coloured";
});

function goToGalacticHome(): void {
  void router.push("/home");
}

function toggleColorMode(): void {
  isColorMode.value = !isColorMode.value;

  if (isColorMode.value) {
    document.documentElement.dataset.theme = "coloured";
  } else {
    delete document.documentElement.dataset.theme;
  }
  console.log("Thème actuel :", document.documentElement.dataset.theme);
}

function toggleGame(): void {
  isGameVisible.value = !isGameVisible.value;
  props.onGame?.();
}
</script>

<template>
  <header
    class="flex w-full items-center justify-between border-b-5 px-5
          border-b-grey-dark bg-grey-halfdark text-grey-light
          transition-[background-color,color,border-color,border-radius,box-shadow] duration-500 ease-in-out"
    :class="props.coloredStyle"
  >
    <p class="my-8 text-4xl font-medium tracking-[-1.68px] transition-[background-color,color,border-color,border-radius,box-shadow] duration-500">
      {{ title }}
    </p>

    <div class="flex gap-3 transition-[background-color,color,border-color,border-radius,box-shadow] duration-500">
      <button
        type="button"
        aria-label="Retour à la page d'accueil"
        class="cursor-pointer rounded border border-current px-3 py-2 
        transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
        hover:bg-grey-dark hover:border-white hover:shadow-[0_0_10px_var(--color-grey-light)]"
        @click="goToGalacticHome"
      >
        Accueil
      </button>

      <button
        type="button"
        aria-label="Activer ou désactiver le mode coloré"
        :aria-pressed="isColorMode"
        class="cursor-pointer rounded border border-current px-3 py-2 
        transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
        hover:bg-grey-dark hover:border-white hover:shadow-[0_0_10px_var(--color-grey-light)]"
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
        class="cursor-pointer rounded border border-current px-3 py-2 
        transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
        hover:bg-grey-dark hover:border-white hover:shadow-[0_0_10px_var(--color-grey-light)]"
        @click="toggleGame"
      >
        {{ isGameVisible ? "Projet" : "Mini-jeu" }}
      </button>
    </div>
  </header>
</template>