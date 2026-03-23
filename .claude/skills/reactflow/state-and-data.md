# State Management and Data Flow

## Zustand Integration

For complex apps, use a state management library instead of local component state. React Flow uses Zustand internally.

```bash
npm install zustand
```

### Store setup

```ts
import { create } from "zustand";
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from "@xyflow/react";

type AppState = {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
};

const useStore = create<AppState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) }),
  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) }),
  onConnect: (connection) =>
    set({ edges: addEdge(connection, get().edges) }),
}));
```

### Custom store actions

```ts
// Add to store
updateNodeColor: (nodeId: string, color: string) => {
  set({
    nodes: get().nodes.map((node) => {
      if (node.id === nodeId) {
        return { ...node, data: { ...node.data, color } };
      }
      return node;
    }),
  });
};

// Use in component
const updateNodeColor = useStore((s) => s.updateNodeColor);
```

**Important:** Always create new node objects when updating — React Flow uses reference equality to detect changes.

## Computing Data Through Flows

Use `updateNodeData` to store values and `useNodeConnections`/`useNodesData` to read connected node data.

### Step 1: Write values to node data

```jsx
import { useReactFlow } from "@xyflow/react";

function NumberInput({ id, data }) {
  const { updateNodeData } = useReactFlow();
  const [number, setNumber] = useState(data.value ?? 0);

  const onChange = useCallback((evt) => {
    const val = Math.round(Math.min(255, Math.max(0, evt.target.value)));
    setNumber(val);
    updateNodeData(id, { value: val });
  }, [id, updateNodeData]);

  return (
    <div>
      <input type="number" value={number} onChange={onChange} className="nodrag" />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}
```

**Note:** `updateNodeData` merges with existing data by default. Pass `{ replace: true }` to replace entirely.

**Warning:** Don't use node `data` as direct UI state for input fields — there's a delay that causes cursor jumping.

### Step 2: Read data from connected nodes

```jsx
import { useNodeConnections, useNodesData, Handle, Position } from "@xyflow/react";

function ColorPreview() {
  const connections = useNodeConnections({ handleType: "target" });
  const nodesData = useNodesData(connections.map((c) => c.source));
  // Process nodesData...
}
```

### Custom handle component pattern

For nodes with multiple target handles, create a custom handle that isolates connection state:

```jsx
function CustomHandle({ id, label, onChange }) {
  const connections = useNodeConnections({ handleType: "target", handleId: id });
  const nodeData = useNodesData(connections?.[0]?.source);

  useEffect(() => {
    onChange(nodeData?.data ? nodeData.data.value : 0);
  }, [nodeData]);

  return (
    <div>
      <Handle type="target" position={Position.Left} id={id} />
      <label>{label}</label>
    </div>
  );
}
```

### Conditional branching

Use multiple source handles with different IDs. Write data to `data.values[handleId]` and set inactive handles to `null`. Downstream nodes treat `null`/`undefined` as "no data".

## Uncontrolled Flow

Simpler approach where React Flow manages state internally.

```jsx
<ReactFlow
  defaultNodes={initialNodes}
  defaultEdges={initialEdges}
  defaultEdgeOptions={{ animated: true }}
/>
```

To modify nodes/edges in an uncontrolled flow, use `useReactFlow()`:

```jsx
const { addNodes } = useReactFlow();
addNodes({ id: "new", position: { x: Math.random() * 300, y: Math.random() * 300 }, data: { label: "New" } });
```

**Note:** Requires wrapping with `<ReactFlowProvider>` to use `useReactFlow`.

## Hooks and Providers

### ReactFlowProvider

Required when:
- Using hooks like `useReactFlow` outside `<ReactFlow />`
- Working with multiple flows on a page
- Using a client-side router

```jsx
function FlowWithProvider() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
```

### useReactFlow

Access the ReactFlow instance to manipulate nodes, edges, and viewport programmatically.

```jsx
const { getNodes, getEdges, setNodes, addNodes, deleteElements, fitView, updateNodeData, getZoom } = useReactFlow();
```
