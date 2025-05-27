export const messageHandler = {
  formatMessage(role, content, reasoning_content = '', files = []) {
    return {
      id: Date.now(),
      role,
      content,
      reasoning_content,
      files,
      completion_tokens: 0,
      speed: 0,
      loading: false,
    }
  },
  async handleStreamResponse(res, callback) {
    const data = res.data
    // 流式响应处理
    const lines = data.split('\n').filter((line) => line.trim())
    let accumulatedContent = ''
    let accumulatedReasoning = ''
    let lastTokens = 0
    let lastTime = Date.now()

    // 添加调试日志
    // console.groupCollapsed('[Stream] Received chunks')
    // data.split('\n').forEach((line, index) => {
    //   console.log(`Chunk ${index}:`, line)
    // })
    // console.groupEnd()

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue

      const chunk = line.replace('data: ', '').trim()
      if (chunk === '[DONE]') break

      try {
        const parsed = JSON.parse(chunk)
        const delta = parsed.choices[0]?.delta || {}

        // 累积内容
        if (typeof delta.content === 'string') {
          accumulatedContent += delta.content
        }
        if (typeof delta.reasoning_content === 'string') {
          accumulatedReasoning += delta.reasoning_content
        }

        // 计算速度
        const currentTime = Date.now()
        const timeDiff = (currentTime - lastTime) / 1000
        const currentTokens = parsed.usage?.completion_tokens || 0
        const speed = timeDiff > 0 ? (currentTokens - lastTokens) / timeDiff : 0

        // 更新回调
        callback(accumulatedContent, accumulatedReasoning, parsed.usage?.total_tokens || 0, speed)

        // 更新状态
        lastTokens = currentTokens
        lastTime = currentTime
      } catch (e) {
        console.error('Error parsing stream chunk:', e)
      }
    }
  },

  handleNormalResponse(res, callback) {
    // 非流式响应处理
    const data = res.data
    callback(
      data.choices[0].message.content,
      data.choices[0].message.reasoning_content || '',
      data.usage.completion_tokens,
      (data.speed = 0),
    )
  },

  async handleResponse(response, isStream, updateCallback) {
    if (isStream) {
      await this.handleStreamResponse(response, updateCallback)
    } else {
      this.handleNormalResponse(response, updateCallback)
    }
  },
}
