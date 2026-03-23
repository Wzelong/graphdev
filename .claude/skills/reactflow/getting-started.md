# Getting Started with React Flow

## Core Terminology

- **Nodes** — Draggable elements with position (`{ x, y }`) and custom data. Built-in types: `default`, `input`, `output`. Fully customizable with React components.
- **Edges** — SVG paths connecting nodes. Built-in types: `default` (bezier), `smoothstep`, `step`, `straight`. Need `source` and `target` node IDs.
- **Handles** — Connection points on nodes (source or target). Default: grey circles. Can be positioned Top/Right/Bottom/Left.
- **Viewport** — The canvas containing all nodes. Has x, y, and zoom values. Drag to pan, scroll to zoom.
- **Selection** — Click to select node/edge. `Shift+drag` for box selection. `Cmd/Ctrl+click` for multi-select.
- **Connection Line** — Temporary edge shown while dragging from handle to handle.

## Installation

```bash
npm install @xyflow/react
```

## Building a Static Flow

### 1. Basic setup with Background and Controls

```jsx
import { ReactFlow, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

export default function App() {
  return (
    <div style={{ height: "100%", width: "100%" }}>
      <ReactFlow>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
```

### 2. Add nodes

Each node needs a unique `id` and a `position`. Data goes in the `data` object.

```jsx
const initialNodes = [
  {
    id: "n1",
    position: { x: 0, y: 0 },
    data: { label: "Node 1" },
    type: "input",
  },
  {
    id: "n2",
    position: { x: 100, y: 100 },
    data: { label: "Node 2" },
  },
];

// Pass to ReactFlow:
<ReactFlow nodes={initialNodes}>
```

### 3. Add edges

Each edge needs `id`, `source`, and `target`. Optional: `type` and `label`.

```jsx
const initialEdges = [
  {
    id: "n1-n2",
    source: "n1",
    target: "n2",
    type: "step",
    label: "connects with",
  },
];

<ReactFlow nodes={initialNodes} edges={initialEdges}>
```

## Adding Interactivity

React Flow doesn't manage internal state by default. You need event handlers to apply changes.

### Controlled flow pattern

```jsx
import { useState, useCallback } from "react";
import {
  ReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Background,
  Controls,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const initialNodes = [
  { id: "n1", position: { x: 0, y: 0 }, data: { label: "Node 1" }, type: "input" },
  { id: "n2", position: { x: 100, y: 100 }, data: { label: "Node 2" } },
];
const initialEdges = [{ id: "n1-n2", source: "n1", target: "n2" }];

export default function App() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [],
  );

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
```

### What this enables

- Selectable nodes and edges
- Draggable nodes
- Connectable nodes (drag from handle to handle)
- Multi-selection area (`Shift+drag`)
- Multi-selection (`Cmd/Ctrl+click`)
- Remove selected elements (`Backspace`)

### How changes work

When you drag or select a node, `onNodesChange` fires with change events. `applyNodeChanges` applies those changes to produce an updated nodes array. Same pattern for edges.

`onConnect` fires when the user draws an edge between two handles. `addEdge` creates the new edge object and appends it.
