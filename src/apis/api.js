import instance from '@/utils/request'
import { useSettingStore } from '@/stores/setting'

export const createChatCompletion = (messages) => {
  const settingStore = useSettingStore()
  const requestData = {
    model: settingStore.settings.model,
    messages,
    stream: settingStore.settings.stream,
    max_tokens: settingStore.settings.maxTokens,
    temperature: settingStore.settings.temperature,
    top_p: settingStore.settings.topP,
    top_k: settingStore.settings.topK,
  }

  return instance({
    url: '/chat/completions',
    method: 'POST',
    headers: {
      Authorization: `Bearer ${settingStore.settings.apiKey}`,
      'Content-Type': 'application/json',
    },
    data: requestData,
  })

}
