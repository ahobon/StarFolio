<script setup lang="ts">
import Phaser from "phaser";
import { onBeforeUnmount, ref } from "vue";
import { LaticeMemoryGameScene } from "../game/scenes/LaticeMemoryGameScene";
import ProjectHeader from "../components/ProjectHeader.vue";
import bgBoardLatice from "../assets/latice/images/bg_board_latice.png";

const isGameVisible = ref(false);
const isGameTransitioning = ref(false);
const laticeGameContainer = ref<HTMLDivElement | null>(null);

let laticeGame: Phaser.Game | undefined;
let isGamePaused = false;

function toggleGame(): void {
  if (isGameTransitioning.value) {
    return;
  }

  if (isGameVisible.value) {
    if (laticeGame && !isGamePaused) {
      laticeGame.scene
        .getScene("LaticeMemoryGameScene")
        .scene.pause();

      isGamePaused = true;
    }
  } else if (!laticeGame) {
    const container = laticeGameContainer.value;

    if (!container) {
      throw new Error(
        "Unable to start the Latice memory game: the container is missing.",
      );
    }

    laticeGame = new Phaser.Game({
      type: Phaser.AUTO,
      width: 1280,
      height: 720,
      backgroundColor: "#00343b",
      parent: container,
      scene: [LaticeMemoryGameScene],
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });
  }

  isGameTransitioning.value = true;
  isGameVisible.value = !isGameVisible.value;
}

function finishGameTransition(event: TransitionEvent): void {
  if (
    event.target === event.currentTarget &&
    event.propertyName === "transform"
  ) {
    isGameTransitioning.value = false;

    if (isGameVisible.value && laticeGame && isGamePaused) {
      laticeGame.scene
        .getScene("LaticeMemoryGameScene")
        .scene.resume();

      isGamePaused = false;
    }
  }
}

onBeforeUnmount(() => {
  laticeGame?.destroy(true);
});
</script>

