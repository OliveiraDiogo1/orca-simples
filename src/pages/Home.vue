<template>
  <div>
    <header class="land-head">
      <BrandLogo />
      <nav class="row" aria-label="Conta">
        <button type="button" class="btn icon quiet" :aria-label="isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'" @click="toggleDark">
          <AppIcon :name="isDark ? 'sun' : 'moon'" />
        </button>
        <router-link to="/login" class="btn quiet">Entrar</router-link>
        <router-link to="/register" class="btn primary">Registar</router-link>
      </nav>
    </header>

    <main>
      <section class="land-hero">
        <div>
          <h1>Orçamentos prontos a enviar, sem folhas de cálculo.</h1>
          <p>Crie o orçamento, guarde os seus clientes e exporte um PDF com o logótipo da sua empresa. Veja o que está pendente, o que vai expirar e o que foi aprovado.</p>
          <div class="row">
            <router-link to="/register" class="btn primary lg">Começar agora</router-link>
            <router-link to="/login" class="btn lg">Já tenho conta</router-link>
          </div>
        </div>

        <div class="box land-sample" aria-hidden="true">
          <div class="row-between">
            <div>
              <div class="muted">Orçamento ORC-0042</div>
              <b>Para: Maria Santos</b>
            </div>
            <span class="st approved">Aprovado</span>
          </div>
          <table>
            <tbody>
              <tr v-for="row in sampleRows" :key="row.description">
                <td>{{ row.description }}</td>
                <td class="text-right muted">{{ row.quantity }}</td>
                <td class="text-right num">{{ row.total }}</td>
              </tr>
            </tbody>
          </table>
          <div class="row-between mt-3">
            <span class="muted">Total com IVA</span>
            <strong class="num" style="font-size: 22px">1303,80 €</strong>
          </div>
        </div>
      </section>

      <section class="land-features" aria-label="Funcionalidades">
        <article v-for="feature in features" :key="feature.title" class="box">
          <span class="land-icon"><AppIcon :name="feature.icon" /></span>
          <h2>{{ feature.title }}</h2>
          <p>{{ feature.text }}</p>
        </article>
      </section>
    </main>

    <footer class="land-foot">&copy; {{ year }} Diogo Oliveira. Todos os direitos reservados.</footer>
  </div>
</template>

<script setup>
import AppIcon from '../components/AppIcon.vue'
import BrandLogo from '../components/BrandLogo.vue'
import { useDarkMode } from '../composables/useDarkMode'

const { isDark, toggleDark } = useDarkMode()
const year = new Date().getFullYear()

const sampleRows = [
  { description: 'Pintura de interiores', quantity: '1 ×', total: '850,00 €' },
  { description: 'Material e transporte', quantity: '1 ×', total: '210,00 €' }
]

const features = [
  {
    icon: 'doc',
    title: 'Orçamentos sempre à vista',
    text: 'Estados, validade e valores numa lista que se pesquisa, filtra e ordena. Veja de imediato o que precisa de resposta.'
  },
  {
    icon: 'users',
    title: 'Clientes guardados',
    text: 'Registe os dados uma vez e reutilize-os. Consulte todos os orçamentos e o valor aprovado de cada cliente.'
  },
  {
    icon: 'download',
    title: 'PDF com a sua marca',
    text: 'O logótipo, o NIF e os dados da empresa aparecem no documento, com o IVA discriminado e pronto a enviar.'
  }
]
</script>
