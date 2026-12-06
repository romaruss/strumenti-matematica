import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Subject } from '@shared/schema'
import { SUBJECTS } from '@/config/subjects'

function parseSubject(value: unknown): Subject | '' {
  return typeof value === 'string' && SUBJECTS.some((subject) => subject.value === value)
    ? (value as Subject)
    : ''
}

function parseGrade(value: unknown): number | null {
  const grade = Number(value)
  return Number.isInteger(grade) && grade >= 1 && grade <= 5 ? grade : null
}

export function useCatalogFilters() {
  const route = useRoute()
  const router = useRouter()
  const subject = ref<Subject | ''>(parseSubject(route.query.subject))
  const grade = ref<number | null>(parseGrade(route.query.grade))
  let syncing = false

  watch([subject, grade], () => {
    if (syncing) return

    const query = { ...route.query }
    if (subject.value) query.subject = subject.value
    else delete query.subject
    if (grade.value) query.grade = String(grade.value)
    else delete query.grade

    void router.replace({ query })
  })

  watch(
    () => [route.query.subject, route.query.grade] as const,
    () => {
      syncing = true
      subject.value = parseSubject(route.query.subject)
      grade.value = parseGrade(route.query.grade)
      void nextTick(() => {
        syncing = false
      })
    },
  )

  const hasFilters = computed(() => Boolean(subject.value || grade.value))
  const subjectName = computed(
    () => SUBJECTS.find((item) => item.value === subject.value)?.label ?? 'Tutte le materie',
  )

  function clear() {
    subject.value = ''
    grade.value = null
  }

  return { subject, grade, hasFilters, subjectName, clear }
}

export function matchesCatalogFilters(
  item: { subject: Subject; grade: number[] },
  subject: Subject | '',
  grade: number | null,
): boolean {
  if (subject && item.subject !== subject) return false
  if (grade && !item.grade.includes(grade)) return false
  return true
}
