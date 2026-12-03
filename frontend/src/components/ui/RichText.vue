<script setup>
import { computed } from 'vue'
import { parseTermText } from '@/logic/text'
import TermLink from './TermLink.vue'

// 渲染含 {{term:id}} 標記的文字（design D10）
const props = defineProps({ text: { type: String, default: '' } })
const parts = computed(() => parseTermText(props.text))
</script>

<template>
  <span><template v-for="(p, i) in parts" :key="i"><TermLink v-if="p.termId" :id="p.termId" /><template v-else>{{ p.text }}</template></template></span>
</template>
