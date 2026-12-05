/** 面向用户的权益/订阅名称，避免在界面上暴露内部编码。 */
const ENTITLEMENT_NAMES: Record<string, string> = {
  'learning.basic': '基础学习包',
  'learning.plus': '进阶学习包',
  'songs.all': '歌曲全辑',
}

export function entitlementName(code: string) {
  return ENTITLEMENT_NAMES[code] || '订阅服务'
}
