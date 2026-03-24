---
name: reactflow
description: React Flow (@xyflow/react) reference. Use when writing code that imports @xyflow/react, creates flow diagrams with nodes and edges, implements custom nodes or edges, uses ReactFlow hooks (useReactFlow, useNodesData, useNodeConnections), handles node/edge state management, configures viewport controls, or works with React Flow's built-in components (MiniMap, Controls, Background, Panel).
---

# React Flow Quick Reference

## Installation & Setup

```bash
npm install @xyflow/react
```

```jsx
import "@xyflow/react/dist/style.css"; // Required!
```

**The `<ReactFlow />` parent element must have a width and height.**

## Basic Controlled Flow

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
  { id: "n1", position: { x: 0, y: 0 }, data: { label: "Node 1" } },
  { id: "n2", position: { x: 0, y: 100 }, data: { label: "Node 2" } },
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

## Custom Nodes

```jsx
import { Handle, Position } from "@xyflow/react";

function CustomNode({ data }) {
  return (
    <div className="custom-node">
      <Handle type="target" position={Position.Top} />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

// Define outside component to avoid re-renders
const nodeTypes = { "custom-node": CustomNode };

// Use: <ReactFlow nodeTypes={nodeTypes} ... />
// Set node type: { id: "1", type: "custom-node", ... }
```

## Custom Edges

```jsx
import { BaseEdge, getStraightPath } from "@xyflow/react";

function CustomEdge({ id, sourceX, sourceY, targetX, targetY }) {
  const [edgePath] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  return <BaseEdge id={id} path={edgePath} />;
}

const edgeTypes = { "custom-edge": CustomEdge };
// Path utils: getBezierPath, getSmoothStepPath, getStraightPath, getSimpleBezierPath
```

## Handles

```jsx
// Multiple handles need unique ids
<Handle type="target" position={Position.Top} />
<Handle type="source" position={Position.Right} id="a" />
<Handle type="source" position={Position.Bottom} id="b" />

// Connect to specific handle via edge:
// { id: "e1", source: "n1", sourceHandle: "a", target: "n2" }
```

## Built-in Components

```jsx
import { MiniMap, Controls, Background, Panel } from "@xyflow/react";

<ReactFlow nodes={nodes} edges={edges}>
  <MiniMap />          {/* Bird's-eye overview */}
  <Controls />         {/* Zoom in/out, fit view */}
  <Background />       {/* Grid pattern (dots/lines/cross) */}
  <Panel position="top-left">Custom UI</Panel>
</ReactFlow>
```

## Key Hooks

- `useReactFlow()` — access instance: `getNodes()`, `getEdges()`, `setNodes()`, `addNodes()`, `deleteElements()`, `fitView()`, `updateNodeData()`
- `useNodesData(nodeIds)` — get data from specific nodes
- `useNodeConnections({ handleType, handleId })` — get connections for a handle
- `useUpdateNodeInternals()` — call after dynamically adding/removing handles
- `useStore(selector)` — access internal Zustand store (use selectors for performance)

## Viewport

```jsx
// Default: pan=drag, zoom=scroll, select=shift+drag
// Design-tool mode (figma-like):
<ReactFlow
  panOnScroll
  selectionOnDrag
  panOnDrag={false}
  selectionMode="partial"
  fitView
/>
```

## Theming

```jsx
// Built-in dark/light mode
<ReactFlow colorMode="dark" />

// Use base.css instead of style.css for custom styling
import "@xyflow/react/dist/base.css";

// Override CSS variables:
// .react-flow { --xy-node-background-color-default: #ff5050; }
```

## Utility Classes

- `nodrag` — prevent drag on interactive elements (inputs, buttons)
- `nopan` — prevent panning when interacting with element
- `nowheel` — prevent zoom when scrolling inside element (for scrollable content)

## Common Pitfalls

1. **Missing CSS import** — `import '@xyflow/react/dist/style.css'` is required
2. **No parent dimensions** — `<ReactFlow />` parent needs explicit width/height
3. **nodeTypes inside component** — define `nodeTypes`/`edgeTypes` outside component or memoize
4. **ReactFlowProvider** — wrap parent component with `<ReactFlowProvider>` to use hooks like `useReactFlow` outside `<ReactFlow />`
5. **Hidden handles** — use `visibility: hidden` or `opacity: 0`, never `display: none`

## Additional Resources

- [getting-started.md](getting-started.md) — Terms, installation, building flows, interactivity
- [nodes-and-edges.md](nodes-and-edges.md) — Custom edges, handles, edge labels, built-in components
- [state-and-data.md](state-and-data.md) — Zustand state management, computing flows, hooks
- [styling-and-layout.md](styling-and-layout.md) — Theming, CSS variables, utility classes, performance
- [advanced-features.md](advanced-features.md) — Sub-flows, viewport, SSR, TypeScript
- [troubleshooting.md](troubleshooting.md) — Common errors and solutions
