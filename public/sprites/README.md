# 精灵图替换说明

将您自己的像素风格图片放在此目录下，游戏会自动加载它们。如果图片不存在，会自动使用 emoji 作为替代。

## 目录结构

```
public/sprites/
├── cat/                    # 小猫精灵图
│   ├── default.png         # 默认状态 🐱
│   ├── thinking.png        # 思考中 🤔
│   ├── hesitating.png      # 犹豫中 😼
│   ├── reaching.png        # 伸爪子 😸
│   ├── happy.png           # 开心 😺
│   └── confused.png        # 困惑 😿
│
├── blogger/                # 博主精灵图
│   ├── default.png         # 默认状态 👩
│   ├── neutral.png         # 中性表情 😐
│   ├── happy.png           # 开心 😊
│   ├── happy_slight.png    # 微笑 🙂
│   ├── worried.png         # 担心 😟
│   ├── worried_strong.png  # 非常担心 😰
│   ├── excited.png         # 激动 😄
│   └── disappointed.png    # 失望 😞
│
└── items/                  # 道具精灵图
    ├── bowl.png            # 碗 🥣
    └── paw.png             # 猫爪 🐾
```

## 小猫状态说明

| 文件名 | 状态 | 出现时机 |
|--------|------|----------|
| `default.png` | 🐱 默认 | 普通站立状态 |
| `thinking.png` | 🤔 思考 | 选择阶段思考中 |
| `hesitating.png` | 😼 犹豫 | 伸爪子又缩回 |
| `reaching.png` | 😸 伸爪 | 准备触碰物品 |
| `happy.png` | 😺 开心 | 选对了！ |
| `confused.png` | 😿 困惑 | 选错了... |

## 博主状态说明

| 文件名 | 状态 | 出现时机 |
|--------|------|----------|
| `default.png` | 👩 默认 | 普通状态 |
| `neutral.png` | 😐 中性 | 无提示时 |
| `happy.png` | 😊 开心 | 玩家hover正确物品（强提示） |
| `happy_slight.png` | 🙂 微笑 | 玩家hover正确物品（弱提示） |
| `worried.png` | 😟 担心 | 玩家hover错误物品（弱提示） |
| `worried_strong.png` | 😰 紧张 | 玩家hover错误物品（强提示） |
| `excited.png` | 😄 激动 | 玩家选对时 |
| `disappointed.png` | 😞 失望 | 玩家选错时 |

## 注意事项

1. **图片格式**: 建议使用 PNG（支持透明背景）
2. **建议尺寸**: 64x64 像素
3. **像素风格**: 为了保持像素风格，建议使用低分辨率图片
4. **自动回退**: 如果某个状态的图片不存在，会自动显示对应的 emoji
5. **图片渲染**: 图片会以 `image-rendering: pixelated` 方式渲染，保持像素清晰

## 音频文件

在 `public/audio/` 目录下放置音频文件：

| 文件名 | 用途 |
|--------|------|
| `zhenbang.mp3` | 猜对时播放的"真棒！"音效 |

## 完整目录示例

```
public/
├── sprites/
│   ├── cat/
│   │   ├── default.png
│   │   ├── thinking.png
│   │   ├── hesitating.png
│   │   ├── reaching.png
│   │   ├── happy.png
│   │   └── confused.png
│   ├── blogger/
│   │   ├── default.png
│   │   ├── neutral.png
│   │   ├── happy.png
│   │   ├── happy_slight.png
│   │   ├── worried.png
│   │   ├── worried_strong.png
│   │   ├── excited.png
│   │   └── disappointed.png
│   └── items/
│       ├── bowl.png
│       └── paw.png
└── audio/
    └── zhenbang.mp3
```

## 如何制作像素精灵图

1. 使用 Aseprite、Piskel 或 Photoshop 等工具
2. 创建 64x64 像素的画布
3. 使用有限的颜色调色板（建议 16-32 色）
4. 导出为 PNG 格式
5. 放置到对应目录下
