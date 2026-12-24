<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import LavagnaApp from '@lavagna/LavagnaApp.vue'
import '@lavagna/style.css'

const router = useRouter()

function goBack(): void {
  router.push('/')
}

onMounted(() => {
  if ('fonts' in document) {
    void document.fonts.load("600 42px 'Patrick Hand'").catch(() => undefined)
  }
})
</script>

<template>
  <LavagnaApp mode="sidecar" @back="goBack" />
</template>
