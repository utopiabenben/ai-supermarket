<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Message } from '@arco-design/web-vue'
import { usePlatformStore } from '@/stores/platform'

const router = useRouter()
const platform = usePlatformStore()

const email = ref(import.meta.env.VITE_PLATFORM_DEMO_EMAIL || 'admin-a@example.com')
const password = ref(import.meta.env.VITE_PLATFORM_DEMO_PASSWORD || 'ChangeMe123')
const envTenant = computed(
  () => import.meta.env.VITE_PLATFORM_TENANT_SLUG || 'demo-a',
)

async function onSubmit() {
  try {
    await platform.login(email.value.trim(), password.value)
    Message.success('已接入 SaaS 中台')
    const redirect = String(router.currentRoute.value.query.redirect || '/parent')
    router.push(redirect)
  } catch (e) {
    Message.error(e instanceof Error ? e.message : '登录失败')
  }
}
</script>

<template>
  <div class="wrap">
    <section class="card">
      <h1>家长登录 · SaaS 中台</h1>
      <p class="hint">
        对接 <code>saas-platform</code> 统一账号。默认种子租户
        <code>{{ envTenant }}</code>
      </p>
      <label>
        邮箱
        <input v-model="email" type="email" autocomplete="username" />
      </label>
      <label>
        密码
        <input v-model="password" type="password" autocomplete="current-password" />
      </label>
      <button class="cta" :disabled="platform.busy" @click="onSubmit">
        {{ platform.busy ? '登录中…' : '登录并进入家长端' }}
      </button>
      <p v-if="platform.lastError" class="err">{{ platform.lastError }}</p>
      <p class="foot">
        需先启动中台 <code>platform-api</code>（默认
        <code>http://localhost:3100/api/v1</code>）
      </p>
    </section>
  </div>
</template>

<style scoped>
.wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(160deg, #eef5ff, #f7fbff 50%, #e8f7ef);
}
.card {
  width: min(420px, 100%);
  background: #fff;
  border-radius: 20px;
  padding: 28px 24px;
  box-shadow: 0 12px 40px rgba(47, 124, 246, 0.12);
  display: grid;
  gap: 14px;
}
h1 {
  margin: 0;
  font-size: 22px;
  color: #1a3a6b;
}
.hint,
.foot {
  margin: 0;
  color: #5b7194;
  font-size: 13px;
  line-height: 1.5;
}
label {
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: #334e75;
}
input {
  border: 1.5px solid #cfe1ff;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 15px;
}
.cta {
  border: 0;
  border-radius: 12px;
  padding: 12px;
  background: #2f7cf6;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.cta:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.err {
  margin: 0;
  color: #c62828;
  font-size: 13px;
}
code {
  font-size: 12px;
  background: #f0f5ff;
  padding: 1px 6px;
  border-radius: 6px;
}
</style>
