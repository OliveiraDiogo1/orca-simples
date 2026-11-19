<template>
  <div class="narrow">
    <PageHeader title="Perfil e empresa" subtitle="Estes dados aparecem nos orçamentos e nos PDF que enviar." />

    <div v-if="loading" class="stack-sections" aria-busy="true">
      <div class="skeleton" style="height: 320px"></div>
      <div class="skeleton" style="height: 160px"></div>
    </div>

    <div v-else class="stack-sections">
      <section class="box" aria-labelledby="h-company">
        <div class="box-head"><h2 id="h-company">Dados da empresa</h2></div>
        <form class="box-body" novalidate @submit.prevent="handleUpdateProfile">
          <div class="fgrid">
            <div class="full">
              <label for="company_name" class="l">Nome da empresa</label>
              <input id="company_name" v-model="editForm.company_name" v-tidy:name class="field" autocomplete="organization" />
            </div>
            <div>
              <label for="full_name" class="l">Nome do responsável</label>
              <input id="full_name" v-model="editForm.full_name" v-tidy:name class="field" autocomplete="name" />
            </div>
            <div>
              <label for="nif" class="l">NIF</label>
              <input id="nif" v-model="editForm.nif" class="field num" inputmode="numeric" maxlength="11" :aria-invalid="Boolean(errors.nif)" />
              <p v-if="errors.nif" class="err">{{ errors.nif }}</p>
            </div>
            <div>
              <label for="email" class="l">Email</label>
              <input id="email" :value="accountEmail" type="email" class="field" disabled />
              <p class="help">O email da conta não pode ser alterado.</p>
            </div>
            <div>
              <label for="phone" class="l">Telefone</label>
              <input id="phone" v-model="editForm.phone" class="field" type="tel" autocomplete="tel" />
            </div>
            <div class="full">
              <label for="address" class="l">Morada</label>
              <AddressInput id="address" v-model="editForm.address" @select="applyAddress" />
              <p class="help">Inclua o código postal e a localidade, por exemplo: Rua da Prata, 112, 1100-420 Lisboa.</p>
            </div>
          </div>
          <p v-if="profileError" class="alert error mt-3" role="alert">{{ profileError }}</p>
          <div class="mt-4">
            <button type="submit" class="btn primary" :disabled="updating">{{ updating ? 'A guardar...' : 'Guardar alterações' }}</button>
          </div>
        </form>
      </section>

      <section class="box" aria-labelledby="h-logo">
        <div class="box-head">
          <div>
            <h2 id="h-logo">Logótipo</h2>
            <p>Aparece no cabeçalho dos orçamentos e dos PDF.</p>
          </div>
        </div>
        <div class="box-body row" style="align-items: center; gap: 20px">
          <div class="logo-box">
            <img v-if="logoUrl" :src="logoUrl" alt="Logótipo atual" />
            <AppIcon v-else name="camera" />
          </div>
          <div>
            <input ref="logoInput" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" @change="handleLogoUpload" />
            <div class="row">
              <button type="button" class="btn" :disabled="uploadingLogo" @click="logoInput.click()">
                <AppIcon name="camera" />
                {{ uploadingLogo ? 'A enviar...' : logoUrl ? 'Substituir logótipo' : 'Carregar logótipo' }}
              </button>
              <button v-if="logoUrl" type="button" class="btn danger quiet" @click="deleteLogo">Remover</button>
            </div>
            <p class="help">PNG, JPG ou WebP, até 5 MB.</p>
          </div>
        </div>
      </section>

      <section class="box" aria-labelledby="h-security">
        <div class="box-head"><h2 id="h-security">Segurança</h2></div>
        <form class="box-body" novalidate @submit.prevent="handleChangePassword">
          <div class="fgrid">
            <div>
              <label for="new_password" class="l">Nova palavra-passe</label>
              <input id="new_password" v-model="passwordForm.new_password" type="password" class="field" autocomplete="new-password" />
              <p class="help">Mínimo de {{ MIN_PASSWORD_LENGTH }} caracteres.</p>
            </div>
            <div>
              <label for="confirm_password" class="l">Confirmar palavra-passe</label>
              <input id="confirm_password" v-model="passwordForm.confirm_password" type="password" class="field" autocomplete="new-password" />
            </div>
          </div>
          <p v-if="passwordError" class="alert error mt-3" role="alert">{{ passwordError }}</p>
          <div class="mt-4">
            <button type="submit" class="btn primary" :disabled="updatingPassword">{{ updatingPassword ? 'A alterar...' : 'Alterar palavra-passe' }}</button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import AddressInput from '../components/AddressInput.vue'
import AppIcon from '../components/AppIcon.vue'
import PageHeader from '../components/PageHeader.vue'
import { supabase } from '../lib/supabase'
import { useConfirm } from '../composables/useConfirm'
import { useToast } from '../composables/useToast'
import { useUser } from '../composables/useUser'
import { MIN_PASSWORD_LENGTH, isValidNif, validatePassword } from '../utils/validation'

const MAX_LOGO_SIZE = 5 * 1024 * 1024
const ALLOWED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp']

const toast = useToast()
const { confirm } = useConfirm()
const { currentUser, userProfile, loadUserProfile, updateUserName } = useUser()

const loading = ref(true)
const updating = ref(false)
const updatingPassword = ref(false)
const uploadingLogo = ref(false)
const logoUrl = ref(null)
const logoInput = ref(null)
const profileError = ref('')
const passwordError = ref('')

