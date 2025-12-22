import type { Item } from '@/types/game'

// 可用物品列表
export const ITEMS: Item[] = [
  { id: 'ball', name: '网球', emoji: '🎾' },
  { id: 'fish-toy', name: '小鱼', emoji: '🐠' },
  { id: 'mouse', name: '老鼠', emoji: '🐭' },
  { id: 'yarn', name: '毛线', emoji: '🧶' },
  { id: 'bell', name: '铃铛', emoji: '🔔' },
  { id: 'feather', name: '羽毛', emoji: '🪶' },
  { id: 'carrot', name: '萝卜', emoji: '🥕' },
  { id: 'tissue', name: '纸巾', emoji: '🧻' },
  { id: 'cream', name: '面霜', emoji: '🧴' },
  { id: 'sock', name: '袜子', emoji: '🧦' },
  { id: 'leaf', name: '树叶', emoji: '🍃' },
  { id: 'star', name: '星星', emoji: '⭐' },
]

// 随机获取指定数量的物品
export function getRandomItems(count: number): Item[] {
  const shuffled = [...ITEMS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

// 随机获取目标物品
export function getRandomTarget(items: Item[]): Item {
  const index = Math.floor(Math.random() * items.length)
  return items[index]
}
