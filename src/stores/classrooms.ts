import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { Classroom, ClassroomInput } from '@shared/tournament';
import { classroomApi } from '@/api/tournaments';

export const useClassroomsStore = defineStore('classrooms', () => {
  const classes = ref<Classroom[]>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');
  let loadPromise: Promise<void> | null = null;

  async function load(force = false): Promise<void> {
    if (loaded.value && !force) return;
    if (loadPromise) return loadPromise;

    loading.value = true;
    error.value = '';
    loadPromise = classroomApi
      .list()
      .then((items) => {
        classes.value = items;
        loaded.value = true;
      })
      .catch((err: unknown) => {
        classes.value = [];
        error.value =
          err instanceof Error ? err.message : 'Impossibile caricare le classi.';
      })
      .finally(() => {
        loading.value = false;
        loadPromise = null;
      });

    return loadPromise;
  }

  async function create(input: ClassroomInput): Promise<Classroom> {
    const created = await classroomApi.create(input);
    classes.value = [created, ...classes.value.filter((item) => item.id !== created.id)];
    loaded.value = true;
    return created;
  }

  async function update(id: string, input: ClassroomInput): Promise<Classroom> {
    const updated = await classroomApi.update(id, input);
    const index = classes.value.findIndex((item) => item.id === updated.id);
    if (index >= 0) classes.value[index] = updated;
    else classes.value = [...classes.value, updated];
    loaded.value = true;
    return updated;
  }

  async function remove(id: string): Promise<void> {
    await classroomApi.remove(id);
    classes.value = classes.value.filter((item) => item.id !== id);
    loaded.value = true;
  }

  function reset() {
    classes.value = [];
    loaded.value = false;
    error.value = '';
  }

  return { classes, loading, loaded, error, load, create, update, remove, reset };
});
