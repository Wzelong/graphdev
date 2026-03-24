# Troubleshooting

## "Seems like you have not used zustand provider as an ancestor"

**Cause A:** Two different versions of `@reactflow/core` installed.
**Fix:** Update reactflow packages, delete `node_modules` and lockfile, reinstall.

**Cause B:** Accessing React Flow state outside the context.
**Fix:** Wrap with `<ReactFlowProvider />` **outside** the component that uses hooks:

```jsx
// Wrong: useReactFlow in same component as ReactFlowProvider
function Flow() {
  const instance = useReactFlow(); // Error!
  return <ReactFlowProvider><ReactFlow /></ReactFlowProvider>;
}

// Correct: separate components
function Flow() {
  const instance = useReactFlow(); // Works
  return <ReactFlow />;
}
function App() {
  return <ReactFlowProvider><Flow /></ReactFlowProvider>;
}
```

## "It looks like you have created a new nodeTypes or edgeTypes object"

`nodeTypes`/`edgeTypes` are being recreated on every render.

```jsx
// Wrong: inside component
function Flow() {
  const nodeTypes = { custom: CustomNode }; // New object each render
  return <ReactFlow nodeTypes={nodeTypes} />;
}

// Correct: outside component
const nodeTypes = { custom: CustomNode };
function Flow() {
  return <ReactFlow nodeTypes={nodeTypes} />;
}

// Alternative: memoize
const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);
```

## "Node type not found. Using fallback type 'default'"

Node `type` string doesn't match `nodeTypes` key exactly (case-sensitive).

```jsx
// Wrong: type="custom" but key is "Custom"
const nodeTypes = { Custom: MyNode };
const nodes = [{ id: "1", type: "custom" }];

// Correct: exact match
const nodeTypes = { custom: MyNode };
const nodes = [{ id: "1", type: "custom" }];
```

## "The React Flow parent container needs a width and a height"

The parent `<div>` has no dimensions.

```jsx
// Wrong
<div><ReactFlow /></div>

// Correct
<div style={{ height: 800 }}><ReactFlow /></div>
// or
<div style={{ width: "100vw", height: "100vh" }}><ReactFlow /></div>
```

## "Only child nodes can use a parent extent"

You set `extent: 'parent'` on a node without `parentId`. Either remove `extent` or add `parentId`.

## "Can't create edge. An edge needs a source and a target"

Edge object is missing `source` or `target` properties.

## "The old edge with id does not exist"

Happens when reconnecting an edge that was already removed from state. Ensure the edge exists before updating.

## "Couldn't create edge for source/target handle id"

Handle `id` not found. Check that:
- Handle has the correct `id` prop
- If handles are added dynamically, call `useUpdateNodeInternals()` after

## Edges not displaying

- Missing CSS import: `import '@xyflow/react/dist/style.css'`
- Custom nodes missing `<Handle />` components
- External CSS library (Tailwind, Bulma) overriding `.react-flow__edges` with `overflow: hidden`
- After async operations, call `updateNodeInternals` to update handle positions

## Edges not displaying correctly

- Don't hide handles with `display: none` — use `visibility: hidden` or `opacity: 0`
- Multiple handles of same type need unique `id` props
- After moving handles, call `updateNodeInternals()`
- Pass `sourcePosition` and `targetPosition` to path functions for correct edge angles

## Canvas mouse events with `<canvas />` elements

CSS transforms from zooming affect mouse coordinates. Scale relative positions by `1 / zoom`:

```jsx
const { getZoom } = useReactFlow();
// In event handler: adjustedX = relativeX / getZoom();
```

## Webpack 4 build errors

Webpack 4 doesn't transpile modern JS by default. Add babel-loader config:

```bash
npm i -D babel-loader@8.2.5 @babel/preset-env @babel/preset-react @babel/plugin-proposal-optional-chaining @babel/plugin-proposal-nullish-coalescing-operator
```

```js
{
  test: /node_modules[\/\\]@?reactflow[\/\\].*.js$/,
  use: {
    loader: "babel-loader",
    options: {
      presets: ["@babel/preset-env", "@babel/preset-react"],
      plugins: [
        "@babel/plugin-proposal-optional-chaining",
        "@babel/plugin-proposal-nullish-coalescing-operator",
      ],
    },
  },
}
```

Webpack 5 works out of the box.
