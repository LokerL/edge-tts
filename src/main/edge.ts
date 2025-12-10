import { Buffer } from 'node:buffer'
import { generateSecMsGecToken } from './drm'

/**
 * 辅助函数：在指定字节长度内找最后一个换行/空格的位置
 * @param {Buffer} buffer - 待处理的字节缓冲区
 * @param {number} maxLength - 最大字节长度限制
 * @returns {number} 找到的位置（-1表示未找到）
 */
function _findLastNewlineOrSpaceWithinLimit(
  buffer: Buffer,
  maxLength: number,
): number {
  const maxIndex = Math.min(maxLength - 1, buffer.length - 1)
  // 换行(\n=0x0a)、回车(\r=0x0d)、空格(0x20)的字节值
  const whitespaceBytes = new Set([0x0A, 0x0D, 0x20])

  // 从maxIndex往前遍历，找第一个匹配的空白符
  for (let i = maxIndex; i >= 0; i--) {
    if (whitespaceBytes.has(buffer[i])) {
      return i
    }
  }
  return -1
}

/**
 * 辅助函数：找安全的UTF-8分割点（避免截断多字节字符）
 * @param {Buffer} buffer - 待处理的字节缓冲区
 * @param {number} maxLength - 最大字节长度限制
 * @returns {number} 安全的分割位置（至少为0）
 */
function _findSafeUtf8SplitPoint(buffer: Buffer, maxLength: number): number {
  const checkIndex = Math.min(maxLength, buffer.length)
  // UTF-8规则：
  // - 单字节：0xxxxxxx (0x00-0x7F)
  // - 多字节起始：110xxxxx(0xC0-0xDF)/1110xxxx(0xE0-0xEF)/11110xxx(0xF0-0xF7)
  // - 续字节：10xxxxxx (0x80-0xBF)
  for (let i = checkIndex - 1; i >= 0; i--) {
    const byte = buffer[i]
    // 找到非续字节的位置（即字符起始位置）
    if (byte < 0x80 || (byte >= 0xC0 && byte <= 0xF7)) {
      return i
    }
  }
  return 0 // 极端情况返回0
}

/**
 * 辅助函数：调整分割点避免截断XML实体（如&amp;）
 * @param {Buffer} buffer - 待处理的字节缓冲区
 * @param {number} splitAt - 原始分割位置
 * @returns {number} 调整后的分割位置（至少为0）
 */
function _adjustSplitPointForXmlEntity(
  buffer: Buffer,
  splitAt: number,
): number {
  if (splitAt <= 0 || splitAt >= buffer.length) {
    return splitAt
  }

  const AMP_BYTE = 0x26 // &的字节值
  const SEMICOLON_BYTE = 0x3B // ;的字节值

  // 找splitAt之前最近的&位置
  let ampPos = -1
  for (let i = splitAt - 1; i >= Math.max(0, splitAt - 20); i--) {
    // 限制搜索范围（实体最长约20字节）
    if (buffer[i] === AMP_BYTE) {
      ampPos = i
      break
    }
  }

  if (ampPos === -1) {
    return splitAt // 无&，无需调整
  }

  // 找&之后的;位置
  let semicolonPos = -1
  for (let i = ampPos + 1; i < Math.min(buffer.length, ampPos + 20); i++) {
    if (buffer[i] === SEMICOLON_BYTE) {
      semicolonPos = i
      break
    }
  }

  // 如果;在splitAt之后（说明实体跨分割点），调整分割点到&的位置
  if (semicolonPos > splitAt) {
    return ampPos
  }

  return splitAt // 无需调整
}

/**
 * 按字节长度分割文本，优先自然边界，保证UTF-8/XML实体完整性
 * @param {string|Buffer} text - 输入文本（字符串或Buffer）
 * @param {number} byteLength - 每个分片的最大字节长度（必须>0）
 * @yields {Buffer} 符合规则的字节分片（UTF-8编码，已去除首尾空白）
 * @throws {TypeError} 输入text不是字符串/Buffer时抛出
 * @throws {Error} byteLength非正数或无法找到安全分割点时抛出
 */
