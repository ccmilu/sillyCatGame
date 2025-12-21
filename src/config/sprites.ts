// 精灵图配置
// 定义角色的各种状态及其对应的图片和fallback emoji

export interface SpriteState {
  src: string      // 图片路径
  emoji: string    // fallback emoji
}

export interface SpriteConfig {
  [state: string]: SpriteState
}

// 小猫精灵图配置
export const catSprites: SpriteConfig = {
  default: { src: '/sprites/cat/default.png', emoji: '🐱' },
  thinking: { src: '/sprites/cat/thinking.png', emoji: '🤔' },
  hesitating: { src: '/sprites/cat/hesitating.png', emoji: '😼' },
  reaching: { src: '/sprites/cat/reaching.png', emoji: '😸' },
  happy: { src: '/sprites/cat/happy.png', emoji: '😺' },
  confused: { src: '/sprites/cat/confused.png', emoji: '😿' },
}

// 博主精灵图配置
export const bloggerSprites: SpriteConfig = {
  default: { src: '/sprites/blogger/default.png', emoji: '👩' },
  neutral: { src: '/sprites/blogger/neutral.png', emoji: '😐' },
  happy: { src: '/sprites/blogger/happy.png', emoji: '😊' },
  happy_slight: { src: '/sprites/blogger/happy_slight.png', emoji: '🙂' },
  worried: { src: '/sprites/blogger/worried.png', emoji: '😟' },
  worried_strong: { src: '/sprites/blogger/worried_strong.png', emoji: '😰' },
  excited: { src: '/sprites/blogger/excited.png', emoji: '😄' },
  disappointed: { src: '/sprites/blogger/disappointed.png', emoji: '😞' },
}

// 道具精灵图配置
export const itemSprites: SpriteConfig = {
  bowl: { src: '/sprites/items/bowl.png', emoji: '🥣' },
  paw: { src: '/sprites/items/paw.png', emoji: '🐾' },
}

// 根据emoji获取对应的精灵图配置
export function getSpriteByEmoji(emoji: string): SpriteState | null {
  // 小猫
  for (const state in catSprites) {
    if (catSprites[state].emoji === emoji) {
      return catSprites[state]
    }
  }
  // 博主
  for (const state in bloggerSprites) {
    if (bloggerSprites[state].emoji === emoji) {
      return bloggerSprites[state]
    }
  }
  // 道具
  for (const state in itemSprites) {
    if (itemSprites[state].emoji === emoji) {
      return itemSprites[state]
    }
  }
  return null
}

// 小猫emoji到状态的映射
export const catEmojiToState: { [emoji: string]: string } = {
  '🐱': 'default',
  '🤔': 'thinking',
  '😼': 'hesitating',
  '😸': 'reaching',
  '😺': 'happy',
  '😿': 'confused',
}

// 博主emoji到状态的映射
export const bloggerEmojiToState: { [emoji: string]: string } = {
  '👩': 'default',
  '😐': 'neutral',
  '😊': 'happy',
  '🙂': 'happy_slight',
  '😟': 'worried',
  '😰': 'worried_strong',
  '😄': 'excited',
  '😞': 'disappointed',
}