<template>
  <div class="project-game-page w-full bg-grey-halfdark coloured:bg-latice-blue-dark transition-colors duration-500">

    <ProjectHeader
      title="StarFolio"
      colored-style="
        coloured:bg-linear-to-r
        coloured:from-latice-blue-dark
        coloured:to-latice-blue
        coloured:text-latice-sunny-dark
        coloured:border-b-latice-sunny-dark
        coloured:[&_button]:bg-latice-blue-dark
        coloured:[&_button]:hover:bg-latice-blue
        coloured:[&_button]:border-latice-sunny-dark
        coloured:[&_button]:hover:border-latice-sunny
        coloured:[&_button]:hover:shadow-[0_0_10px_var(--color-latice-sunny-dark)]
      "
      :on-game="toggleGame"
    />

    <div class="project-game-stage">

      <!-- Mini-jeu : indépendant du fond de la page projet -->
      <div
        ref="laticeGameContainer"
        class="project-game-container bg-grey-halfdark"
        :class="{
          'project-game-container--revealed':
            isGameVisible && !isGameTransitioning,
        }"
      />

      <!-- Contenu du projet -->
      <div
        class="project-game-page-content"
        :class="{ 'project-game-page-content--hidden': isGameVisible }"
      >
        <div class="relative min-h-full">

          <!-- Couche 1 : image -->
          <div
            class="absolute inset-0 bg-center bg-no-repeat bg-size-[auto_100%] pointer-events-none"
            :style="{ backgroundImage: `url(${bgBoardLatice})` }"
            aria-hidden="true"
          ></div>

          <!-- Couche 2 : gris -->
          <div
            class="absolute inset-0 bg-grey-halfdark coloured:bg-transparent transition-colors duration-500 pointer-events-none"
            aria-hidden="true"
          ></div>

          <!-- Couche 3 : contenu -->
          <div class="relative z-10 flex flex-col gap-4 py-5">

            <div class="w-[calc(100%-2.5rem)] max-w-270 rounded-none mx-auto p-5 flex flex-col gap-8 coloured:bg-[#001f25a0] 
              transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
              coloured:rounded-xl coloured:shadow-[0_0_10px_var(--color-nightsky-dark)]">

              <!-- Case 0 : Résumé en tableau -->
              <div class="w-full rounded-none max-w-250 mx-auto p-5 text-white mt-5 coloured:bg-[#001f25b0]
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:shadow-[0_0_10px_var(--color-nightsky-dark)]">

                <h2 class="text-left text-3xl font-bold mb-4 coloured:text-latice-sunny-dark transition-colors duration-500">
                  Résumé
                </h2>

                <!-- Bordure extérieure commune -->
                <div class="rounded-none border-2 border-grey coloured:rounded-xl coloured:border-latice-blue
                  coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]
                  transition-[background-color,color,border-color,border-radius,box-shadow] duration-500">

                  <div class="flex flex-col md:flex-row">

                    <!-- Partie gauche -->
                    <table class="w-full md:w-1/2 table-fixed border-collapse text-xl">
                      <tbody class="[&_th]:w-[40%] [&_td]:w-[60%]
                        [&_th]:text-left [&_td]:text-right
                        [&_th]:pl-4 [&_td]:pr-4
                        [&_th]:coloured:text-latice-sunny-dark
                        [&_td]:coloured:text-latice-sunny
                        [&_th]:transition-colors [&_td]:transition-colors
                        [&_th]:duration-500 [&_td]:duration-500">

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">Date</th>
                          <td class="p-2">octobre 2026</td>
                        </tr>

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">IDE</th>
                          <td class="p-2">V.S.Code</td>
                        </tr>

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">Langage</th>
                          <td class="p-2">Vue.js, TypeScript, Phaser</td>
                        </tr>

                        <tr class="border-b-2 md:border-b-0 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">IA</th>
                          <td class="p-2">Documentation</td>
                        </tr>

                      </tbody>
                    </table>

                    <!-- Séparation centrale, visible uniquement à partir de md -->
                    <div class="hidden md:block border-l-2 border-grey coloured:border-latice-blue-light transition-colors duration-500"></div>

                    <!-- Partie droite -->
                    <table class="w-full md:w-1/2 table-fixed border-collapse text-xl">
                      <tbody class="[&_th]:w-[40%] [&_td]:w-[60%]
                        [&_th]:text-left [&_td]:text-right
                        [&_th]:pl-4 [&_td]:pr-4
                        [&_th]:coloured:text-latice-sunny-dark
                        [&_td]:coloured:text-latice-sunny
                        [&_th]:transition-colors [&_td]:transition-colors
                        [&_th]:duration-500 [&_td]:duration-500">

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">Expérience</th>
                          <td class="p-2">conception logicielle</td>
                        </tr>

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">//</th>
                          <td class="p-2">réalisation</td>
                        </tr>

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">//</th>
                          <td class="p-2">Gestion de projet</td>
                        </tr>

                        <tr>
                          <th class="p-2 font-bold">//</th>
                          <td class="p-2">Qualité de développement</td>
                        </tr>

                      </tbody>
                    </table>

                  </div>
                </div>
              </div>

              <!-- Case 1 : Contexte -->
              <div class="border-2 border-grey w-full rounded-none max-w-250 mx-auto text-center p-5 text-white mt-5 coloured:bg-[#001f25b0] 
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:border-2 coloured:border-latice-blue coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]">
                <h2 class="text-left text-3xl font-bold coloured:text-latice-sunny-dark">Contexte</h2>

                <div class="flex flex-col gap-4 justify-between items-center md:flex-row">

                  <p class="text-xl text-left w-full min-w-70 max-w-[70%] coloured:text-latice-sunny">
                    Au cours de ma formation, j'ai réalisé différents projets pouvant valoriser mes compétences. 
                    Il fallait donc un moyen pour montrer et prouver ces acquis : un portfolio. Néanmoins, et en 
                    vue de l'avenir que je souhaite me construire, j'ai choisi de faire un portfolio gamifié qui 
                    me ressemble. Ainsi est né le projet StarFolio, afin de donner une meilleure idée qu'un CV 
                    sur mes compétences. Pour avoir à la fois des jeux et des projets, j'ai commencé par choisir 
                    des langages et des technologies adaptés à mon besoin : TypeScript avec Phaser pour les jeux, 
                    Vue.js avec TypeScript et Tailwind pour le reste.
                  </p>

                  <div class="flex gap-3 text-xl">
                    <div class="flex flex-col gap-3 text-right w-23 coloured:text-latice-sunny-dark">
                      <p>Début :</p>
                      <p>Langage :</p>
                      <p>IDE :</p>
                      <p>Equipe :</p>
                    </div>

                    <div class="flex flex-col gap-3 text-left w-32 coloured:text-latice-sunny"> 
                      <p>octobre 2026</p>
                      <p>TypeScript +</p>
                      <p>V.S.Code</p>
                      <p>1 personne</p>
                    </div>
                  </div>

                </div>
              </div>

              <!-- Case 2 : Mon rôle -->
              <div class="border-2 border-grey rounded-none w-full max-w-250 mx-auto text-left p-5 text-white coloured:bg-[#001f25b0] 
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:border-2 coloured:border-latice-blue coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]">
                <h2 class="text-left text-3xl font-bold coloured:text-latice-sunny-dark">Mon rôle</h2>

                <div class="flex flex-col gap-4 justify-between items-center md:flex-row">

                  <div class="flex gap-3 text-xl w-[30%] min-w-44">
                    <div class="flex flex-col gap-8 text-left coloured:text-latice-sunny">
                      <p>Conception Logicielle</p>
                      <p>Réalisation Logicielle</p>
                      <p>Responsable Qualité</p>
                      <p>Game Designeur</p>
                    </div>
                  </div>

                  <p class="text-xl w-full min-w-70 max-w-[70%] coloured:text-latice-sunny">

                  </p>

                </div>
              </div>

              <!-- Case 3 : Expérience acquise -->
              <div class="border-2 rounded-none border-grey w-full max-w-250 mx-auto text-left p-5 text-white coloured:bg-[#001f25b0] 
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:border-2 coloured:border-latice-blue coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]">
                <h2 class="text-left text-3xl font-bold coloured:text-latice-sunny-dark">Expérience Acquise</h2>

                <div class="flex flex-col gap-4 justify-between items-center">

                  <p class="text-xl w-full min-w-70 max-w-[90%] coloured:text-latice-sunny">
                    Dans le cadre de StarFolio, j'ai assuré l'ensemble des étapes de conception et de développement. 
                    Ce projet personnel m'a permis de prendre des décisions aussi bien techniques que créatives. 
                    J'ai notamment commencé par réaliser une étude des technologies afin de définir une architecture 
                    adaptée aux besoins du portfolio. J'ai fait le choix de m'appuyer sur des outils que je 
                    connaissais déjà, tout en intégrant de nouvelles technologies, comme Phaser, afin d'élargir mes 
                    compétences.
                  </p>
                  <p class="text-xl w-full min-w-70 max-w-[90%] coloured:text-latice-sunny">
                    L'un des principaux défis techniques a été de faire cohabiter Phaser et Vue.js de façon 
                    intelligente au sein d'une même application. J'ai également dû réfléchir à la manière de 
                    transformer un portfolio classique en une expérience gamifiée, sans compromettre son accessibilité 
                    ni sa fonction première : présenter mes compétences et mes projets.
                  </p>
                  <p class="text-xl w-full min-w-70 max-w-[90%] coloured:text-latice-sunny">
                    La conception des mini-jeux a nécessité un travail de réflexion sur leur gameplay et leur 
                    intégration au portfolio, mais aussi sur leur sens. Par exemple, pour la page d'erreur 404, j'ai 
                    imaginé un jeu reposant sur le principe de recherche, afin de conserver un lien avec la fonction 
                    initiale de cette page. Suite au travail sur le game design de ce jeu, j'ai pu me concentré sur 
                    son identité visuelle et l'implémentation du gameplay.
                  </p>

                </div>
              </div>

              <!-- Case 4 : Petits Plus -->
              <div class="border-2 border-grey rounded-none w-full max-w-250 mx-auto text-left p-5 text-white coloured:bg-[#001f25b0] 
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:border-2 coloured:border-latice-blue coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]">
                <h2 class="text-left text-3xl font-bold coloured:text-latice-sunny-dark">Petits Plus</h2>

                <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
                  <div class="flex flex-col gap-5 text-xl w-full">

                    <div class="flex flex-col gap-3 text-left md:flex-row">
                      <p class="min-w-55 coloured:text-latice-sunny-dark">Annectdote marquante :</p>
                      <p class="min-w-50 coloured:text-latice-sunny">
                        Un camarade avait fait l'erreur d'utiliser un chemin absolu au lieu d'un chemin relatif, et il nous à fallut 3 mois pour trouver l'erreur.
                      </p>
                    </div>

                    <div class="flex flex-col gap-3 text-left md:flex-row">
                      <p class="min-w-55 coloured:text-latice-sunny-dark">Prévu mais pas fait :</p>
                      <p class="min-w-50 coloured:text-latice-sunny">
                        Il était prévu de rajouter une fonctionnalité pour changer le thème du jeu. Le thème étant l'océan, nous voulions ajouter un thème médiéval.
                      </p>
                    </div>

                    <div class="flex flex-col gap-3 text-left md:flex-row">
                      <p class="min-w-55 coloured:text-latice-sunny-dark">Utilisation de l'IA :</p>
                      <p class="min-w-50 coloured:text-latice-sunny">
                        Je n'ai pas utiliser l'IA dans ce projet pour du code, mais uniquement pour me documenter.
                      </p>
                    </div>

                  </div>
                </div>
              </div>

              <!-- Case 5 : Liens -->
              <div class="border-2 border-grey w-full rounded-none max-w-250 mx-auto text-left p-5 text-white coloured:bg-[#001f25b0] 
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:border-2 coloured:border-latice-blue coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]">
                <h2 class="text-left text-3xl font-bold coloured:text-latice-sunny-dark">Liens</h2>

                <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
                  <div class="flex flex-col gap-5 text-xl w-full">

                    <div class="flex flex-col gap-3 items-center justify-center md:flex-row">
                      <p class="w-[50%] text-center md:text-right coloured:text-latice-sunny-dark ">Git :</p>
                      <p class="w-[50%] text-center md:text-left">
                        <a
                          href="https://github.com/ahobon/StarFolio"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Voir le dépôt GitHub du projet Latice, site externe"
                          class="cursor-pointer text-cyan-neon underline decoration-2 underline-offset-4 hover:text-grey-light"
                        >
                          Voir le dépôt GitHub (site externe)
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Transition vers le mini-jeu -->
      <div
        aria-hidden="true"
        class="project-game-wipe latice-game-wipe"
        :class="{ 'project-game-wipe--active': isGameVisible }"
        @transitionend="finishGameTransition"
      />

    </div>
  </div>
</template>