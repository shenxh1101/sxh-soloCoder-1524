## 1. 架构设计

纯前端单页应用，数据存储在浏览器 localStorage 中，无需后端服务，开箱即用。

```mermaid
flowchart TD
    A["UI层 (HTML/CSS/JS)"] --> B["业务逻辑层"]
    B --> C["数据存储层 (localStorage)"]
    C --> B
    B --> A
```

## 2. 技术说明

- **前端技术栈**：原生 HTML + CSS + JavaScript（ES6+）
- **构建工具**：无需构建工具，直接运行
- **后端**：无
- **数据库**：浏览器 localStorage（JSON格式存储）
- **图表**：原生 Canvas 绘制简单柱状图，不依赖第三方库

### 技术选型理由
- 纯前端方案，轻量快速，打开即用
- localStorage 足够存储小型水果店数月数据
- 无依赖，部署简单，可直接在浏览器打开使用
- 原生 JS 性能好，学习成本低

## 3. 页面/功能结构

单页应用，通过 Tab 切换不同功能模块：

| 模块 | 说明 |
|------|------|
| 库存看板 | 首页，默认展示 |
| 进货管理 | 进货录入和记录 |
| 销售管理 | 销售录入和记录 |
| 损耗管理 | 损耗录入和记录 |
| 统计分析 | 销售/损耗/毛利统计 |

## 4. 数据模型

### 4.1 数据结构定义

```javascript
// 水果品种配置
const FRUITS = [
  { id: 'apple', name: '苹果', emoji: '🍎', color: '#ef4444' },
  { id: 'banana', name: '香蕉', emoji: '🍌', color: '#eab308' },
  { id: 'orange', name: '橘子', emoji: '🍊', color: '#f97316' },
  { id: 'grape', name: '葡萄', emoji: '🍇', color: '#a855f7' },
  { id: 'watermelon', name: '西瓜', emoji: '🍉', color: '#22c55e' }
]

// 库存数据结构
inventory: {
  fruitId: {
    quantity: number,      // 当前库存（斤）
    avgCostPrice: number,  // 平均进价（元/斤）
    lastPurchaseDate: string
  }
}

// 进货记录
purchase: {
  id: string,
  fruitId: string,
  quantity: number,   // 斤
  unitPrice: number,  // 元/斤
  totalPrice: number, // 元
  date: string,       // YYYY-MM-DD
  timestamp: number
}

// 销售记录
sale: {
  id: string,
  fruitId: string,
  quantity: number,   // 斤
  unitPrice: number,  // 售价（元/斤）
  totalPrice: number, // 元
  costPrice: number,  // 成本（元）
  profit: number,     // 毛利（元）
  date: string,
  timestamp: number
}

// 损耗记录
loss: {
  id: string,
  fruitId: string,
  quantity: number,   // 斤
  costPrice: number,  // 损耗成本（元）
  reason: string,     // 可选：腐烂/损坏/其他
  date: string,
  timestamp: number
}
```

### 4.2 数据存储键名
- `fruit_store_inventory` - 库存数据
- `fruit_store_purchases` - 进货记录数组
- `fruit_store_sales` - 销售记录数组
- `fruit_store_losses` - 损耗记录数组
- `fruit_store_settings` - 设置（如售价、预警阈值等）

## 5. 核心算法

### 5.1 库存平均进价计算（移动加权平均）
```
新平均进价 = (原库存总值 + 新进货总值) / (原库存数量 + 新进货数量)
```

### 5.2 毛利计算
```
毛利 = 销售金额 - 销售成本
销售成本 = 销售数量 × 平均进价
```

### 5.3 预计可售天数
```
可售天数 = 当前库存 / 近7天平均日销量
（不足7天数据时按实际天数计算，无销售数据时显示"暂无数据"）
```

### 5.4 损耗率
```
损耗率 = 损耗数量 / (期初库存 + 本期进货) × 100%
```
