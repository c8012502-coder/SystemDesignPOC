<script setup>
defineProps({ steps: { type: Array, required: true }, current: { type: Number, required: true } })
</script>

<template>
  <ol class="flex items-center gap-2 md:gap-4" aria-label="填寫進度">
    <li v-for="(s, i) in steps" :key="s" class="flex items-center gap-2 md:gap-4 flex-1 last:flex-none">
      <div class="flex items-center gap-3">
        <span
          class="w-9 h-9 rounded-full grid place-items-center text-sm font-black shrink-0 transition-all duration-500"
          :class="i < current ? 'bg-[#2a2a2a] text-[#f5ede6]' : i === current ? 'bg-[#2a2a2a] text-[#f5ede6] ring-4 ring-[#2a2a2a]/15' : 'border border-neutral-300 text-neutral-400'"
          :aria-current="i === current ? 'step' : undefined"
        >
          {{ i < current ? '✓' : i + 1 }}
        </span>
        <span class="hidden sm:inline text-xs font-bold tracking-widest" :class="i <= current ? '' : 'text-neutral-400'">{{ s }}</span>
      </div>
      <span v-if="i < steps.length - 1" class="h-px flex-1 transition-colors duration-500" :class="i < current ? 'bg-[#2a2a2a]' : 'bg-neutral-300'" />
    </li>
  </ol>
</template>
