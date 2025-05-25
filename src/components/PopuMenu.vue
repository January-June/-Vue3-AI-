<script setup>
import { Plus } from '@element-plus/icons-vue'
import DialogEdit from '@/components/DialogEdit.vue'
import { onMounted, onUnmounted, ref } from 'vue'
import { useChatStore } from '@/stores/chatStore'
import { ElMessage } from 'element-plus'

// 控制组件显示
const isVisiable = ref(false)
const toggle = () => {
  isVisiable.value = !isVisiable.value
}
const dialogEdit = ref(null)

// 控制会话内容
const chatStore = useChatStore()

// 格式化标题
const formatTitle = (title) => {
  return title.length > 4 ? title.slice(0, 4) + '...' : title
}

// 处理新建对话
const handleNewChat = () => {
  chatStore.createConversation()
  isVisiable.value = false
  ElMessage('新建成功')
}

// 处理切换对话
const handleSwitchChat = (conversationId) => {
  chatStore.switchConversion(conversationId)
  isVisiable.value = false
}

// 处理不在弹框内的点击事件
const hanleClickOutside = (event) => {
  const wrapper = document.querySelector('.popu-wrapper')
  // 当点击的位置不在弹框内部，关闭弹框
  if (wrapper && !wrapper.contains(event.target)) {
    isVisiable.value = false
  }
}

// 挂载时监听点击事件
onMounted(() => {
  document.addEventListener('click', hanleClickOutside)
})

// 卸载时移除事件监听
onUnmounted(() => {
  document.removeEventListener('click', hanleClickOutside)
})
</script>

<template>
  <div class="popu-wrapper">
    <button class="action-btn" @click="toggle">
      <img src="../assets/imgs/弹出框.png" alt="" />
    </button>
    <Transition
      enter-active-class="animate__animated animate__fadeInLeft"
      leave-active-class="animate__animated animate__fadeOutLeft"
    >
      <div class="popu-menu" v-show="isVisiable">
        <div class="menu-section">
          <el-button class="new-chat-btn" @click="handleNewChat" :icon="Plus">新建对话</el-button>
        </div>
        <div class="divider"></div>
        <div class="menu-section">
          <div class="section-title">历史对话</div>
          <div class="history-list">
            <div
              v-for="conversion in chatStore.conversations"
              :key="conversion.id"
              class="menu-item"
              :class="{ active: conversion.id === chatStore.currentConversationId }"
              @click="handleSwitchChat(conversion.id)"
            >
              <div class="item-content">
                <img src="../assets/imgs/对话.png" alt="对话" />
                <span :title="conversion.title">{{ formatTitle(conversion.title) }}</span>
              </div>
              <div class="item-actions">
                <button
                  class="action-btn"
                  @click.stop="dialogEdit.openDialog(conversion.id, 'edit')"
                >
                  <img src="../assets/imgs/编辑.png" alt="编辑" />
                </button>
                <button
                  class="action-btn"
                  @click.stop="dialogEdit.openDialog(conversion.id, 'delete')"
                >
                  <img src="../assets/imgs/删除.png" alt="删除" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>

  <!-- 添加对话框组件占位 -->
  <DialogEdit ref="dialogEdit" />
</template>

<style lang="scss" scoped>
.popu-wrapper {
  position: relative;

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
}

.popu-menu {
  position: absolute;
  top: calc(100% + 12px);
  left: 0;
  width: 350px;
  background: #f7f7f7;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  z-index: 1000;
  padding: 0.5rem 0;
  margin-top: 0;
  animation-duration: 0.3s !important;

  .menu-section {
    padding: 0.5rem 0;

    .section-title {
      padding: 0.5rem 1rem;
      font-size: 1rem;
      color: #6b7280;
      font-weight: 500;
    }

    .menu-item {
      display: flex; /* 使用 flex 布局 */
      align-items: center; /* 垂直居中对齐 */
      height: 3.5rem;
      justify-content: space-between; /* 两端对齐，中间留空 */
      padding: 0.5rem 1rem; /* 内边距：上下 8px，左右 16px */
      cursor: pointer; /* 鼠标指针样式为手型 */
      transition: background-color 0.2s; /* 背景色过渡动画 */

      /* 左侧内容区域样式 */
      .item-content {
        display: flex; /* 使用 flex 布局 */
        align-items: center; /* 垂直居中对齐 */
        gap: 0.5rem; /* 元素间距 8px */

        /* 对话图标样式 */
        img {
          width: 1.8rem; /* 图标宽度 */
          height: 1.8rem; /* 图标高度 */
        }

        /* 对话标题文本样式 */
        span {
          font-size: 1rem; /* 文字大小 14px */
          color: #374151; /* 文字颜色：深灰色 */
        }
      }

      /* 右侧操作按钮区域样式 */
      .item-actions {
        display: flex; /* 使用 flex 布局 */
        gap: 0.4rem; /* 按钮间距 4px */
        opacity: 0; /* 默认隐藏 */
        transition: opacity 0.2s ease; /* 透明度过渡动画 */

        /* 操作按钮样式 */
        .action-btn {
          width: 1.8rem; /* 按钮宽度 16px */
          height: 1.8rem; /* 按钮高度 16px */
          padding: 0; /* 移除内边距 */
          border: none; /* 移除边框 */
          background: none; /* 移除背景色 */
          cursor: pointer; /* 鼠标指针样式为手型 */
          display: flex; /* 使用 flex 布局 */
          align-items: center; /* 垂直居中对齐 */
          justify-content: center; /* 水平居中对齐 */
          opacity: 1; /* 默认透明度 */
          transition: filter 0.2s;

          /* 按钮图标样式 */
          img {
            width: 100%; /* 图标占满按钮宽度 */
            height: 100%; /* 图标占满按钮高度 */
          }

          /* 按钮悬停效果 */
          &:hover {
            filter: brightness(0.4); /* 使用 brightness 滤镜来加深颜色 */
          }
        }
      }

      /* 菜单项悬停和选中状态 */
      &:hover,
      &.active {
        background-color: #e5e7eb; /* 背景色：浅灰色 */

        /* 显示操作按钮 */
        .item-actions {
          opacity: 0.7;
        }
      }

      /* 当前选中项的特殊样式 */
      &.active {
        background-color: #e5e7eb; /* 背景色：浅灰色 */
        position: relative; /* 相对定位，用于放置指示条 */

        /* 左侧蓝色指示条 */
        &::before {
          content: ''; /* 伪元素内容 */
          position: absolute; /* 绝对定位 */
          left: 0; /* 靠左对齐 */
          top: 0; /* 靠上对齐 */
          bottom: 0; /* 延伸到底部 */
          width: 3px; /* 指示条宽度 */
          background-color: #3f7af1; /* 指示条颜色：蓝色 */
          border-radius: 0 2px 2px 0; /* 右侧圆角 */
        }

        /* 选中项的文本样式 */
        span {
          color: #3f7af1; /* 文字颜色：蓝色 */
          font-weight: 500; /* 字重：中等 */
        }
      }
    }

    .new-chat-btn {
      width: 100%;
      justify-content: flex-start;
      border: none;
      background: none;
      height: 2.5rem;
      padding: 0.5rem 1rem;
      font-size: 1.2rem;
      color: #374151;

      &:hover {
        background-color: #e5e7eb;
      }

      :deep(.el-icon) {
        margin-right: 0.5rem;
        font-size: 1rem;
      }
    }
  }

  .divider {
    height: 1px;
    background-color: #e5e7eb;
    margin: 0.25rem 0;
  }
}
</style>
