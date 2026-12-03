<script setup>
import { useRouter } from 'vue-router'
import { useConditionsStore } from '@/stores/conditions'

// 導覽列「保險比價」：有填過條件就回到最近的比較頁，否則先選類別
const router = useRouter()
const last = useConditionsStore().lastCategory()
router.replace(last ? `/compare/${last}` : '/select')
</script>

<template>
  <div class="pt-40 pb-40 text-center text-neutral-400">前往比價頁面…</div>
</template>
