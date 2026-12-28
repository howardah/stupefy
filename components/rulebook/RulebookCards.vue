<script setup lang="ts">
import { DECK_INDEX, DECK_SIZE } from "~/utils/rulebook/card-index";
</script>

<template>
  <div class="stu-prose mb-6">
    <p>
      The deck has {{ DECK_SIZE }} cards. Cards with a purple border mostly stay in front of a
      player. Cards with a gray border are played and then discarded.
    </p>
    <p>
      Every card also carries a house crest. The houses are dealt out at random for each game, about
      a quarter of the deck to each, and matter when a card is turned over to see if it matches your
      house.
    </p>
  </div>
  <RulebookCardIndex :groups="DECK_INDEX" search-label="Search the cards" />
</template>
