<script setup>
import { computed } from 'vue'
import { useCatalogStore } from '@/stores/catalog'

// 可點擊的術語：點擊後於原頁面開啟說明視窗（term-glossary）
const props = defineProps({ id: { type: String, required: true }, label: String })
const catalog = useCatalogStore()
const text = computed(() => props.label || catalog.termById[props.id]?.name.replace(/（.*）/, '') || props.id)
</script>

<template>
  <button type="button" class="term-link" :title="`點擊查看「${text}」的白話解釋`" @click.stop="catalog.openTerm(id)">{{ text }}</button>
</template>
