<script setup>
import { ref } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useChatStore } from '@/stores/chatStore'

const dialogVisible = ref(false)
const dialogType = ref('edit')
const inputTitle = ref(null)
const chatStore = useChatStore()
const currentConversionId = ref(null)

// 打开对话框
const openDialog = (conversationId, type = 'edit') => {
  currentConversionId.value = conversationId
  dialogType.value = type

  if (type === 'edit') {
    const conversation = chatStore.conversations.find((item) => item.id === conversationId)
    inputTitle.value = conversation?.title || ''
  }
  dialogVisible.value = true
}

// 确定操作
const handleConfirm = () => {
  if (dialogType.value === 'edit') {
    if (!inputTitle.value) {
      ElMessage('标题不能为空！')
      console.log('编辑逻辑')
      return
    }
    chatStore.updateConversionTitle(currentConversionId.value, inputTitle.value.trim())
    ElMessage.success('修改成功！')
    // 修改逻辑
  } else {
    // 删除逻辑
    chatStore.deleteConversion(currentConversionId.value)
    ElMessage.success('删除成功！')
  }

  dialogVisible.value = false
  inputTitle.value = ''
}

// 取消操作
const handleCancel = () => {
  dialogVisible.value = false
  inputTitle.value = ''
}

defineExpose({
  openDialog,
})
</script>
<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogType === 'edit' ? '编辑对话名称' : '删除对话'"
    width="30%"
    :show-close="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <!-- 编辑模式显示输入框 -->
    <template v-if="dialogType === 'edit'">
      <el-input v-model="inputTitle" placeholder="请输入对话名称" maxlength="50" />
    </template>
    <!-- 删除模式显示警告文本 -->
    <template v-else>
      <div class="delete-warning">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <span>删除后，聊天记录将不可恢复!</span>
      </div>
    </template>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button :type="dialogType === 'edit' ? 'primary' : 'danger'" @click="handleConfirm">
          {{ dialogType === 'edit' ? '确定' : '删除' }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>
