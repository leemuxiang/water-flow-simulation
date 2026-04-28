# 技术文章：在受控与原生 3D 循环中实现 UV 偏移流动

## 挑战
在 3D 场景中表现流体运动通常需要复杂的粒子系统或繁重的着色器 (Shader) 模拟。然而，对于工业仪表盘或逻辑图，在静态平面上使用 “UV 偏移” 策略在性能和可维护性上都更具优势。

## 核心策略：UV 矩阵操作
我们不移动顶点，而是移动 **纹理坐标**。通过每一帧循环修改重复纹理的 `offset.x`，可以创造出无限流动的错觉。

### 在 React Three Fiber 中的实现
在 R3F 中，我们利用 `useFrame` 勾子更新纹理偏移。由于纹理是在 `useMemo` 中定义的，我们可以确保 React 的状态与 Three.js 对象之间保持同步。

```tsx
useFrame((state, delta) => {
  texture.offset.x -= speed * delta * 0.4;
});
```

### 在 Vanilla Three.js 中的实现
在非受控环境中，我们需要手动设置时钟并请求动画帧。项目中的“标签 B”实现展示了如何通过 `useRef` 存储 props 来弥合这一差距，使原生循环可以读取数据而不会触发不必要的 React 重新渲染。

```ts
const animate = () => {
  const delta = clock.getDelta();
  // 安全访问 Ref 缓存的 props
  if (params.isRunning) {
    texture.offset.x -= params.speed * delta * 0.4;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
};
```

## 构建连续闭环
风车状闭环的难点在于 UV 方向。通过旋转纹理矩阵（而不是几何体本身），我们可以让数据流在不同方向的管道中保持逻辑一致：

- **X 轴流动**: `rotation = 0`
- **Z 轴流动**: `rotation = -Math.PI / 2` (顺时针调整)

## 性能优势
- **几何体零开销**: 每个管道仅由 2 个三角形组成 (PlaneGeometry)。
- **基于纹理**: 纹理仅在 128x128 像素的 Canvas 上绘制一次，并在所有几何体之间共享。
- **渲染批次 (Draw Calls)**: 通过在不同片段之间共用同一个材质实例，极大地优化了渲染开销。

## 结论
这种双标签页的实现方式证明了：无论使用像 React 这样的声明式框架，还是原生的指令式循环，Three.js 的矩阵操作原理始终是实现高性能 Web 视觉效果的关键。
