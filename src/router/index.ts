import { createRouter, createWebHistory } from 'vue-router';
import type { AccessRole } from '@shared/roles';
import { GAMES } from '@/config/games';
import { useAuthStore } from '@/stores/auth';
import { useGameAccessStore } from '@/stores/gameAccess';

const gameRoutes = new Set(GAMES.map((game) => game.to));

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/AppHome.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/classi',
      name: 'classi',
      component: () => import('@/views/ClassiView.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/estrazione-nomi',
      name: 'estrazione-nomi',
      component: () => import('@/views/EstrazioneNomiView.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/timer',
      name: 'timer',
      component: () => import('@/views/TimerToolView.vue'),
    },
    {
      path: '/lavagna',
      name: 'lavagna',
      component: () => import('@/views/LavagnaView.vue'),
    },
    {
      path: '/campionati',
      name: 'campionati',
      component: () => import('@/views/CampionatiView.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/campionati/nuovo',
      name: 'campionato-nuovo',
      component: () => import('@/views/CampionatoNuovoView.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/campionati/:id',
      name: 'campionato-dettaglio',
      component: () => import('@/views/CampionatoDettaglioView.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/operazioni',
      name: 'operazioni',
      component: () => import('@/games/EstrazioneOperazioni.vue'),
    },
    {
      path: '/equivalenze',
      name: 'equivalenze',
      component: () => import('@/games/GiocoEquivalenze.vue'),
    },
    {
      path: '/armadio-100',
      name: 'armadio100',
      component: () => import('@/games/NumeriArmadio100.vue'),
    },
    {
      path: '/tabelline',
      name: 'tabelline',
      component: () => import('@/games/GiocoTabelline.vue'),
    },
    {
      path: '/somme',
      name: 'somme',
      component: () => import('@/games/SommeAMemoria.vue'),
    },
    {
      path: '/quantita-a-occhio',
      name: 'quantita-a-occhio',
      component: () => import('@/games/QuantitaAOcchio.vue'),
    },
    {
      path: '/problemi-visivi',
      name: 'problemi-visivi',
      component: () => import('@/games/MathVisualGen.vue'),
    },
    {
      path: '/verbi-coniugazione',
      name: 'verbi-coniugazione',
      component: () => import('@/games/ConiugaVerbi.vue'),
    },
    {
      path: '/verbi-forma',
      name: 'verbi-forma',
      component: () => import('@/games/TrovaFormaVerbo.vue'),
    },
    {
      path: '/verbi-caratteristiche',
      name: 'verbi-caratteristiche',
      component: () => import('@/games/IndovinaCaratteristicheVerbo.vue'),
    },
    {
      path: '/gioco/:slug',
      name: 'gioco-catalogo',
      component: () => import('@/views/CatalogGameView.vue'),
    },
    {
      path: '/calendario-avvento',
      name: 'calendario-avvento',
      component: () => import('@/views/CalendarioAvvento.vue'),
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
      meta: { minRole: 'premium' },
    },
    {
      path: '/schede/attivita/nuova',
      name: 'attivita-nuova',
      component: () => import('@/views/AttivitaEditor.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/schede/attivita/:id',
      name: 'attivita-modifica',
      component: () => import('@/views/AttivitaEditor.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/schede/:id',
      name: 'scheda-editor',
      component: () => import('@/views/SchedeEditor.vue'),
      meta: { minRole: 'registered' },
    },
    {
      path: '/admin/utenti',
      name: 'admin-users',
      component: () => import('@/views/AdminUsersView.vue'),
      meta: { minRole: 'admin' },
    },
    {
      path: '/admin/giochi',
      name: 'admin-games',
      component: () => import('@/views/AdminGamesView.vue'),
      meta: { minRole: 'admin' },
    },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  await auth.waitUntilReady();

  const required = to.meta.minRole as AccessRole | undefined;
  if (required && required !== 'public') {
    if (!auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } };
    }
    if (!auth.canAccess(required)) {
      return { name: 'home', query: { denied: required } };
    }
  }

  const isGameRoute = gameRoutes.has(to.path) || to.name === 'gioco-catalogo';
  if (to.name === 'home' || isGameRoute) {
    const gameAccess = useGameAccessStore();
    await gameAccess.load();
    if (isGameRoute && !gameAccess.canAccessGame(to.path)) {
      return { name: 'home', query: { denied: gameAccess.levelFor(to.path) } };
    }
  }

  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'home' };
  }

  return true;
});

export default router;
