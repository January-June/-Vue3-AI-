import instance from '@/utils/request'
import { useSettingStore } from '@/stores/setting'

export const createChatCompletion = (messages) => {
  const settingStore = useSettingStore()
  const payload = {
    model: settingStore.settings.model,
    messages,
    stream: settingStore.settings.stream,
    maxTokens: settingStore.settings.maxTokens,
    temperature: settingStore.settings.temperature,
    topP: settingStore.settings.topP,
    topK: settingStore.settings.topK,
  }

  // const options = {
  //   method: 'POST',
  //   headers: {
  //     Authorization: `Bearer ${settingStore.settings.apiKey}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify(payload),
  // }
  // const startTime = Date.now()
  return instance({
    url: '/chat/completions',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settingStore.settings.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}
