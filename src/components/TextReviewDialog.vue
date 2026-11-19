<template>
  <BaseModal :open="open" title="Rever texto" @close="emit('close')">
    <p class="muted">Só as descrições e as notas são enviadas ao serviço LanguageTool para serem revistas.</p>

    <p v-if="loading" class="muted" role="status">A rever o texto...</p>
    <p v-else-if="error" class="alert error" role="alert">{{ error }}</p>
    <p v-else-if="!issueCount" class="alert success" role="status">Não foram encontrados erros.</p>

    <section v-for="entry in entries" :key="entry.id" class="review-field">
      <template v-if="entry.issues.length">
        <h3>{{ entry.label }}</h3>
        <p class="review-text">{{ entry.text }}</p>
        <ul class="review-list">
          <li v-for="issue in entry.issues" :key="`${issue.offset}-${issue.length}-${issue.message}`">
            <p>
              <strong>{{ entry.text.slice(issue.offset, issue.offset + issue.length) || '(espaço)' }}</strong>
              <span class="muted">{{ issue.message }}</span>
            </p>
            <div class="row">
              <button
                v-for="replacement in issue.replacements"
                :key="replacement"
                type="button"
                class="btn sm"
                @click="apply(entry, issue, replacement)"
              >
                {{ replacement || 'Remover' }}
              </button>
              <button type="button" class="btn sm quiet" @click="ignore(entry, issue)">Ignorar</button>
            </div>
          </li>
        </ul>
      </template>
    </section>

    <template #footer>
      <p class="muted review-credit">Revisão por <a href="https://languagetool.org" target="_blank" rel="noopener">LanguageTool</a></p>
      <button type="button" class="btn primary" @click="emit('close')">Concluir</button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import { checkText } from '../services/languageTool'

const props = defineProps({
  open: { type: Boolean, default: false },
  fields: { type: Array, default: () => [] }
})

const emit = defineEmits(['close', 'apply'])

const entries = ref([])
const loading = ref(false)
const error = ref('')

const issueCount = computed(() => entries.value.reduce((sum, entry) => sum + entry.issues.length, 0))

const run = async () => {
  entries.value = []
  error.value = ''
  loading.value = true

  try {
    for (const field of props.fields) {
      const issues = await checkText(field.text)
      entries.value.push({ ...field, issues })
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const apply = (entry, issue, replacement) => {
  const delta = replacement.length - issue.length

  entry.text = entry.text.slice(0, issue.offset) + replacement + entry.text.slice(issue.offset + issue.length)
  entry.issues = entry.issues
    .filter((item) => item !== issue && (item.offset >= issue.offset + issue.length || item.offset + item.length <= issue.offset))
    .map((item) => (item.offset > issue.offset ? { ...item, offset: item.offset + delta } : item))

  emit('apply', entry.id, entry.text)
}

const ignore = (entry, issue) => {
  entry.issues = entry.issues.filter((item) => item !== issue)
}

watch(() => props.open, (isOpen) => {
  if (isOpen) {
    run()
  }
})
</script>
