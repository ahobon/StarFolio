<script setup lang="ts">
import { h } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<template>
  <div class="flex flex-col gap-4 bg-grey-halfdark bough:bg-nightsky-dark pb-5">
    <!-- header -->
    <div class="bough:bg-nightsky border-b-5 border-b-grey-dark bough:border-b-nightsky-light text-white w-full text-left justify-start px-5 ">
      <h1>Qui suis-je?</h1>
    </div>

    <!-- case 1 -->
    <div class="border-2 border-grey mx-5">
      <h2>Patate</h2>
      <p>Bonjour, je suis un développeur... ou presque!</p>
    </div>

    <!-- case 2 -->
    <div class="border-2 border-grey-dark mx-5">
      <h2>Patate</h2>
      <p>Bonjour, je suis un développeur... ou presque!</p>
    </div>

    <!-- case 3 -->
    <div class="border-2 border-grey mx-5">
      <h2>Patate</h2>
      <p>Bonjour, je suis un développeur... ou presque!</p>
    </div>


  </div>
</template>