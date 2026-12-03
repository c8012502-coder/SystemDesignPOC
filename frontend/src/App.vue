<script setup>
import { onMounted } from 'vue'
import AppNav from '@/components/layout/AppNav.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import AiAssistant from '@/components/layout/AiAssistant.vue'
import TermModal from '@/components/ui/TermModal.vue'
import { useCatalogStore } from '@/stores/catalog'

const catalog = useCatalogStore()
onMounted(() => catalog.loadAll())
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <AppNav class="no-print" />
    <main class="flex-1">
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter class="no-print" />
    <AiAssistant class="no-print" />
    <TermModal />
  </div>
</template>
