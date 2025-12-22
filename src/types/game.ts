// 游戏模式
export type GameMode = 'cat' | 'blogger'

// 游戏界面
export type GameScreen = 'menu' | 'mode-select' | 'game' | 'result' | 'feedback'

// 游戏状态
export type GameState =
  | 'idle'
  | 'showing-items'      // 展示物品
  | 'selecting-target'   // 博主模式: 选择目标物品
  | 'speaking'           // 博主说指令
  | 'covering'           // 盖住物品
  | 'shuffling'          // 打乱位置
  | 'hinting'            // 博主模式: 暗示阶段 (旧)
  | 'tug-of-war'         // 博主模式: 拉扯阶段 (新)
  | 'selecting'          // 小猫模式: 玩家选择
  | 'cat-selecting'      // 博主模式: 小猫选择 (旧)
  | 'revealing'          // 揭示结果
  | 'rewarding'          // 发放奖励

// 物品定义
export interface Item {
  id: string
  name: string
  emoji: string         // 临时用emoji，后续替换为精灵图
  sprite?: string       // 精灵图路径
}

// 博主表情
export type BloggerExpression =
  | 'neutral'
  | 'happy'
  | 'worried'
  | 'excited'
  | 'disappointed'

// 小猫状态
export type CatState =
  | 'idle'
  | 'thinking'
  | 'hesitating'
  | 'reaching'
  | 'happy'
  | 'confused'

// 连击等级
export type ComboTier = 'normal' | 'good' | 'great' | 'amazing' | 'legendary' | 'fail'

// 游戏结果
export interface RoundResult {
  correct: boolean
  reward: number
  combo?: number
  lostCombo?: number
  multiplier?: number
  tier: ComboTier
}
