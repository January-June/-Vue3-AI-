<script setup>
import PopuMenu from '@/components/PopuMenu.vue'
import ChatMessage from '@/components/ChatMessage.vue'
import ChatInput from '@/components/ChatInput.vue'
import SettingPanel from '@/components/SettingPanel.vue'
import DialogEdit from '@/components/DialogEdit.vue'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
// 对话有关
import { useChatStore } from '@/stores/chatStore'
import { createChatCompletion } from '@/apis/api'
import { messageHandler } from '@/apis/messageHandler'
import { useSettingStore } from '@/stores/settingStore'

// 获取聊天消息
const chatStore = useChatStore()
const isLoading = computed(() => chatStore.isLoading)
const currentMessages = computed(() => chatStore.currentMessages)
// 获取设置内容
const settingStore = useSettingStore()

const dialogEdit = ref(null)

const handleSend = async (messageContent) => {
  try {
    // 添加用户消息
    chatStore.addMessage(
      messageHandler.formatMessage('user', messageContent.text, '', messageContent.files),
    )
    // 添加空的消息助手
    chatStore.addMessage(messageHandler.formatMessage('assistant', '', ''))

    // 设置loading状态
    chatStore.setIsLoading(true)
    const lastMessage = chatStore.getLastMessage()
    lastMessage.loading = true

    // 调用API获得回复
    const messages = chatStore.currentMessages.map(({ role, content }) => ({ role, content }))
    const res = await createChatCompletion(messages)
    console.log('这是结果', res)

    // 响应处理
    await messageHandler.handleResponse(
      res,
      settingStore.settings.stream,
      (content, reasoning_content, tokens, speed) => {
        // 更新聊天内容
        chatStore.updateLastMessage(content, reasoning_content, tokens, speed)
      },
    )
  } catch (error) {
    console.error('请求失败:', error)
    chatStore.updateLastMessage('[错误] 请求处理失败: ' + error.message, '', 0, 0)
  } finally {
    // 重置loading状态
    chatStore.setIsLoading(false)
    const lastMessage = chatStore.getLastMessage()
    if (lastMessage) lastMessage.loading = false
  }
}

// 获取消息容器
const messageContainer = ref(null)
// 监听消息变化，滑动到低
watch(
  currentMessages,
  () => {
    nextTick(() => {
      messageContainer.value.scrollTop = messageContainer.value.scrollHeight
    })
  },
  { deep: true },
)

onMounted(() => {
  // 每次刷新页面时，将消息容器滑动到底
  nextTick(() => {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight
  })
  // 没有对话时，默认新建一个
  if (chatStore.conversations.length === 0) {
    chatStore.createConversation()
  }
})

// 处理新建对话
const handleNewChat = () => {
  chatStore.createConversation()
}

// 处理重新生成对话
const handleRegenerate = async () => {
  try {
    // 获取最后一条用户消息
    // 注意减去2是用户发送的消息，减去1是收到的回复消息
    const lastUserMessage = chatStore.currentMessages[chatStore.currentMessages.length - 2]
    //  删除最后两个元素（即上一次对话与结果内容）
    chatStore.currentMessages.splice(-2, 2)
    await handleSend({ text: lastUserMessage.content, files: lastUserMessage.files })
  } catch (error) {
    console.log('重新生成对话结果失败:', error)
  }
}

// 获取当前对话标题
const currentTitle = computed(() => chatStore.currentConversation?.title || 'DeepSeek Chat')
// 格式化标题
const formatTitle = (title) => {
  return title.length > 4 ? title.slice(0, 4) + '...' : title
}

// 控制弹窗
const pupoMenu = ref(null)
const settingDrawer = ref(null)

// 处理返回首页
const router = useRouter()
const handleBack = () => {
  router.push('/')
}
</script>

<template>
  <div class="chat-container">
    <!-- 头部 -->
    <div class="chat-header">
      <div class="header-left">
        <!-- 弹框组件占位 -->
        <PopuMenu ref="pupoMenu"></PopuMenu>

        <el-button class="new-chat-btn" :icon="Plus" @click="handleNewChat">新建对话</el-button>
        <div class="divider"></div>
        <div class="title-wrapper">
          <h1 class="chat-title">{{ formatTitle(currentTitle) }}</h1>
          <button
            class="edit-btn"
            @click="dialogEdit.openDialog(chatStore.currentConversationId, 'edit')"
          >
            <img src="../assets/imgs/编辑.png" alt="编辑对话" />
          </button>
        </div>
      </div>

      <div class="header-right">
        <el-tooltip content="设置" placement="top">
          <el-button class="action-btn" @click="settingDrawer.openDrawer()">
            <img src="../assets/imgs/设置.png" alt="设置" />
          </el-button>
        </el-tooltip>
        <el-tooltip content="返回首页" placement="top">
          <el-button class="action-btn" @click="handleBack">
            <img src="../assets//imgs/返回.png" alt="返回首页" />
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- 主体 -->
    <div class="chat-body" ref="messageContainer">
      <!-- 消息容器组件占位 -->
      <template v-if="currentMessages.length > 0">
        <ChatMessage
          v-for="(message, index) in currentMessages"
          :key="message.id"
          :message="message"
          :is-last-assistant-message="
            index === currentMessages.length - 1 && message.role === 'assistant'
          "
          @regenerate="handleRegenerate"
        ></ChatMessage>
      </template>
      <!-- 列表为空 -->
      <div v-else class="empty-state">
        <div class="empty-content">
          <img src="../assets//imgs/对话.png" alt="对话" class="empty-icon" />
          <h2>开始对话</h2>
          <p>有什么想和我聊聊的吗？</p>
        </div>
      </div>
    </div>

    <!-- 对话框 -->
    <div class="chat-input-container">
      <!-- 对话框组件占位 -->
      <ChatInput :loading="isLoading" @send="handleSend"></ChatInput>
    </div>

    <!-- 设置面板 -->
    <SettingPanel ref="settingDrawer"></SettingPanel>

    <!-- 添加对话框组件 -->
    <DialogEdit ref="dialogEdit"></DialogEdit>
  </div>
