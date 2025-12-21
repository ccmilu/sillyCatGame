<script setup lang="ts">
import { ref, reactive } from 'vue'
import PixelButton from '../common/PixelButton.vue'
import { useGameStore } from '@/stores/gameStore'

const gameStore = useGameStore()

const form = reactive({
  email: '',
  message: ''
})

const isSubmitting = ref(false)
const submitError = ref('')
const submitSuccess = ref(false)

async function handleSubmit() {
  // 验证表单
  if (!form.email.trim() || !form.message.trim()) {
    submitError.value = '请填写所有必填项'
    return
  }

  // 验证邮箱格式
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.email)) {
    submitError.value = '请输入有效的邮箱地址'
    return
  }

  isSubmitting.value = true
  submitError.value = ''

  try {
    const response = await fetch('https://submit-form.com/w2SftsO7m', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: form.email,
        message: form.message
      })
    })

    if (!response.ok) {
      throw new Error('提交失败')
    }

    submitSuccess.value = true

    // 2秒后返回上一页
    setTimeout(() => {
      gameStore.returnFromFeedback()
    }, 2000)
  } catch (error) {
    submitError.value = '提交失败，请稍后重试'
  } finally {
    isSubmitting.value = false
  }
}

function handleCancel() {
  gameStore.returnFromFeedback()
}
</script>

<template>
  <div class="feedback-screen">
    <h2 class="title">意见反馈</h2>

    <div class="feedback-panel">
      <!-- 成功状态 -->
      <div v-if="submitSuccess" class="success-message">
        <span class="success-icon">🎉</span>
        <p>感谢您的反馈！</p>
        <p class="redirect-hint">正在返回...</p>
      </div>

      <!-- 表单 -->
      <form v-else @submit.prevent="handleSubmit" class="feedback-form">
        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">📧</span>
            邮箱 <span class="required">*</span>
          </label>
          <input
            v-model="form.email"
            type="email"
            class="pixel-input"
            placeholder="your@email.com"
            :disabled="isSubmitting"
          />
        </div>

        <div class="form-group">
          <label class="form-label">
            <span class="label-icon">💬</span>
            反馈内容 <span class="required">*</span>
          </label>
          <textarea
            v-model="form.message"
            class="pixel-input pixel-textarea"
            placeholder="请输入您的意见或建议..."
            rows="5"
            :disabled="isSubmitting"
          ></textarea>
        </div>

        <p v-if="submitError" class="error-message">{{ submitError }}</p>

        <div class="form-actions">
          <PixelButton type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? '提交中...' : '提交反馈' }}
          </PixelButton>
          <PixelButton
            type="button"
            variant="secondary"
            @click="handleCancel"
            :disabled="isSubmitting"
          >
            返回
          </PixelButton>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.feedback-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24px;
  padding: 24px;
  min-height: 100vh;
}

.title {
  font-size: 32px;
  font-family: var(--font-pixel);
  font-weight: 700;
  color: var(--text-primary);
  text-shadow: 2px 2px 0 #ffd6dd;
  letter-spacing: 4px;
}

.feedback-panel {
  width: 100%;
  max-width: 420px;
  background: white;
  border: 3px solid #e0d6cc;
  box-shadow:
    4px 4px 0 #f0e6dc,
    8px 8px 0 rgba(0,0,0,0.05);
  padding: 28px;
}

.feedback-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-family: var(--font-pixel);
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.label-icon {
  font-size: 16px;
}

.required {
  color: var(--accent);
}

.pixel-input {
  font-family: var(--font-pixel);
  font-size: 14px;
  font-weight: 600;
  padding: 12px 16px;
  background: #fafafa;
  color: var(--text-primary);
  border: 2px solid #e0d6cc;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.pixel-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(255, 143, 163, 0.2);
}

.pixel-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pixel-input::placeholder {
  color: #a0aec0;
}

.pixel-textarea {
  resize: vertical;
  min-height: 100px;
  max-height: 200px;
}

.error-message {
  color: var(--accent-dark);
  font-size: 14px;
  text-align: center;
  padding: 10px;
  background: #fff5f5;
  border: 2px solid var(--accent-light);
}

.form-actions {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 8px;
}

.success-message {
  text-align: center;
  padding: 32px 24px;
}

.success-icon {
  font-size: 64px;
  display: block;
  margin-bottom: 16px;
  animation: bounce 1s ease-in-out infinite;
}

.success-message p {
  font-family: var(--font-pixel);
  font-size: 18px;
  color: var(--success);
  margin-bottom: 8px;
}

.redirect-hint {
  font-size: 14px !important;
  color: var(--text-secondary) !important;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@media (max-width: 480px) {
  .title {
    font-size: 24px;
  }

  .feedback-panel {
    max-width: 100%;
    padding: 20px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>
