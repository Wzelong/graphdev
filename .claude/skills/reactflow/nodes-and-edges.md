# Nodes, Edges, and Handles

## Built-in Components

### MiniMap

Bird's-eye view for navigation. Customize node colors with `nodeColor` function.

```jsx
import { MiniMap } from "@xyflow/react";
<MiniMap />
```

### Controls

Viewport controls: zoom in/out, fit view, toggle interactivity.

```jsx
import { Controls } from "@xyflow/react";
<Controls />
```

### Background

Grid pattern behind the flow. Variants: dots, lines, cross.

```jsx
import { Background } from "@xyflow/react";
<Background />
```

### Panel

Fixed overlay for UI elements (titles, buttons, legends).

```jsx
import { Panel } from "@xyflow/react";
<Panel position="top-left">My Panel</Panel>
```

## Custom Edges

Custom edges are React components. Use `<BaseEdge />` to render SVG paths.

### Basic custom edge

```jsx
import { BaseEdge, getStraightPath } from "@xyflow/react";

export function CustomEdge({ id, sourceX, sourceY, targetX, targetY }) {
  const [edgePath] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  return <BaseEdge id={id} path={edgePath} />;
}
```

### Register and use

```jsx
// Define outside component
const edgeTypes = { "custom-edge": CustomEdge };

// Pass to ReactFlow
<ReactFlow edgeTypes={edgeTypes} />

// Use in edge data
const edges = [{ id: "e1", source: "n1", target: "n2", type: "custom-edge" }];
```

### Path utility functions

- `getBezierPath` — curved bezier (default)
- `getSimpleBezierPath` — simpler bezier curve
- `getSmoothStepPath` — rounded right-angle path
- `getStraightPath` — direct line

All return `[edgePath, labelX, labelY]` — the SVG path string plus midpoint coordinates for label positioning.

### Custom SVG paths

Build custom shapes using SVG path commands:
- `M x y` — move to point
- `L x y` — line to point
- `Q cx cy x y` — quadratic bezier curve (cx,cy = control point)

Start at `sourceX, sourceY` and end at `targetX, targetY` (provided as props).

## Edge Labels

Use `<EdgeLabelRenderer />` to render React components along edges. Labels are rendered outside SVG via a portal.

```jsx
import {
  BaseEdge,
  EdgeLabelRenderer,
  getStraightPath,
  useReactFlow,
} from "@xyflow/react";

export default function CustomEdge({ id, sourceX, sourceY, targetX, targetY }) {
  const { deleteElements } = useReactFlow();
  const [edgePath, labelX, labelY] = getStraightPath({
    sourceX, sourceY, targetX, targetY,
  });

  return (
    <>
      <BaseEdge id={id} path={edgePath} />
      <EdgeLabelRenderer>
        <button
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: "all",
          }}
          className="nodrag nopan"
          onClick={() => deleteElements({ edges: [{ id }] })}
        >
          delete
        </button>
      </EdgeLabelRenderer>
    </>
  );
}
```

**Important:** Add `pointer-events: all` for interactive labels. Add `nodrag nopan` classes to prevent canvas interaction.

## Handles

### Basic handles

```jsx
import { Handle, Position } from "@xyflow/react";

function CustomNode() {
  return (
    <div className="custom-node">
      <Handle type="target" position={Position.Top} />
      <div>Content</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
```

### Multiple handles

Multiple handles of the same type need unique `id` props:

```jsx
<Handle type="target" position={Position.Top} />
<Handle type="source" position={Position.Right} id="a" />
<Handle type="source" position={Position.Bottom} id="b" />
```

Connect to specific handles via `sourceHandle`/`targetHandle` on edges:

```js
const edges = [
  { id: "e1", source: "n1", sourceHandle: "a", target: "n2" },
  { id: "e2", source: "n1", sourceHandle: "b", target: "n3" },
];
```

### Custom handle appearance

Wrap a custom component with `<Handle />`. Set handle's `border` and `background` to `none`, match `width`/`height` to custom component, and add `pointer-events: none` to the child.

### Typeless handles

Set `connectionMode="Loose"` on `<ReactFlow />` to allow handles without a specific type (source or target).

### Dynamic handles

If you programmatically add/remove/reposition handles, call `useUpdateNodeInternals()` to update React Flow's internal state.

### Hiding handles

Use `visibility: hidden` or `opacity: 0`. **Never use `display: none`** — React Flow needs handle dimensions.

### Handle CSS classes during connection

- `connecting` — connection line is above the handle
- `valid` — connection is valid