const errors = reactive({ nif: '' })
const editForm = reactive({ full_name: '', company_name: '', nif: '', phone: '', address: '' })
const passwordForm = reactive({ new_password: '', confirm_password: '' })

const accountEmail = computed(() => userProfile.value?.email || currentUser.value?.email || '')

const fillForm = (profile) => {
  editForm.full_name = profile?.full_name || ''
  editForm.company_name = profile?.company_name || ''
  editForm.nif = profile?.nif || ''
  editForm.phone = profile?.phone || ''
  editForm.address = profile?.address || ''
  logoUrl.value = profile?.logo_url || null
}

const applyAddress = (suggestion) => {
  const rest = [suggestion.postal, suggestion.locality].filter(Boolean).join(' ')
  editForm.address = [suggestion.label, rest].filter(Boolean).join(', ')
}

const createMissingProfile = async (user) => {
  const meta = user.user_metadata || {}
  const { error } = await supabase
    .from('user_profiles')
    .upsert({
      id: user.id,
      full_name: meta.full_name || '',
      company_name: meta.company_name || '',
      email: user.email
    }, { onConflict: 'id' })

  if (error) {
    console.error('Erro ao criar perfil:', error)
    fillForm({ full_name: meta.full_name, company_name: meta.company_name })
    return
  }

  const { profile } = await loadUserProfile(true)
  fillForm(profile)
}

const initialize = async () => {
  try {
    const { user, profile } = await loadUserProfile()

    if (!user) {
      return
    }

    if (profile) {
      fillForm(profile)
    } else {
      await createMissingProfile(user)
    }
  } catch (err) {
    console.error('Erro ao carregar perfil:', err)
    toast.error('Não foi possível carregar o perfil.')
  } finally {
    loading.value = false
  }
}

const handleUpdateProfile = async () => {
  profileError.value = ''
  errors.nif = isValidNif(editForm.nif) ? '' : 'O NIF não é válido.'

  if (errors.nif) {
    return
  }

  updating.value = true

  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        full_name: editForm.full_name.trim(),
        company_name: editForm.company_name.trim(),
        nif: editForm.nif.replace(/\s/g, ''),
        phone: editForm.phone.trim(),
        address: editForm.address.trim()
      })
      .eq('id', currentUser.value.id)

    if (error) {
      throw error
    }

    updateUserName(editForm.full_name.trim())
    await loadUserProfile(true)
    toast.success('Dados atualizados.')
  } catch (err) {
    console.error('Erro ao atualizar perfil:', err)
    profileError.value = 'Não foi possível guardar as alterações. Se acabou de atualizar a aplicação, execute supabase/schema.sql no Supabase.'
  } finally {
    updating.value = false
  }
}

const handleLogoUpload = async (event) => {
  const file = event.target.files[0]
  event.target.value = ''

  if (!file) {
    return
  }

  if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
    toast.error('Escolha uma imagem PNG, JPG ou WebP.')
    return
  }

  if (file.size > MAX_LOGO_SIZE) {
    toast.error('A imagem não pode ter mais de 5 MB.')
    return
  }

  uploadingLogo.value = true

  try {
    const userId = currentUser.value.id
    const extension = file.type.split('/')[1].replace('jpeg', 'jpg')
    const filePath = `logos/${userId}-logo.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('company-logos')
      .upload(filePath, file, { upsert: true, cacheControl: '3600', contentType: file.type })

    if (uploadError) {
      throw uploadError
    }

    const { data } = supabase.storage.from('company-logos').getPublicUrl(filePath)
    const versionedUrl = `${data.publicUrl}?v=${Date.now()}`

    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({ logo_url: versionedUrl })
      .eq('id', userId)

    if (updateError) {
      throw updateError
    }

    logoUrl.value = versionedUrl
    await loadUserProfile(true)
    toast.success('Logótipo atualizado.')
  } catch (err) {
    console.error('Erro ao enviar o logótipo:', err)
    toast.error('Não foi possível enviar o logótipo. Verifique as permissões do armazenamento.')
  } finally {
    uploadingLogo.value = false
  }
}

const deleteLogo = async () => {
  const confirmed = await confirm({
    title: 'Remover logótipo?',
    message: 'O logótipo deixa de aparecer nos novos PDF e nos documentos.',
    confirmLabel: 'Remover',
    danger: true
  })

  if (!confirmed) {
    return
  }

  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({ logo_url: null })
      .eq('id', currentUser.value.id)

    if (error) {
      throw error
    }

    logoUrl.value = null
    await loadUserProfile(true)
    toast.success('Logótipo removido.')
  } catch (err) {
    console.error('Erro ao remover o logótipo:', err)
    toast.error('Não foi possível remover o logótipo.')
  }
}

const handleChangePassword = async () => {
  passwordError.value = validatePassword(passwordForm.new_password, passwordForm.confirm_password)

  if (passwordError.value) {
    return
  }

  updatingPassword.value = true

  try {
    const { error } = await supabase.auth.updateUser({ password: passwordForm.new_password })

    if (error) {
      throw error
    }

    passwordForm.new_password = ''
    passwordForm.confirm_password = ''
    toast.success('Palavra-passe alterada.')
  } catch (err) {
    console.error('Erro ao alterar palavra-passe:', err)
    passwordError.value = 'Não foi possível alterar a palavra-passe. Tente novamente.'
  } finally {
    updatingPassword.value = false
  }
}

onMounted(initialize)
</script>
