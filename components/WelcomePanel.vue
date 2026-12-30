<template>
  <section
    class="stu-panel flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between"
    aria-labelledby="lobby-title"
  >
    <div>
      <h2 id="lobby-title" class="stu-heading text-3xl">Lobby</h2>
      <p class="mt-1 text-ink-soft">
        Create a new room for your group, or join one that is already open.
      </p>
    </div>
    <div class="flex shrink-0 flex-wrap gap-3">
      <UButton color="primary" label="Create room" size="xl" to="/room/create" />
      <UButton color="primary" variant="outline" label="Join room" size="xl" to="/room/join" />
    </div>
  </section>
</template>
