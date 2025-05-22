<script setup>
import { Search, ChatDotRound, Connection, Setting } from '@element-plus/icons-vue'
// import SearchDialog from '@/components/SearchDialog.vue'
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="home-page">
    <header class="header">
      <div class="header-left">
        <p class=""></p>
        <span class="logo-text">DeepSeek Chat</span>
      </div>
      <div class="header-right">
        <div class="search-container">
          <div class="search-input">
            <el-icon class="search-icon"><Search /></el-icon>
            <input type="text" placeholder="请输入搜索内容" />
          </div>
        </div>
        <a href="#" class="github-link"></a>
        <img src="../assets//imgs/github.png" class="github-icon" alt="Github" />
      </div>
    </header>

    <main class="main-content">
      <div class="main-section">
        <h1 class="title">DeepSeek Chat</h1>
        <p class="description">一个强大的 AI 伙伴</p>

        <div class="features">
          <div class="feature-item">
            <el-icon class="feature-icon"><ChatDotRound /></el-icon>
            <h3>智能对话</h3>
            <p>基于大模型，理解上下文</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon"><Connection /></el-icon>
            <h3>文件上传</h3>
            <p>支持文件与图片上传，增强信息输入</p>
          </div>
          <div class="feature-item">
            <el-icon class="feature-icon"><Setting /></el-icon>
            <h3>个性化设置</h3>
            <p>可自定义对话参数，满足不同场景需求</p>
          </div>
        </div>
      </div>
      <!-- 开始 -->
      <div class="start-button">
        <button @click="() => router.push('/chat')">
          <span class="mirror-text">开始对话</span>
        </button>
      </div>

      <!-- <router-link to="/chat" class="start-button">
        <span class="mirror-text">开始对话</span>
      </router-link> -->
    </main>

    <!-- 搜索对话框 -->
    <!-- <Transition name="fade">
      <div v-if="showSearchDialog" class="search-dialog">
        <div class="search-dialog-container">
          <SearchDialog></SearchDialog>
        </div>
      </div>
    </Transition> -->
  </div>
</template>

<style scoped lang="scss">
.home-page {
  min-height: 100vh; // 确保页面至少占满整个视口高度
  background-color: var(--el-bg-color); // 使用 Element Plus 的主题背景色
}

.header {
  height: 64px; // 固定头部高度
  padding: 0 32px; // 左右内边距
  display: flex; // 使用弹性布局
  align-items: center; // 垂直居中
  justify-content: space-between; // 两端对齐
  border-bottom: 1px solid var(--el-border-color); // 底部边框
  background-color: var(--el-bg-color); // 头部背景色

  .header-left {
    flex-shrink: 0; // 防止logo被压缩
    .logo-text {
      font-size: 20px;
      font-weight: 600;
      color: #171717;
      cursor: pointer;
      user-select: none;
      white-space: nowrap; // 防止文字换行
    }
  }

  .header-right {
    display: flex; // 使用弹性布局
    align-items: center; // 垂直居中对齐
    gap: 16px; // 子元素之间的间距
    flex: 1; // 占据剩余空间
    justify-content: flex-end; // 右对齐

    .search-container {
      flex: 1; // 搜索框容器占据剩余空间
      max-width: 280px; // 最大宽度限制
      min-width: 40px; // 减小最小宽度
      margin-left: 16px; // 与logo保持距离

      .search-input {
        display: flex; // 搜索框内部使用弹性布局
        align-items: center; // 搜索框内部元素垂直居中
        // max-width: 240px; // 搜索框最小宽度
        // min-width: 100px; // 搜索框最大宽度

        width: 100%; // 搜索框宽度填充容器
        height: 32px; // 搜索框固定高度
        padding: 0 12px; // 左右内边距
        border-radius: 6px; // 圆角边框
        background-color: #f2f2f2; // Vercel 风格的浅灰色背景

        .search-icon {
          flex-shrink: 0; // 防止图标被压缩
          font-size: 14px; // 搜索图标大小
          color: #8f8f8f; // Vercel 风格的图标颜色
          margin-right: 8px; // 图标右侧间距
        }

        input {
          flex: 1; // 输入框占据剩余空间
          width: 0; // 添加这行，强制输入框从0开始计算宽度
          min-width: 0; // 防止输入框溢出
          border: none; // 移除输入框边框
          outline: none; // 移除输入框轮廓
          background: none; // 移除输入框背景
          font-size: 13px; // 输入框字体大小
          color: #000; // Vercel 风格的文本颜色

          &::placeholder {
            color: #666666; // Vercel 风格的占位符颜色
          }
        }
      }
    }

    .github-link {
      display: flex; // 使用弹性布局
      align-items: center; // 垂直居中对齐
      height: 32px; // 与搜索框保持相同高度
      flex-shrink: 0; // 防止github图标被压缩
    }

    .github-icon {
      width: 22px; // 图标宽度
      height: 22px; // 图标高度
      cursor: pointer; // 鼠标指针样式
      opacity: 1; // 不透明度
    }
  }
}

.main-content {
  padding: 80px 20px;
  max-width: 1200px;
  margin: 0 auto;

  .main-section {
    text-align: center;

    .title {
      font-size: 48px;
      font-weight: 700;
      color: #1a1a1a;
      margin-bottom: 24px;
    }

    .description {
      font-size: 20px;
      color: #666;
      max-width: 600px;
      margin: 0 auto 64px;
      line-height: 1.5;
    }

    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 40px;
      margin-bottom: 64px;

      .feature-item {
        padding: 32px;
        background: #fff;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        transition: transform 0.3s ease;

        &:hover {
          transform: translateY(-4px);
        }
        .feature-icon {
          font-size: 32px;
          color: var(--el-color-primary);
          margin-bottom: 20px;
        }

        h3 {
          font-size: 20px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 12px;
        }

        p {
          font-size: 16px;
          color: #666;
          line-height: 1.5;
        }
      }
    }

    /* 修复按钮样式 */
    :deep(.start-button) {
      display: inline-flex !important; /* 强制覆盖默认 inline */
      align-items: center;
      justify-content: center;
      padding: 20px 40px;
      font-size: 18px;
      font-weight: 600;
      color: #fff !important; /* 覆盖链接默认颜色 */
      background: var(--el-color-primary);
      border-radius: 12px;
      text-decoration: none !important; /* 移除下划线 */
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      border: none; /* 移除默认边框 */

      /* 修复文字层级 */
      span {
        position: relative;
        z-index: 1;
      }

      /* 悬浮效果 */
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 40px -10px rgba(var(--el-color-primary-rgb), 0.6);
      }

      /* 激活状态 */
      &:active {
        transform: translateY(1px);
        box-shadow: 0 4px 25px -10px rgba(var(--el-color-primary-rgb), 0.3);
      }
    }
  }
}
</style>
