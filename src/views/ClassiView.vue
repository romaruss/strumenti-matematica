<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import type { Classroom } from '@shared/tournament'
import { classroomApi } from '@/api/tournaments'
import GameButton from '@/components/ui/GameButton.vue'

const classes = ref<Classroom[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const editingId = ref<string | null>(null)
const formOpen = ref(false)
const form = reactive({ name: '', studentsText: '' })

const editing = computed(() => classes.value.find((item) => item.id === editingId.value) ?? null)

function parseStudents(value: string): string[] {
  return value
    .split(/\n|,|;/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function studentCount(value: string): number {
  return new Set(parseStudents(value).map((item) => item.toLocaleLowerCase('it'))).size
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    classes.value = await classroomApi.list()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile caricare le classi.'
  } finally {
    loading.value = false
  }
}

function resetForm() {
  editingId.value = null
  form.name = ''
  form.studentsText = ''
}

function openNew() {
  resetForm()
  formOpen.value = true
}

function closeForm() {
  formOpen.value = false
}

function startEdit(classroom: Classroom) {
  editingId.value = classroom.id
  form.name = classroom.name
  form.studentsText = classroom.students.join('\n')
  formOpen.value = true
}

async function submit() {
  error.value = ''
  const students = parseStudents(form.studentsText)
  if (!form.name.trim() || !students.length) {
    error.value = 'Inserisci il nome della classe e almeno un alunno.'
    return
  }

  saving.value = true
  try {
    if (editingId.value) {
      const updated = await classroomApi.update(editingId.value, {
        name: form.name.trim(),
        students,
      })
      const index = classes.value.findIndex((item) => item.id === updated.id)
      if (index >= 0) classes.value[index] = updated
    } else {
      const created = await classroomApi.create({ name: form.name.trim(), students })
      classes.value.unshift(created)
    }
    resetForm()
    closeForm()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile salvare la classe.'
  } finally {
    saving.value = false
  }
}

async function remove(classroom: Classroom) {
  if (!window.confirm(`Eliminare la classe "${classroom.name}"?`)) return
  error.value = ''
  try {
    await classroomApi.remove(classroom.id)
    classes.value = classes.value.filter((item) => item.id !== classroom.id)
    if (editingId.value === classroom.id) resetForm()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Impossibile eliminare la classe.'
  }
}

onMounted(load)
</script>

<template>
  <section class="page-wrap">
    <div class="page-toolbar">
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-bold text-brand-700 sm:text-3xl">
          Le mie classi 👩‍🏫
        </h1>
        <p class="hidden truncate text-sm text-slate-500 sm:block">
          Elenchi di alunni da usare nei campionati. Gli alunni non devono registrarsi.
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <GameButton class="lg:hidden" size="sm" @click="openNew">+ Nuova</GameButton>
        <RouterLink to="/campionati" class="hidden sm:block">
          <GameButton variant="secondary" size="sm">🏆 Campionati</GameButton>
        </RouterLink>
      </div>
    </div>

    <p v-if="error" class="mb-4 rounded-2xl bg-fun-red/10 p-3 font-semibold text-fun-red">
      {{ error }}
    </p>

    <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div class="space-y-3">
        <p v-if="loading" class="text-slate-500">Caricamento classi…</p>
        <div
          v-else-if="!classes.length"
          class="rounded-3xl bg-white p-6 text-center shadow-fun ring-1 ring-brand-100"
        >
          <p class="text-4xl">📋</p>
          <p class="mt-2 font-display text-xl font-bold text-slate-700">Nessuna classe ancora</p>
          <p class="mt-1 text-slate-500">Crea la prima classe con il pulsante “Nuova”.</p>
        </div>

        <article
          v-for="classroom in classes"
          :key="classroom.id"
          class="rounded-3xl bg-white p-5 shadow-fun ring-1 ring-brand-100"
          :class="editingId === classroom.id ? 'ring-2 ring-brand-400' : ''"
        >
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 class="font-display text-xl font-bold text-brand-700">{{ classroom.name }}</h2>
              <p class="text-sm text-slate-500">
                {{ classroom.students.length }} alunni · aggiornata
                {{ new Date(classroom.updatedAt).toLocaleDateString('it') }}
              </p>
            </div>
            <div class="flex gap-2">
              <GameButton variant="secondary" size="sm" @click="startEdit(classroom)">
                Modifica
              </GameButton>
              <GameButton variant="danger" size="sm" @click="remove(classroom)">
                Elimina
              </GameButton>
            </div>
          </div>
          <div class="mt-3 flex flex-wrap gap-1.5">
            <span
              v-for="student in classroom.students"
              :key="student"
              class="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700"
            >
              {{ student }}
            </span>
          </div>
        </article>
      </div>

      <div
        :class="
          formOpen
            ? 'fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-3 backdrop-blur-sm sm:items-center'
            : 'hidden'
        "
        class="lg:static lg:z-auto lg:block lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
        @click.self="closeForm"
      >
        <form
          class="app-card max-h-[92dvh] w-full overflow-y-auto p-4 lg:max-h-none lg:overflow-visible lg:p-5"
          @submit.prevent="submit"
        >
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-display text-xl font-bold text-brand-700">
              {{ editing ? `Modifica ${editing.name}` : 'Nuova classe' }}
            </h2>
            <button
              type="button"
              class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-lg font-bold text-brand-700 lg:hidden"
              aria-label="Chiudi"
              @click="closeForm"
            >
              X
            </button>
          </div>
          <label class="mt-3 block text-sm font-semibold text-slate-600">
            Nome classe
            <input v-model="form.name" class="fun-input mt-1" placeholder="es. 4ª B" />
          </label>
          <label class="mt-3 block text-sm font-semibold text-slate-600">
            Alunni (uno per riga)
            <textarea
              v-model="form.studentsText"
              class="fun-input mt-1 min-h-40 resize-y lg:min-h-48"
              placeholder="Anna Rossi&#10;Luca Bianchi&#10;Sofia Verdi"
            />
          </label>
          <p class="mt-1 text-sm text-slate-400">
            {{ studentCount(form.studentsText) }} alunni riconosciuti
          </p>
          <div class="mt-4 flex flex-wrap gap-2">
            <GameButton type="submit" :disabled="saving">
              {{ saving ? 'Salvataggio…' : editing ? 'Salva modifiche' : 'Crea classe' }}
            </GameButton>
            <GameButton v-if="editing" type="button" variant="secondary" @click="resetForm">
              Annulla
            </GameButton>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