function* splitTextByByteLength(
  text: string | Buffer,
  byteLength: number,
): Generator<Buffer> {
  // 1. 输入类型处理与验证
  let buffer
  if (typeof text === 'string') {
    buffer = Buffer.from(text, 'utf8')
  }
  else if (Buffer.isBuffer(text)) {
    buffer = text
  }
  else {
    throw new TypeError('text must be string or Buffer')
  }

  if (!Number.isInteger(byteLength) || byteLength <= 0) {
    throw new Error('byteLength must be greater than 0')
  }

  // 2. 循环分割超过长度的部分
  while (buffer.length > byteLength) {
    // 2.1 优先找自然边界（换行/空格）
    let splitAt = _findLastNewlineOrSpaceWithinLimit(buffer, byteLength)

    // 2.2 无自然边界则找UTF-8安全分割点
    if (splitAt < 0) {
      splitAt = _findSafeUtf8SplitPoint(buffer, byteLength)
    }

    // 2.3 调整分割点避免截断XML实体
    splitAt = _adjustSplitPointForXmlEntity(buffer, splitAt)

    // 2.4 异常兜底
    if (splitAt < 0) {
      throw new Error(
        'Maximum byte length is too small or invalid text structure near \'&\' or invalid UTF-8',
      )
    }

    // 2.5 提取分片并去除首尾空白
    const chunkBuffer = buffer.slice(0, splitAt)
    const chunkStr = chunkBuffer.toString('utf8').trim()
    if (chunkStr) {
      yield Buffer.from(chunkStr, 'utf8')
    }

    // 2.6 处理剩余缓冲区（避免死循环）
    const advance = splitAt > 0 ? splitAt : 1
    buffer = buffer.slice(advance)
  }

  // 3. 处理剩余部分
  const remainingStr = buffer.toString('utf8').trim()
  if (remainingStr) {
    yield Buffer.from(remainingStr, 'utf8')
  }
}

export class EdgeTTS {
  BASE_URL = 'speech.platform.bing.com/consumer/speech/synthesize/readaloud'
  TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4'
  WSS_URL = `wss://${this.BASE_URL}/edge/v1?TrustedClientToken=${this.TRUSTED_CLIENT_TOKEN}`
  VOICE_LIST = `https://${this.BASE_URL}/voices/list?trustedclienttoken=${this.TRUSTED_CLIENT_TOKEN}`
  CHROMIUM_FULL_VERSION = '130.0.2849.68'
  CHROMIUM_MAJOR_VERSION = this.CHROMIUM_FULL_VERSION.split('.', 1)[0]
  SEC_MS_GEC_VERSION = `1-${this.CHROMIUM_FULL_VERSION}`
  BASE_HEADERS = {
    'User-Agent': `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${this.CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${this.CHROMIUM_MAJOR_VERSION}.0.0.0`,
    'Accept-Encoding': 'gzip, deflate, br',
    'Accept-Language': 'en-US,en;q=0.9',
  }

  WSS_HEADERS = Object.assign({}, this.BASE_HEADERS, {
    'Pragma': 'no-cache',
    'Cache-Control': 'no-cache',
    'Origin': 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
  })

  VOICE_HEADERS = Object.assign({}, this.BASE_HEADERS, {
    'Authority': 'speech.platform.bing.com',
    'Sec-CH-UA':
      `" Not;A Brand";v="99", "Microsoft Edge";v="${this.CHROMIUM_MAJOR_VERSION}",`
      + ` "Chromium";v="${this.CHROMIUM_MAJOR_VERSION}"`,
    'Sec-CH-UA-Mobile': '?0',
    'Accept': '*/*',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Dest': 'empty',
  })

  texts: Array<Buffer> = []

  /**
   * Perform speech synthesis
   * @param text string 待合成文本
   * @param voice string 语音名称
   * @param rate string 语速
   * @param volume string 音量
   * @param pitch string 音调
   */
  public async speech(text: string) {
    this.texts = Array.from(splitTextByByteLength(text, 4096))
  }

  public async getVoiceList() {
    const res = await fetch(
      `${this.VOICE_LIST}&Sec-MS-GEC=${generateSecMsGecToken()}&Sec-MS-GEC-Version=${this.SEC_MS_GEC_VERSION}`,
      {
        method: 'GET',
        headers: this.VOICE_HEADERS,
      },
    )
    if (!res.ok) {
      throw new Error(
        `Failed to fetch voice list: ${res.status} ${res.statusText}`,
      )
    }
    let data = await res.json()
    // Remove leading and trailing whitespace from categories and personalities.
    // This has only happened in one case with the zh-CN-YunjianNeural voice
    // where there was a leading space in one of the categories.
    data = data.map((voice: any) => {
      voice.VoiceTag.ContentCategories = voice?.VoiceTag?.ContentCategories.map(
        (category: string) => category.trim(),
      )
      voice.VoiceTag.VoicePersonalities
        = voice?.VoiceTag?.VoicePersonalities.map((personality: string) =>
          personality.trim(),
        )
      return voice
    })
    return data
  }

  // public async batchSpeech(fileList: Array<string>) {}
}

export default EdgeTTS
