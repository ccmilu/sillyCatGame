import { ref } from 'vue'

export function useAudio() {
  const isEnabled = ref(true)

  // 预加载音频
  let zhenbangAudio: HTMLAudioElement | null = null

  function initAudio() {
    if (typeof window !== 'undefined') {
      zhenbangAudio = new Audio('/audio/zhenbang.mp3')
      zhenbangAudio.preload = 'auto'
    }
  }

  // 播放"真棒"音效
  function playZhenbang() {
    if (!isEnabled.value || !zhenbangAudio) return

    zhenbangAudio.currentTime = 0
    zhenbangAudio.play().catch(() => {
      // 忽略播放失败（可能是用户未交互或文件不存在）
    })
  }

  // 切换音效开关
  function toggleAudio() {
    isEnabled.value = !isEnabled.value
  }

  // 初始化
  initAudio()

  return {
    isEnabled,
    playZhenbang,
    toggleAudio
  }
}
