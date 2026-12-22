<script setup lang="ts">
import Phaser from "phaser";
import { h, onBeforeUnmount, ref } from "vue";
import { LaticeMemoryGameScene } from "../game/scenes/LaticeMemoryGameScene";
import ProjectHeader from "../components/ProjectHeader.vue";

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
      backgroundColor: "#404040",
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
  <div class="project-game-page w-full bg-grey-halfdark">
    <ProjectHeader
      title="Latice"
      :header-style="{
        default:
          'border-b-grey-dark bg-grey-halfdark text-grey-light',
        colored:
          'border-b-grey-light bg-grey text-grey-light',
      }"
      :on-game="toggleGame"
    />

    <div class="project-game-stage">
      <div
        ref="laticeGameContainer"
        class="project-game-container"
        :class="{
          'project-game-container--revealed':
            isGameVisible && !isGameTransitioning,
        }"
      />

      <div
        class="project-game-page-content flex flex-col gap-4 bg-grey-halfdark bough:bg-nightsky-dark pb-5"
        :class="{ 'project-game-page-content--hidden': isGameVisible }"
      >

      <!-- Case 0 : Résumé en tableau -->
      <div class="w-[calc(100%-2.5rem)] max-w-250 mx-auto p-5 text-white mt-5">
          <h2 class="text-left text-3xl font-bold mb-4">Résumé</h2>

          <table class="w-full text-xl border-collapse border-2 border-grey">
            <tbody class="[&_th]:text-left [&_td]:text-right [&_tr]:w-full [&_th]:w-[20%] [&_td]:w-[30%] [&_th]:pl-10 [&_td]:pr-10">
              <tr class="border-b-2 border-grey">
                <th class="p-2 font-bold">Date</th>
                <td class="p-2 border-r-2 border-grey">Début 2025</td>
                <th class="p-2 font-bold">Expérience</th>
                <td class="p-2">conception logicielle</td>
              </tr>

              <tr class="border-b-2 border-grey">
                <th class="p-2 font-bold">IDE</th>
                <td class="p-2 border-r-2 border-grey">eclipse</td>
                <th class="p-2 font-bold">//</th>
                <td class="p-2">réalisation</td>
              </tr>

              <tr class="border-b-2 border-grey">
                <th class="p-2 font-bold">Langage</th>
                <td class="p-2 border-r-2 border-grey">Java et JavaFX</td>
                <th class="p-2 font-bold">//</th>
                <td class="p-2">Gestion de projet</td>
              </tr>

              <tr>
                <th class="p-2 font-bold">IA</th>
                <td class="p-2 border-r-2 border-grey">Documentation</td>
                <th class="p-2 font-bold">//</th>
                <td class="p-2">Qualité de développement</td>
              </tr>
            </tbody>
          </table>
      </div>

        <!-- case 1 -->
    <div class="border-2 border-grey w-[calc(100%-2.5rem)] max-w-250 mx-auto text-center p-5 text-white mt-5">
      <h2 class="text-left text-3xl font-bold">Contexte</h2>
      <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
        <p class="text-xl text-left w-full min-w-70 max-w-[70%]">Dans le cadre de notre BUT Informatique, nous avons été amenés à développer en équipe une version numérique du jeu de société Latice, à l'aide des technologies Java et JavaFX. Ce projet pédagogique avait pour objectif de nous faire apprendre et appliquer ce que l'on avait appris dans un projet de conception et réalisation logiciel. Il s'agissait de concevoir une application permettant de retrouver les mécaniques du jeu original dans un environnement numérique.</p>
        <div class="flex gap-3 text-xl">
          <div class="flex flex-col gap-3 text-right w-23">
            <p class="">Année :</p>
            <p class="">Langage :</p>
            <p class="">IDE :</p>
            <p class="">Equipe :</p>
          </div>
          <div class="flex flex-col gap-3 text-left w-32">
            <p class="">début 2025</p>
            <p class="">Java et JavaFX</p>
            <p class="">eclipse</p>
            <p class="">3 personnes</p>
          </div>
        </div>
      </div>
    </div>

    <!-- case 2 -->
    <div class="border-2 border-grey w-[calc(100%-2.5rem)] max-w-250 mx-auto text-left p-5 text-white">
      <h2 class="text-left text-3xl font-bold">Mon rôle</h2>
      <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
        <div class="flex gap-3 text-xl w-[30%] min-w-44">
          <div class="flex flex-col gap-8 text-left">
            <p class="">Développeur backend</p>
            <p class="">Responsable qualité</p>
            <p class="">Gestion de projet</p>
            <p class="">Illustrateur</p>
          </div>
        </div>
        <p class="text-xl w-full min-w-70 max-w-[70%]">
          Lors de ce projet, j'ai notamment travaillé sur les différentes classes permettant au jeu de fonctionner. Avec le diagramme de classes UML du projet, dans une architecture MVC, j'ai donc réaliser des classes tel que le plateau, les tuiles, la pioche et la main. J'ai notament réaliser la vérification des règles de placement des tuiles, qui représentait l'une des parties les plus complexes que j'ai eu à développer. J'ai également participé à l'organisation du travail en équipe, depuis les premières analyses du projet jusqu'à la répartition des rôles. Pour cela, j'ai été amené à expérimenter plusieurs outils tel que les SWOT (Forces, Faiblesses,  Opportunités, Menaces), le CQQCOQP (Comment?, Qui?, Quand?, Combien?, Où?, Quoi?, Pourquoi?), le diagramme de Gantt (gestion du temps), les personnas et les User Stories.
        </p>
      </div>
    </div>

    <!-- case 3 -->
    <div class="border-2 border-grey w-[calc(100%-2.5rem)] max-w-250 mx-auto text-left p-5 text-white">
      <h2 class="text-left text-3xl font-bold">Expérience Acquise</h2>
      <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
        <p class="text-xl w-full min-w-70 max-w-[70%]">
          Ce projet m'a apporté une première expérience concrète du développement d'une application complète en équipe. Il m'a permis d'améliorer ma maîtrise de Java, de développer mes compétences en débogage et de mieux comprendre les difficultés liées au travail en équipe et à la préparation d'un projet. Avec du recul, et grâce aux principes SOLID et pattern design du Gang of Four étudiés l'année suivante, j'ai également pris conscience de plusieurs problèmes de conception dans notre application. Cette expérience m'a ainsi permis de mieux comprendre l'importance d'un code bien structuré et maintenable.
        </p>
      </div>
    </div>

    <!-- case 4 -->
    <div class="border-2 border-grey w-[calc(100%-2.5rem)] max-w-250 mx-auto text-left p-5 text-white">
      <h2 class="text-left text-3xl font-bold">Petits Plus</h2>
      <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
        <div class="flex flex-col gap-5 text-xl w-full">
          <div class="flex flex-col gap-3 text-left md:flex-row">
            <p class="min-w-55">Annectdote marquante : </p>
            <p class="min-w-50">Un camarade avait fait l'erreur d'utiliser un chemin absolu au lieu d'un chemin relatif, et il nous à fallut 3 mois pour trouver l'erreur.</p>
          </div>
          <div class="flex flex-col gap-3 text-left md:flex-row">
            <p class="min-w-55">Prévu mais pas fait : </p>
            <p class="min-w-50">Il était prévu de rajouter une fonctionnalité pour changer le thème du jeu. Le thème étant l'océan, nous voulions ajouter un thème médiéval.</p>
          </div>
          <div class="flex flex-col gap-3 text-left md:flex-row">
            <p class="min-w-55">Utilisation de l'IA : </p>
            <p class="min-w-50">Je n'ai pas utiliser l'IA dans ce projet pour du code, mais uniquement pour me documenter.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- case 5 -->
    <div class="border-2 border-grey w-[calc(100%-2.5rem)] max-w-250 mx-auto text-left p-5 text-white">
      <h2 class="text-left text-3xl font-bold">Liens</h2>
      <div class="flex flex-col gap-4 justify-between items-center md:flex-row">
        <div class="flex flex-col gap-5 text-xl w-full">
          <div class="flex flex-col gap-3 items-center justify-center md:flex-row">
            <p class="w-[50%] text-center md:text-right">Git : </p>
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
            <p class="w-[50%] text-center md:text-right">Règles du jeux Latice : </p>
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

      <div
        aria-hidden="true"
        class="project-game-wipe"
        :class="{ 'project-game-wipe--active': isGameVisible }"
        @transitionend="finishGameTransition"
      />

    </div>
  </div>
</template>