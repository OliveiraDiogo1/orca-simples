<template>
  <BaseModal :open="state.open" :title="isEditing ? 'Editar cliente' : 'Novo cliente'" @close="hide">
    <form id="client-form" class="fgrid" novalidate @submit.prevent="save">
      <div class="full">
        <label class="l" for="cf-name">Nome <span class="req">*</span></label>
        <input id="cf-name" ref="nameRef" v-model="form.name" v-tidy:name class="field" :aria-invalid="Boolean(errors.name)" autocomplete="off" />
        <p v-if="errors.name" class="err">{{ errors.name }}</p>
      </div>
      <div>
        <label class="l" for="cf-type">Tipo</label>
        <select id="cf-type" v-model="form.is_company" class="field block">
          <option :value="false">Particular</option>
          <option :value="true">Empresa</option>
        </select>
      </div>
      <div>
        <label class="l" for="cf-nif">NIF</label>
        <input id="cf-nif" v-model="form.nif" class="field num" inputmode="numeric" maxlength="11" :aria-invalid="Boolean(errors.nif)" />
        <p v-if="errors.nif" class="err">{{ errors.nif }}</p>
      </div>
      <div>
        <label class="l" for="cf-email">Email</label>
        <input id="cf-email" v-model="form.email" class="field" type="email" :aria-invalid="Boolean(errors.email)" />
        <p v-if="errors.email" class="err">
          {{ errors.email }}
          <router-link v-if="duplicate" class="inline-link" :to="`/clientes/${duplicate.id}`" @click="hide">{{ duplicate.name }}</router-link>
        </p>
      </div>
      <div>
        <label class="l" for="cf-phone">Telefone</label>
        <input id="cf-phone" v-model="form.phone" class="field" type="tel" />
      </div>
      <div class="full">
        <label class="l" for="cf-address">Morada</label>
        <AddressInput id="cf-address" v-model="form.address" @select="applyAddress" />
      </div>
      <div>
        <label class="l" for="cf-postal">Código postal</label>
        <input id="cf-postal" v-model="form.postal_code" class="field" placeholder="1234-567" />
      </div>
      <div>
        <label class="l" for="cf-locality">Localidade</label>
        <input id="cf-locality" v-model="form.locality" v-tidy:name class="field" />
      </div>
    </form>
    <template #footer>
      <button type="button" class="btn" @click="hide">Cancelar</button>
      <button type="submit" form="client-form" class="btn primary" :disabled="saving">
        {{ saving ? 'A guardar...' : isEditing ? 'Guardar alterações' : 'Adicionar cliente' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AddressInput from './AddressInput.vue'
import BaseModal from './BaseModal.vue'
import { useClientForm } from '../composables/useOverlays'
import { useStore } from '../composables/useStore'
import { useToast } from '../composables/useToast'
import { normalizeText } from '../utils/text'
import { isValidEmail, isValidNif } from '../utils/validation'

const router = useRouter()
const toast = useToast()
const store = useStore()
const { state, hide } = useClientForm()

const nameRef = ref(null)
const saving = ref(false)
const duplicate = ref(null)
const errors = reactive({ name: '', nif: '', email: '' })
const form = reactive({ name: '', is_company: false, nif: '', email: '', phone: '', address: '', postal_code: '', locality: '' })

const isEditing = computed(() => Boolean(state.value.clientId))

const fill = (client) => {
  form.name = client?.name || ''
  form.is_company = Boolean(client?.is_company)
  form.nif = client?.nif || ''
  form.email = client?.email || ''
  form.phone = client?.phone || ''
  form.address = client?.address || ''
  form.postal_code = client?.postal_code || ''
  form.locality = client?.locality || ''
  errors.name = ''
  errors.nif = ''
  errors.email = ''
  duplicate.value = null
}

watch(() => state.value.open, async (open) => {
  if (open) {
    fill(store.clientById(state.value.clientId))
    await nextTick()
    nameRef.value?.focus()
  }
})

const applyAddress = (suggestion) => {
  if (suggestion.postal) {
    form.postal_code = suggestion.postal
  }

  if (suggestion.locality) {
    form.locality = suggestion.locality
  }
}

const validate = () => {
  errors.name = form.name.trim() ? '' : 'Indique o nome do cliente.'
  errors.nif = isValidNif(form.nif) ? '' : 'O NIF não é válido.'
  errors.email = ''
  duplicate.value = null

  const email = form.email.trim()

  if (!isValidEmail(email)) {
    errors.email = 'O email não é válido.'
  } else if (email) {
    duplicate.value = store.clients.value.find((client) => client.id !== state.value.clientId && normalizeText(client.email) === normalizeText(email)) || null
    errors.email = duplicate.value ? 'Já existe um cliente com este email:' : ''
  }

  return !errors.name && !errors.nif && !errors.email
}

const save = async () => {
  if (!validate()) {
    return
  }

  saving.value = true

  try {
    const wasNew = !isEditing.value
    const client = await store.saveClient({
      name: form.name.trim(),
      is_company: form.is_company,
      nif: form.nif.replace(/\s/g, ''),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      postal_code: form.postal_code.trim(),
      locality: form.locality.trim()
    }, state.value.clientId)

    toast.success(wasNew ? 'Cliente adicionado.' : 'Cliente atualizado.')
    hide()

    if (wasNew) {
      router.push(`/clientes/${client.id}`)
    }
  } catch (err) {
    console.error('Erro ao guardar cliente:', err)
    toast.error('Não foi possível guardar o cliente. Tente novamente.')
  } finally {
    saving.value = false
  }
}
</script>
