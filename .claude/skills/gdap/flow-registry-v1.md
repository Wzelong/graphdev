# Flow Registry Framework v1 Specification

## Top-Level Schema

```yaml
version: "v1"
environment: <type>          # chat | chat-partial | ambient
components: [...]            # List of components
routers: [...]               # Flow between components
flow:
  entry_point: "component"   # First component to execute
prompts: [...]               # Optional local prompt definitions
name: "flow_name"            # Optional
description: "..."           # Optional
product_group: "team"        # Optional
```

**Note**: Custom flows only support `ambient` environment and cannot use `name`, `description`, `product_group`.

## Environment Types

| Type | Description |
|------|-------------|
| `chat` | Collaborative human-agent conversation interface |
| `chat-partial` | Simplified chat for single-agent flows |
| `ambient` | Background execution, minimal human participation |

## Component Types

### AgentComponent (Multi-turn LLM)

```yaml
- name: "agent_name"
  type: AgentComponent
  prompt_id: "prompt_id"
  prompt_version: "^1.0.0"              # Optional, null = local prompt
  response_schema_id: "schema/category"  # Optional (not in custom flows)
  response_schema_version: "^1.0.0"      # Optional (not in custom flows)
  inputs:
    - from: "context:goal"
      as: "user_goal"
    - from: "context:project_id"
      as: "project_id"
    - from: "literal_value"
      literal: true
  toolset:
    - "simple_tool"
    - "tool_with_options":
        "parameter": value               # Override LLM values
        "internal": true
  ui_log_events:
    - "on_agent_final_answer"
    - "on_tool_execution_success"
    - "on_tool_execution_failed"
  ui_role_as: "display_name"
```

**Outputs**:
- `context:{name}.final_answer` -- Agent's final response
- `context:{name}.final_answer.{field}` -- Structured output field (with response schema)
- `conversation_history:{name}` -- Full conversation history
- `status` -- Execution status

### DeterministicStepComponent (Single Tool, No AI)

```yaml
- name: "step_name"
  type: DeterministicStepComponent
  tool_name: "tool_to_execute"
  toolset:
    - "tool_to_execute":
        "param": "value"
  inputs:
    - from: "context:source.field"
      as: "tool_param"
  ui_log_events:
    - "on_tool_execution_success"
  ui_role_as: "display_name"
```

**Outputs**:
- `context:{name}.tool_responses`
- `context:{name}.error`
- `context:{name}.execution_result`

### OneOffComponent (Single-Round with Retry)

```yaml
- name: "oneoff_name"
  type: OneOffComponent
  prompt_id: "prompt_id"
  prompt_version: "^1.0.0"
  toolset:
    - "tool_a"
    - "tool_b"
  inputs:
    - from: "context:source.output"
      as: "input_var"
  max_correction_attempts: 3    # Default retry count
  ui_log_events:
    - "on_tool_execution_success"
    - "on_tool_execution_failed"
```

**Outputs**:
- `context:{name}.tool_calls`
- `context:{name}.tool_responses`
- `context:{name}.execution_result`

## Prompt Configuration

### Local Prompts (defined in flow YAML)

```yaml
prompts:
  - prompt_id: "my_prompt"
    name: "Prompt Display Name"
    unit_primitives: []
    prompt_template:
      system: |
        System instructions with {{variable}} placeholders.
        Variables come from component inputs mapped with `as`.
      user: |
        User message: {{user_goal}}
        Project: {{project_id}}
      placeholder: history    # Optional, enables multi-turn
    params:
      timeout: 180            # Seconds
      stop: ["..."]           # Stop sequences (not in custom flows)
      vertex_location: "..."  # For Vertex AI
```

### File-Based Prompts
- Located in `ai_gateway/prompts/definitions/{prompt_id}/base/{version}.yml`
- Referenced with `prompt_version: "^1.0.0"` (semver)
- `prompt_version: null` or omitted = use local prompt

### Variable Resolution
- `{{variable}}` in prompts maps to component `inputs[].as` field
- Input sources: `context:{component}.field`, `conversation_history:{component}`, or literal values

## Router Configuration

### Sequential
```yaml
routers:
  - from: "component_a"
    to: "component_b"
  - from: "component_b"
    to: "end"              # Special destination: flow complete
```

### Conditional
```yaml
routers:
  - from: "component_name"
    condition:
      input: "context:component_name.field"
      routes:
        "value1": "component_a"
        "value2": "component_b"
```

Routes based on component output state values. Input must reference a context field.

## Input/Output References

### Input Format
```yaml
inputs:
  - from: "context:source_component.field"    # Component output
    as: "variable_name"                        # Maps to {{variable_name}}
  - from: "context:goal"                       # Flow-level context
    as: "user_goal"
  - from: "context:project_id"                 # Flow-level context
    as: "project_id"
  - from: "literal_value"                      # Static value
    literal: true
```

### Available Context Sources
| Source | Description |
|--------|-------------|
| `context:{name}.final_answer` | Agent's final response |
| `context:{name}.final_answer.{field}` | Structured field (response schema) |
| `context:{name}.tool_responses` | Tool execution results |
| `context:{name}.error` | Error from deterministic step |
| `context:{name}.execution_result` | Execution result |
| `conversation_history:{name}` | Full conversation history |
| `context:goal` | Flow trigger goal |
| `context:project_id` | Project ID |

## Tool Options

```yaml
toolset:
  - "tool_name":
      "parameter": value     # Overrides LLM-provided values
      "internal": true       # Hidden from LLM tool descriptions
```

- Keys validated against tool's Pydantic input schema
- Values must be flat primitives, flat lists, or flat dicts
- Nested structures rejected

## Response Schemas

JSON Schema format from Response Schema Registry.

```yaml
response_schema_id: "schema_id/category"
response_schema_version: "^1.0.0"
```

Path: `ai_gateway/response_schemas/definitions/{id}/{category}/base/{version}.json`

Supported constraints: `minimum`, `maximum`, `minLength`, `maxLength`, `pattern`, `minItems`, `maxItems`, `enum`, `const`, `default`, `examples`

## UI Log Events

Available events for `ui_log_events`:
- `on_agent_final_answer`
- `on_tool_execution_success`
- `on_tool_execution_failed`

Controls what appears in session activity logs.