</template>

<style lang="scss" scoped>
/* 定义聊天容器的样式，占据整个视口高度，使用flex布局以支持列方向的布局 */
.chat-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 设置聊天头部的样式，包括对齐方式和背景色等 */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background-color: var(--bg-color);
  border-bottom: 1px solid #ffffff;

  .header-left {
    display: flex;
    align-items: center;
    gap: 1rem;

    .action-btn {
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;

      img {
        width: 1.8rem;
        height: 1.8rem;
        opacity: 1;
        transition: filter 0.2s;
      }

      &:hover {
        background-color: rgba(0, 0, 0, 0.05);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      }
    }

    .new-chat-btn {
      /* 基础尺寸设置 */
      font-size: 1.2rem;
      height: 2rem;
      padding: 0.2rem 0.8rem;

      /* 文字垂直居中对齐 */
      display: inline-flex; /* 使用 flex 布局 */
      align-items: center; /* 垂直居中对齐 */
      line-height: 1; /* 重置行高 */

      /* 圆角设置 - 添加胶囊形状 */
      border-radius: 9999px; /* 使用较大的值来确保完全的胶囊形状 */

      /* 未选中状态 */
      border: 1px solid #3f7af1;
      background-color: #ffffff;
      color: #3f7af1;

      /* 鼠标悬停效果 */
      &:hover {
        background-color: #3f7af1;
        border-color: #3f7af1;
        color: #ffffff;
      }

      /* 图标样式 */
      :deep(.el-icon) {
        margin-right: 4px;
        font-size: 0.875rem;
      }
    }

    /* 添加分隔线样式 */
    .divider {
      height: 1.5rem; /* 设置分隔线高度 */
      width: 1px; /* 设置分隔线宽度 */
      background-color: #e5e7eb; /* 设置分隔线颜色 */
      margin: 0 0.2rem; /* 设置左右间距 */
    }

    .title-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .chat-title {
        margin: 0;
        font-size: 1.2rem;
        font-weight: 400;
        color: var(--text-color-primary);
      }

      .edit-btn {
        opacity: 0;
        width: 1.5rem;
        height: 1.5rem;
        padding: 0;
        border: none;
        background: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: opacity 0.2s ease;

        img {
          width: 100%;
          height: 100%;
        }
      }

      &:hover {
        .edit-btn {
          opacity: 1;
        }
      }
    }
  }

  .header-right {
    display: flex;
    gap: 0.5rem;

    .action-btn {
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;

      img {
        width: 1.8rem;
        height: 1.8rem;
        opacity: 1;
        transition: filter 0.2s;
      }

      &:hover {
        background-color: rgba(0, 0, 0, 0.05);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

        img {
          filter: brightness(0.4);
        }
      }
    }
  }
}

/* 定义消息容器的样式 */
.chat-body {
  flex: 1; /* 占据剩余空间 */
  overflow-y: auto; /* 垂直方向可滚动 */
  padding: 0.6rem; /* 四周内边距 */
  background-color: var(--bg-color-secondary); /* 使用主题变量设置背景色 */

  /* 设置最大宽度和居中对齐，与输入框保持一致 */
  max-width: 850px; /* 设置最大宽度 */
  min-width: 0; /* 设置最小宽度 */
  margin: 0 auto; /* 水平居中 */
  width: 100%; /* 在最大宽度范围内占满宽度 */

  /* 自定义滚动条样式 */
  &::-webkit-scrollbar {
    width: 6px; /* 滚动条宽度 */
  }

  &::-webkit-scrollbar-thumb {
    background-color: #ddd; /* 滚动条滑块颜色 */
    border-radius: 3px; /* 滚动条滑块圆角 */
  }

  &::-webkit-scrollbar-track {
    background-color: transparent; /* 滚动条轨道透明 */
  }
}

/* 设置空状态时的样式，占据全部高度，居中对齐内容 */
.empty-state {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;

  .empty-content {
    text-align: center;

    .empty-icon {
      width: 94px;
      height: 94px;
      opacity: 0.6;
      margin-bottom: 1rem;
    }

    h2 {
      font-size: 1.6rem;
      font-weight: 500;
      color: var(--text-color-primary);
      margin-bottom: 0.5rem;
    }

    p {
      font-size: 1.1rem;
      color: var(--text-color-secondary);
      margin: 0;
    }
  }
}

/* 添加输入框容器样式 */
.chat-input-container {
  position: sticky; /* 使用粘性定位，当滚动到底部时固定位置 */
  bottom: 0; /* 固定在底部 */
  left: 0; /* 左边缘对齐 */
  right: 0; /* 右边缘对齐 */
  background-color: var(--bg-color); /* 使用主题变量设置背景色 */
  z-index: 10; /* 设置层级，确保输入框始终显示在其他内容之上 */
  padding: 0.6rem; /* 添加内边距，让输入框与边缘保持距离 */
  // padding-top: 0; /* 移除顶部内边距，只保留底部和左右的间距 */

  /* 添加最大宽度和居中对齐 */
  max-width: 850px; /* 设置最大宽度 */
  margin: 0 auto; /* 水平居中 */
  width: 100%; /* 在最大宽度范围内占满宽度 */
}
</style>
