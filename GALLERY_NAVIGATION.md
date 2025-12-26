# 相册翻页功能说明

本文档说明相册图片查看器的翻页功能实现。

## 功能概览

### 操作方式

| 操作 | 快捷键 | 鼠标 | 说明 |
|------|---------|------|------|
| 上一张 | ← 左箭头 | 点击左侧箭头按钮 | 切换到上一张照片 |
| 下一张 | → 右箭头 | 点击右侧箭头按钮 | 切换到下一张照片 |
| 关闭查看器 | ESC | 点击背景或 × 按钮 | 关闭大图查看器 |

### 界面元素

```
+----------------------------------------------------------+
|  ‹  |              照片              |  ›  |
|       |        +------------+       |      |
| 上    |        |            |       | 下  |
| 一    |        |   Image    |       | 一  |
| 张    |        |            |       | 张  |
|       |        +------------+       |      |
|       |        3 / 20             |      |
|       |  标题                  |      |
|       |  描述                  |      |
|       +----------------------------+
+----------------------------------------------------------+
```

- 左上角：照片计数（当前位置 / 当前页总数）
- 左右两侧：翻页箭头按钮
- 右上角：关闭按钮 (×)

## 技术实现

### 1. 状态管理

```typescript
const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
const pendingPhotoIndexRef = useRef<number | null>(null);
```

### 2. 键盘事件监听

```typescript
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (!selectedPhoto) return;

    switch (e.key) {
      case 'ArrowLeft':
        navigatePhoto(-1);
        break;
      case 'ArrowRight':
        navigatePhoto(1);
        break;
      case 'Escape':
        setSelectedPhoto(null);
        break;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [selectedPhoto, photos, page, hasMore]);
```

### 3. 翻页逻辑

```typescript
const navigatePhoto = (direction: number) => {
  if (!selectedPhoto) return;

  const currentIndex = photos.findIndex((photo) => photo.id === selectedPhoto.id);
  let newIndex = currentIndex + direction;

  // 同一页内翻页
  if (newIndex >= 0 && newIndex < photos.length) {
    setSelectedPhoto(photos[newIndex]);
    return;
  }

  // 跨页翻页
  if (newIndex < 0) {
    // 第一张 → 上一页最后一张
    if (page > 1) {
      pendingPhotoIndexRef.current = photos.length - 1;
      setPage((p) => p - 1);
    }
  } else if (newIndex >= photos.length) {
    // 最后一张 → 下一页第一张
    if (hasMore) {
      pendingPhotoIndexRef.current = 0;
      setPage((p) => p + 1);
    }
  }
};
```

### 4. 跨页处理

使用 `useRef` 存储待选中的照片索引，避免闭包问题：

```typescript
useEffect(() => {
  async function loadPhotos() {
    const response = await galleryApi.getPhotos(page, 20);
    setPhotos(response.data);

    // 跨页后自动选中对应照片
    if (pendingPhotoIndexRef.current !== null) {
      const index = pendingPhotoIndexRef.current;
      if (response.data[index]) {
        setSelectedPhoto(response.data[index]);
      }
      pendingPhotoIndexRef.current = null;
    }
  }
  loadPhotos();
}, [page]);
```

### 5. UI 组件

#### 左右箭头按钮

```typescript
<button
  onClick={(e) => {
    e.stopPropagation();
    navigatePhoto(-1);
  }}
  disabled={page === 1 && currentIndex === 0}
  className="absolute left-4 top-1/2 -translate-y-1/2
    w-12 h-12 bg-black/50 hover:bg-neon-pink/80
    text-white text-3xl rounded-full flex items-center
    justify-center transition-all disabled:opacity-30
    disabled:cursor-not-allowed hover:scale-110"
>
  ‹
</button>
```

#### 照片计数显示

```typescript
<div className="absolute top-4 left-1/2 -translate-x-1/2
  px-4 py-2 bg-black/70 text-white rounded-full text-sm">
  {currentIndex + 1} / {photos.length}
</div>
```

## 样式特性

### 禁用状态

```css
.disabled:opacity-30          /* 降低不透明度 */
.disabled:cursor-not-allowed   /* 禁用鼠标指针 */
```

### 悬停效果

```css
hover:bg-neon-pink/80    /* 悬停时改变背景色 */
hover:scale-110            /* 悬停时放大 1.1 倍 */
```

### 过渡动画

```css
transition-all              /* 所有属性平滑过渡 */
```

## 边界情况处理

### 第一张照片

- 点击"上一张"：检查是否有上一页
  - 有上一页：加载上一页，自动选中最后一张照片
  - 无上一页：按钮禁用，不执行操作
- 键盘 ← 键：同样逻辑

### 最后一张照片

- 点击"下一张"：检查是否有下一页
  - 有下一页：加载下一页，自动选中第一张照片
  - 无下一页：按钮禁用，不执行操作
- 键盘 → 键：同样逻辑

### 用户体验优化

1. **视觉反馈**
   - 禁用按钮时降低不透明度 (30%)
   - 鼠标指针变为 not-allowed
   - 悬停时按钮放大 (1.1x)
   - 颜色变为霓虹粉

2. **加载状态**
   - 跨页翻页时保持查看器打开
   - 加载新页照片后自动选中目标照片
   - 使用 `useRef` 避免闭包问题

3. **防误操作**
   - 点击按钮时 `e.stopPropagation()` 防止关闭查看器
   - 点击图片时同样阻止事件冒泡

## 键盘快捷键

| 键 | 功能 | 说明 |
|-----|------|------|
| ← | 上一张 | 向左导航 |
| → | 下一张 | 向右导航 |
| ESC | 关闭 | 关闭查看器 |

## 性能优化

### 事件监听清理

```typescript
useEffect(() => {
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [...]);
```

### 使用 useRef 避免闭包

```typescript
const pendingPhotoIndexRef = useRef<number | null>(null);
```

避免在 useEffect 依赖中使用状态导致的问题。

## 未来优化建议

1. **预加载**：预加载相邻图片，提升翻页速度
2. **触摸滑动**：添加移动端触摸滑动支持
3. **缩放功能**：添加图片缩放功能
4. **全屏模式**：支持全屏查看模式
5. **自动播放**：添加幻灯片自动播放功能

## 相关组件

- Navigation 组件：主导航栏
- Footer 组件：页脚
- Gallery API 客户端：照片数据获取
