# Styling, Layout, and Performance

## Theming

### Default styles

```js
import "@xyflow/react/dist/style.css";
```

### Dark/light mode

```jsx
<ReactFlow colorMode="dark" /> // "dark" | "light" | "system"
```

Style based on color mode:

```css
.dark .react-flow__node { background: #777; color: white; }
.light .react-flow__node { background: white; color: #111; }
```

### Style props

```jsx
<ReactFlow style={{ background: "red", width: "100%", height: 300 }} />
```

### CSS Variables

Override under `.react-flow`:

```css
.react-flow {
  --xy-node-background-color-default: #ff5050;
}
```

Key variables:

| Variable | Default |
|---|---|
| `--xy-edge-stroke-default` | `#b1b1b7` |
| `--xy-edge-stroke-width-default` | `1` |
| `--xy-edge-stroke-selected-default` | `#555` |
| `--xy-connectionline-stroke-default` | `#b1b1b7` |
| `--xy-node-color-default` | `inherit` |
| `--xy-node-border-default` | `1px solid #1a192b` |
| `--xy-node-background-color-default` | `#fff` |
| `--xy-node-boxshadow-hover-default` | `0 1px 4px 1px rgba(0,0,0,0.08)` |
| `--xy-node-boxshadow-selected-default` | `0 0 0 0.5px #1a192b` |
| `--xy-handle-background-color-default` | `#1a192b` |
| `--xy-handle-border-color-default` | `#fff` |
| `--xy-selection-background-color-default` | `rgba(0,89,220,0.08)` |
| `--xy-minimap-background-color-default` | `#fff` |
| `--xy-controls-button-background-color-default` | `#fefefe` |
| `--xy-resize-background-color-default` | `#3367d9` |

### Key CSS Classes

| Class | Description |
|---|---|
| `.react-flow` | Outermost container |
| `.react-flow__node` | Each node |
| `.react-flow__node.selected` | Selected node |
| `.react-flow__node-default` | Default node type |
| `.react-flow__node-input` | Input node type |
| `.react-flow__node-output` | Output node type |
| `.react-flow__edge` | Each edge |
| `.react-flow__edge.selected` | Selected edge |
| `.react-flow__edge.animated` | Animated edge |
| `.react-flow__edge-path` | Edge SVG path |
| `.react-flow__handle` | Handle element |
| `.react-flow__handle-top/right/bottom/left` | Handle positions |
| `.react-flow__background` | Background component |
| `.react-flow__minimap` | MiniMap component |
| `.react-flow__controls` | Controls component |

**Warning:** Some internal classes are required for functionality. Don't override them blindly.

### Third-party styling (Tailwind, etc.)

Use `base.css` instead of `style.css` when fully replacing styles:

```js
import "@xyflow/react/dist/base.css"; // Required minimum
```

**Important:** Import Tailwind's entry point *after* React Flow's base styles.

```js
import "@xyflow/react/dist/style.css";
import "tailwind.css";
```

Tailwind example node:

```jsx
function CustomNode({ data }) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-stone-400">
      <div className="text-lg font-bold">{data.name}</div>
      <Handle type="target" position={Position.Top} className="w-16 !bg-teal-500" />
      <Handle type="source" position={Position.Bottom} className="w-16 !bg-teal-500" />
    </div>
  );
}
```

## Utility Classes

| Class | Effect |
|---|---|
| `nodrag` | Prevents drag on element (use on inputs, buttons, sliders) |
| `nopan` | Prevents panning when interacting with element |
| `nowheel` | Prevents zoom when scrolling inside element (for scrollable content) |

```tsx
// Example: slider inside a node
<input className="nodrag" type="range" min={0} max={100} />

// Scrollable content
<div className="nowheel" style={{ overflow: "auto" }}>
  <p>Scrollable content...</p>
</div>
```

Custom nodes have no default styles — style them yourself.

## Performance

### Memoize components

Custom node and edge components should be memoized or defined outside the parent component:

```tsx
const NodeComponent = memo(({ data }) => {
  return <div>{data.label}</div>;
});
```

### Memoize functions

```tsx
const onNodeClick = useCallback((event, node) => {
  console.log("clicked", node);
}, []);

// Also memoize objects like defaultEdgeOptions, snapGrid
const defaultEdgeOptions = useMemo(() => ({ animated: true }), []);
```

### Avoid accessing full nodes array

Don't subscribe to the entire `nodes` array in components — use selectors:

```tsx
// Bad: re-renders on every node change
const nodes = useStore((state) => state.nodes);

// Good: only re-renders when selection changes
const selectedNodeIds = useStore((state) => state.selectedNodeIds);
```

### Collapse large node trees

Toggle visibility with the `hidden` property:

```tsx
const handleNodeClick = (targetNode) => {
  if (targetNode.data.children) {
    setNodes((prev) =>
      prev.map((node) =>
        targetNode.data.children.includes(node.id)
          ? { ...node, hidden: !node.hidden }
          : node,
      ),
    );
  }
};
```

### Simplify styles

Complex CSS (animations, shadows, gradients) impacts performance with many nodes. Simplify when possible.
