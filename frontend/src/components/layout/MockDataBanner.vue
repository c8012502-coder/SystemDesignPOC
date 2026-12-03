<script setup>
import { Icon } from '@iconify/vue'
</script>

<template>
  <div class="flex items-start md:items-center gap-3 px-5 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs md:text-sm" role="note">
    <Icon icon="lucide:flask-conical" class="text-lg shrink-0" />
    <span>目前為<strong>模擬資料</strong>，公司與方案皆為虛構，非實際保險商品。<RouterLink to="/data-sources" class="underline underline-offset-4 ml-1">資料來源說明</RouterLink></span>
  </div>
</template>
