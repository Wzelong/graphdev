# Advanced Features

## Sub-Flows

Group nodes using parent-child relationships. Use `parentId` (renamed from `parentNode` in v11.11.0).

### Adding child nodes

```jsx
const nodes = [
  {
    id: "group",
    type: "group",
    position: { x: 0, y: 0 },
    style: { width: 300, height: 200 },
  },
  {
    id: "child",
    parentId: "group",
    extent: "parent",  // constrains child inside parent
    position: { x: 10, y: 10 },  // relative to parent
    data: { label: "Child Node" },
  },
];
```

**Important:** Parent nodes must appear before their children in the `nodes` array.

### Key behaviors

- Child position is relative to parent (0,0 = top left of parent)
- Moving parent moves children automatically
- `extent: 'parent'` prevents dragging children outside parent
- `extent` only works on nodes that have a `parentId`
- `group` type is a convenience type with no handles — any node type can be a parent
- Set `draggable: false` on children to lock them in place

### Edge z-index

Edges render below nodes by default. Edges connected to a child node render above nodes. Customize with `zIndex`:

```jsx
const defaultEdgeOptions = { zIndex: 1 };
<ReactFlow defaultEdgeOptions={defaultEdgeOptions} />
```

## Viewport / Panning and Zooming

### Default controls (slippy map style)

- Pan: pointer drag
- Zoom: pinch or scroll
- Select: Shift + pointer drag

### Design tool controls (Figma-like)

```jsx
<ReactFlow
  panOnScroll           // scroll to pan
  selectionOnDrag       // drag to select
  panOnDrag={false}     // disable drag-to-pan
  selectionMode="partial"  // select partially covered nodes
/>
```

In this mode:
- Pan: scroll, middle/right mouse drag, space + pointer drag
- Zoom: pinch or Cmd + scroll
- Select: pointer drag

## Server-Side Rendering

Supported since React Flow 12. Requires explicit configuration since nodes can't be measured on the server.

### Node dimensions

Pass explicit `width` and `height` (or `initialWidth`/`initialHeight` for dynamic content):

```js
const nodes = [
  {
    id: "1",
    type: "default",
    position: { x: 0, y: 0 },
    data: { label: "Node 1" },
    width: 100,
    height: 50,
  },
];
```

- `width`/`height` — static, used as inline style
- `initialWidth`/`initialHeight` — used only until client-side measurement occurs

### Handle positions for edge rendering

Provide handle positions so edges can render on the server:

```js
import { Position } from "@xyflow/react";

const nodes = [
  {
    id: "1",
    position: { x: 0, y: 0 },
    data: { label: "Node 1" },
    width: 100,
    height: 50,
    handles: [
      { type: "target", position: Position.Top, x: 50, y: 0 },
      { type: "source", position: Position.Bottom, x: 50, y: 50 },
    ],
  },
];
```

### fitView on server

Pass container dimensions to `<ReactFlow />`:

```jsx
<ReactFlow nodes={nodes} edges={edges} fitView width={1000} height={500} />
```

### ReactFlowProvider SSR

```jsx
<ReactFlowProvider
  initialNodes={nodes}
  initialEdges={edges}
  initialWidth={1000}
  initialHeight={500}
  fitView
>
  <App />
</ReactFlowProvider>
```

### Static HTML generation

```js
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ReactFlow, Background } from "@xyflow/react";

function toHTML({ nodes, edges, width, height }) {
  return renderToStaticMarkup(
    React.createElement(
      ReactFlow,
      { nodes, edges, width, height, minZoom: 0.2, fitView: true },
      React.createElement(Background, null),
    ),
  );
}
```

## TypeScript

### Basic types

```tsx
import {
  type Node,
  type Edge,
  type OnConnect,
  type OnNodesChange,
  type OnEdgesChange,
  type FitViewOptions,
  type DefaultEdgeOptions,
} from "@xyflow/react";

const initialNodes: Node[] = [
  { id: "1", data: { label: "Node 1" }, position: { x: 5, y: 5 } },
];
const initialEdges: Edge[] = [{ id: "e1-2", source: "1", target: "2" }];
```

### Custom node types

```tsx
import type { Node, NodeProps } from "@xyflow/react";

type NumberNode = Node<{ number: number }, "number">;

export default function NumberNode({ data }: NodeProps<NumberNode>) {
  return <div>{data.number}</div>;
}
```

**Note:** Use `type` not `interface` for node data — interfaces don't work with the generic.

### Custom edge types

```tsx
import { BaseEdge, getStraightPath, type EdgeProps, type Edge } from "@xyflow/react";

type CustomEdge = Edge<{ value: number }, "custom">;

export default function CustomEdge({
  id, sourceX, sourceY, targetX, targetY,
}: EdgeProps<CustomEdge>) {
  const [edgePath] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  return <BaseEdge id={id} path={edgePath} />;
}
```

### Node/Edge union types

```tsx
import type { BuiltInNode, BuiltInEdge } from "@xyflow/react";

type AppNode = BuiltInNode | NumberNode | TextNode;
type AppEdge = BuiltInEdge | CustomEdge;
```

Pass union types to callbacks and hooks:

```tsx
const onNodeDrag: OnNodeDrag<AppNode> = useCallback((_, node) => {
  if (node.type === "number") {
    console.log(node.data.number); // type-safe
  }
}, []);

const onNodesChange: OnNodesChange<AppNode> = useCallback(
  (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
  [],
);
```

### Typed hooks

```tsx
const { getNodes, getEdges } = useReactFlow<AppNode, AppEdge>();
const nodes = useStore((s: ReactFlowState<AppNode>) => s.nodes);
const nodesData = useNodesData<AppNode>(sourceId);
```

### Type guards

```tsx
function isNumberNode(node: AppNode): node is NumberNode {
  return node.type === "number";
}

const numberNodes = nodes.filter(isNumberNode); // NumberNode[]
```
