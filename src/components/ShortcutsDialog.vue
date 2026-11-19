<template>
  <BaseModal :open="open" title="Atalhos de teclado" variant="narrow-dialog" @close="hide">
    <div class="shortcuts">
      <template v-for="row in ROWS" :key="row.label">
        <span>{{ row.label }}</span>
        <span>
          <template v-for="(key, index) in row.keys" :key="key">
            <kbd>{{ key }}</kbd>
            <template v-if="index < row.keys.length - 1">{{ ' ' }}</template>
          </template>
        </span>
      </template>
    </div>
    <template #footer>
      <button type="button" class="btn" @click="hide">Fechar</button>
    </template>
  </BaseModal>
</template>

<script setup>
import BaseModal from './BaseModal.vue'
import { useHelp } from '../composables/useOverlays'

const { open, hide } = useHelp()

const ROWS = [
  { label: 'Procurar em tudo', keys: ['Ctrl', 'K'] },
  { label: 'Novo orçamento', keys: ['N'] },
  { label: 'Procurar na lista atual', keys: ['/'] },
  { label: 'Ir para o painel', keys: ['G', 'P'] },
  { label: 'Ir para orçamentos', keys: ['G', 'O'] },
  { label: 'Ir para clientes', keys: ['G', 'C'] },
  { label: 'Mostrar atalhos', keys: ['?'] }
]
</script>
