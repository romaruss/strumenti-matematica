<script setup lang="ts">
import { useRouter } from 'vue-router'
import LavagnaApp from '@lavagna/LavagnaApp.vue'

const router = useRouter()

function goBack(): void {
  router.push('/')
}
</script>

<template>
  <LavagnaApp mode="sidecar" @back="goBack" />
</template>
