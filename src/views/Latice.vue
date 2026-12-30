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
      title="Latice"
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
                          <td class="p-2">Début 2025</td>
                        </tr>

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">IDE</th>
                          <td class="p-2">eclipse</td>
                        </tr>

                        <tr class="border-b-2 border-grey coloured:border-latice-blue-light transition-colors duration-500">
                          <th class="p-2 font-bold">Langage</th>
                          <td class="p-2">Java et JavaFX</td>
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
                    Dans le cadre de notre BUT Informatique, nous avons été amenés à développer en équipe une version numérique du jeu de société Latice, à l'aide des technologies Java et JavaFX. Ce projet pédagogique avait pour objectif de nous faire apprendre et appliquer ce que l'on avait appris dans un projet de conception et réalisation logiciel. Il s'agissait de concevoir une application permettant de retrouver les mécaniques du jeu original dans un environnement numérique.
                  </p>

                  <div class="flex gap-3 text-xl">
                    <div class="flex flex-col gap-3 text-right w-23 coloured:text-latice-sunny-dark">
                      <p>Année :</p>
                      <p>Langage :</p>
                      <p>IDE :</p>
                      <p>Equipe :</p>
                    </div>

                    <div class="flex flex-col gap-3 text-left w-32 coloured:text-latice-sunny"> 
                      <p>début 2025</p>
                      <p>Java et JavaFX</p>
                      <p>eclipse</p>
                      <p>3 personnes</p>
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
                      <p>Développeur backend</p>
                      <p>Responsable qualité</p>
                      <p>Gestion de projet</p>
                      <p>Illustrateur</p>
                    </div>
                  </div>

                  <p class="text-xl w-full min-w-70 max-w-[70%] coloured:text-latice-sunny">
                    Lors de ce projet, j'ai notamment travaillé sur les différentes classes permettant au jeu de fonctionner. Avec le diagramme de classes UML du projet, dans une architecture MVC, j'ai donc réaliser des classes tel que le plateau, les tuiles, la pioche et la main. J'ai notament réaliser la vérification des règles de placement des tuiles, qui représentait l'une des parties les plus complexes que j'ai eu à développer. J'ai également participé à l'organisation du travail en équipe, depuis les premières analyses du projet jusqu'à la répartition des rôles. Pour cela, j'ai été amené à expérimenter plusieurs outils tel que les SWOT (Forces, Faiblesses, Opportunités, Menaces), le CQQCOQP (Comment?, Qui?, Quand?, Combien?, Où?, Quoi?, Pourquoi?), le diagramme de Gantt (gestion du temps), les personnas et les User Stories.
                  </p>

                </div>
              </div>

              <!-- Case 3 : Expérience acquise -->
              <div class="border-2 rounded-none border-grey w-full max-w-250 mx-auto text-left p-5 text-white coloured:bg-[#001f25b0] 
                transition-[background-color,color,border-color,border-radius,box-shadow] duration-500
                coloured:rounded-xl coloured:border-2 coloured:border-latice-blue coloured:shadow-[0_0_12px_var(--color-latice-sunny-dark)]">
                <h2 class="text-left text-3xl font-bold coloured:text-latice-sunny-dark">Expérience Acquise</h2>

                <div class="flex flex-col gap-4 justify-between items-center md:flex-row">

                  <p class="text-xl w-full min-w-70 max-w-[70%] coloured:text-latice-sunny">
                    Ce projet m'a apporté une première expérience concrète du développement d'une application complète en équipe. Il m'a permis d'améliorer ma maîtrise de Java, de développer mes compétences en débogage et de mieux comprendre les difficultés liées au travail en équipe et à la préparation d'un projet. Avec du recul, et grâce aux principes SOLID et pattern design du Gang of Four étudiés l'année suivante, j'ai également pris conscience de plusieurs problèmes de conception dans notre application. Cette expérience m'a ainsi permis de mieux comprendre l'importance d'un code bien structuré et maintenable.
                  </p>

                  <div
                    class="w-full aspect-square max-w-[60%] md:shrink-0 md:max-w-[30%] bg-contain bg-center bg-no-repeat
                    coloured:shadow-[0_0_10px_var(--color-latice-sunny)] transition-[border-color,box-shadow] duration-500"
                    :style="{ backgroundImage: `url(${bgBoardLatice})` }"
                    aria-hidden="true"
                  ></div>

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
                          href="https://github.com/ProgrameurGentil/latice"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Voir le dépôt GitHub du projet Latice, site externe"
                          class="cursor-pointer text-cyan-neon underline decoration-2 underline-offset-4 hover:text-grey-light"
                        >
                          Voir le dépôt GitHub (site externe)
                        </a>
                      </p>
                    </div>

                    <div class="flex flex-col gap-3 items-center justify-center md:flex-row">
                      <p class="w-[50%] text-center md:text-right coloured:text-latice-sunny-dark">
                        Règles du jeux Latice :
                      </p>
                      <p class="w-[50%] text-center md:text-left">
                        <a
                          href="https://boardgamegeek.com/video/88210/latice/how-to-play-latice"
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Voir les règles du jeu Latice sur BoardGameGeek, site externe"
                          class="cursor-pointer text-cyan-neon underline decoration-2 underline-offset-4 hover:text-grey-light"
                        >
                          Voir les règles sur BoardGameGeek (site externe)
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