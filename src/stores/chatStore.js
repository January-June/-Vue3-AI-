import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useChatStore = defineStore('chat', () => {
  const conversations = ref([
    {
      id: '1',
      title: '普通对话',
      messages: [],
      createAt: Date.now(),
    },
  ])

  // 当前选择的对话ID
  const currentConversationId = ref('1')

  // 设置加载状态
  const isLoading = ref(false)
  const setIsLoading = (value) => {
    isLoading.value = value
  }

  // 获取当前对话
  const currentConversation = computed(() => {
    return conversations.value.find((con) => con.id === currentConversationId.value)
  })

  // 获取当前对话的消息
  const currentMessages = computed(() => currentConversation.value?.messages || [])

  // 创建新对话
  const createConversation = () => {
    const newConversion = {
      id: Date.now().toString(),
      title: '普通对话',
      messages: [],
      createAt: Date.now(),
    }
    conversations.value.unshift(newConversion)
    currentConversationId.value = newConversion.id
  }

  // 添加消息到当前对话
  const addMessage = (message) => {
    if (currentConversation.value) {
      currentConversation.value.messages.push({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        ...message,
      })
    }
  }

  // 获取最新消息
  const getLastMessage = () => {
    if (currentConversation.value?.messages.length > 0) {
      return currentConversation.value.messages[currentConversation.value.messages.length - 1]
    }
    return null
  }

  // 更新消息
  const updateLastMessage = (content, reasoning_content, completion_tokens, speed) => {
    if (currentConversation.value?.messages.length > 0) {
      const lastMessage =
        currentConversation.value.messages[currentConversation.value.messages.length - 1]
      lastMessage.content = content
      lastMessage.reasoning_content = reasoning_content
      lastMessage.completion_tokens = completion_tokens
      lastMessage.speed = speed
    }
  }

  return {
    conversations,
    createConversation,
    currentConversation,
    currentMessages,
    addMessage,
    isLoading,
    setIsLoading,
    getLastMessage,
    updateLastMessage,
  }
})
