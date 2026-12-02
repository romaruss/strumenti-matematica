import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/AppHome.vue'),
    },
    {
      path: '/operazioni',
      name: 'operazioni',
      component: () => import('@/games/EstrazioneOperazioni.vue'),
    },
    {
      path: '/armadio-100',
      name: 'armadio100',
      component: () => import('@/games/NumeriArmadio100.vue'),
    },
    {
      path: '/tabelline',
      name: 'tabelline',
      component: () => import('@/games/Tabelline.vue'),
    },
    {
      path: '/somme',
      name: 'somme',
      component: () => import('@/games/SommeAMemoria.vue'),
    },
    {
      path: '/schede',
      name: 'schede',
      component: () => import('@/views/SchedeCatalog.vue'),
    },
    {
      path: '/schede/canva',
      name: 'canva-import',
      component: () => import('@/views/CanvaImport.vue'),
    },
    {
      path: '/schede/attivita/nuova',
      name: 'attivita-nuova',
      component: () => import('@/views/AttivitaEditor.vue'),
    },
    {
      path: '/schede/attivita/:id',
      name: 'attivita-modifica',
      component: () => import('@/views/AttivitaEditor.vue'),
    },
    {
      path: '/schede/:id',
      name: 'scheda-editor',
      component: () => import('@/views/SchedeEditor.vue'),
    },
  ],
})

export default router
