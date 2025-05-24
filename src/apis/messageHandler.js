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

  // 统一处理响应
  async handleResponse(response, isStream, updateCallback) {
    try {
      if (isStream) {
        await this.handleStreamResponse(response, updateCallback)
      } else {
        this.handleNormalResponse(response, updateCallback)
      }
    } catch (error) {
      console.error('响应处理失败:', error)
      updateCallback('[错误] 响应解析失败', '', 0, 0)
    }
  },

  // 流式响应处理优化版
  async handleStreamResponse(response, updateCallback) {
    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    let accumulatedContent = ''
    let accumulatedReasoning = ''
    let startTime = Date.now()
    let tokenCount = 0

    // 创建模拟数据流
    const stream = new ReadableStream({
      start(controller) {
        // 处理初始数据
        const processData = (data) => {
          buffer += decoder.decode(data, { stream: true })

          while (buffer.includes('\n')) {
            const lineEnd = buffer.indexOf('\n')
            const line = buffer.slice(0, lineEnd).trim()
            buffer = buffer.slice(lineEnd + 1)

            if (line.startsWith('data: ')) {
              controller.enqueue(line)
            }
          }
        }

        // 处理 Axios 的流式响应
        if (response.data instanceof ArrayBuffer) {
          processData(new Uint8Array(response.data))
        } else if (typeof response.data === 'string') {
          processData(new TextEncoder().encode(response.data))
        }

        controller.close()
      }
    })

    const reader = stream.getReader()

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const line = value.slice(6) // 去除 "data: " 前缀
        if (line === '[DONE]') break

        try {
          const data = JSON.parse(line)
          const content = data.choices[0].delta.content || ''
          const reasoning = data.choices[0].delta.reasoning_content || ''

          accumulatedContent += content
          accumulatedReasoning += reasoning
          tokenCount = data.usage?.completion_tokens || tokenCount

          updateCallback(
            accumulatedContent,
            accumulatedReasoning,
            tokenCount,
            (tokenCount / ((Date.now() - startTime) / 1000)).toFixed(2))
        } catch (e) {
          console.warn('JSON 解析失败:', e)
        }
      }
    } finally {
      reader.releaseLock()
    }
  },

  // 非流式响应处理优化版
  handleNormalResponse(response, updateCallback) {
    try {
      const data = typeof response.data === 'string' ?
        JSON.parse(response.data) :
        response.data

      updateCallback(
        data.choices[0].message.content,
        data.choices[0].message.reasoning_content || '',
        data.usage?.completion_tokens || 0,
        data.speed || 0
      )
    } catch (e) {
      throw new Error(`非流式响应解析失败: ${e.message}`)
    }
  }
}
