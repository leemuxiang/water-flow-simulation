# 设计文档：XZ 平面水流模拟循环

## 概述
本应用展示了一个在 3D 水平 (XZ) 平面上实现的高性能 2D 水流模拟。它采用了双重实现策略，允许用户并排比较 **React Three Fiber (R3F)** 和 **Vanilla Three.js (原生 JS)** 的逻辑。

## 审美与氛围
- **视觉风格**：“技术蓝图”风格（深石板色背景，青色点缀，高对比度 UI）。
- **字体**：UI 使用 Inter，数据展示使用 JetBrains Mono。
- **动画**：平滑且持续的基于 UV 偏移 (UV-offset) 的流动效果。

## 架构逻辑
项目分为两个主要视图（标签面 A 和 标签面 B）：

### 标签面 A：React Three Fiber (声明式)
- **引擎**：使用 `@react-three/fiber` 和 `@react-three/drei`。
- **逻辑**：利用 React hooks（`useMemo`, `useFrame`）驱动纹理更新和状态切换。
- **组件**：`FlowArea` 组件简化了单个流动片段的渲染。

### 标签面 B：Vanilla Three.js (指令式)
- **引擎**：原生 `THREE.js` 类。
- **逻辑**：单个 `VanillaFlowScene` 组件通过 `requestAnimationFrame` 管理 `WebGLRenderer` 和指令式动画循环。
- **用途**：展示了在没有 React 的原生游戏引擎或独立部署环境中的 parity（对等性）。

## 场景布局：风车状闭环 (Pinwheel Loop)
两个场景都实现了一个“风车”布局：
- 四条管道（尺寸分别为 32x4 和 4x32 单位）。
- 采用偏移位置，防止拐角处重叠。
- 方向分别配置为 (+X, -X, +Z, -Z)，形成连续顺时针流动。

## 用户界面
- **导航**：简洁的标签系统 (A vs B)。
- **侧边栏**：根据上下文提供方向控制（标签 A）或实现逻辑统计（标签 B）。
- **控件**：实时强度（速度）滑块和“系统停止”紧急按钮。
