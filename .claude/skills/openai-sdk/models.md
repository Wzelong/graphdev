# GPT-5.4 Models Reference

## Model Variants

| Variant | Best for |
|---------|----------|
| `gpt-5.4` | General-purpose, complex reasoning, code, multi-step agents |
| `gpt-5.4-pro` | Tough problems needing deeper reasoning, more latency tolerance |
| `gpt-5.4-mini` | High-volume coding, agents needing strong reasoning at lower cost |
| `gpt-5.4-nano` | Simple high-throughput tasks, speed and cost priority |

## Key Parameters

### Reasoning Effort

```python
response = client.responses.create(
    model="gpt-5.4",
    input="...",
    reasoning={"effort": "medium"},  # none|low|medium|high|xhigh
)
```

GPT-5.4 defaults to `none`. Supported values:
- GPT-5: minimal, low, medium (default), high
- GPT-5.2: none (default), low, medium, high
- GPT-5.4: none (default), low, medium, high, xhigh

| Effort | When to use |
|--------|-------------|
| `none` | Fast execution, extraction, routing, simple transforms |
| `low` | Small accuracy gain worth slight latency increase |
| `medium`/`high` | Planning, coding, synthesis, multi-document review |
| `xhigh` | Maximum intelligence, long agentic tasks (only if evals justify it) |

### Verbosity

```python
response = client.responses.create(
    model="gpt-5.4",
    input="...",
    text={"verbosity": "low"},  # low|medium|high
)
```

Default: `medium`. Low for concise/SQL. High for thorough explanations/refactoring.

### Parameter Compatibility

`temperature`, `top_p`, `logprobs` only work with `reasoning.effort="none"`. For other efforts, use `reasoning.effort`, `text.verbosity`, and `max_output_tokens` instead.

## 1M Context Window

GPT-5.4 supports up to 1M tokens. Separate pricing tiers for requests under/over 272K tokens.

## Phase Parameter

For long-running or tool-heavy flows, use `phase` on assistant messages:

```python
response = client.responses.create(
    model="gpt-5.4",
    input=[
        {"role": "assistant", "phase": "commentary", "content": "Analyzing..."},
        {"role": "assistant", "phase": "final_answer", "content": "Result here."},
        {"role": "user", "content": "Next question"},
    ],
)
```

- `commentary`: intermediate updates, preambles before tool calls
- `final_answer`: completed answer
- Do not add `phase` to user messages
- Use `previous_response_id` to avoid manual phase management

## Preambles

GPT-5.4 can explain intent before tool calls. Enable with developer instruction:

```python
response = client.responses.create(
    model="gpt-5.4",
    instructions="Before you call a tool, explain why you are calling it.",
    tools=tools,
    input="...",
)
```

## Migration Guide

| From | GPT-5.4 Start |
|------|--------------|
| `gpt-5.2` | Match current reasoning effort |
| `gpt-5.3-codex` | Match current reasoning effort |
| `gpt-4.1` / `gpt-4o` | `reasoning.effort="none"` |
| `o3` | `reasoning.effort="medium"` or `"high"` |
| `o4-mini` / `gpt-4.1-mini` | Use `gpt-5.4-mini` |
| `gpt-4.1-nano` | Use `gpt-5.4-nano` |

## GPT-5.4 Strengths

- Strong personality and tone adherence
- Agentic workflow robustness, end-to-end completion
- Evidence-rich synthesis in long-context workflows
- Instruction adherence in modular, block-structured prompts
- Batched/parallel tool calling accuracy
- Spreadsheet, finance, and Excel workflows

## Prompting GPT-5.4

GPT-5.4 is a reasoning model. Key differences from GPT models:
- Give clear goals, constraints, and output contracts without prescribing every step
- Keep prompts simple and direct
- Avoid chain-of-thought prompts (reasoning is internal)
- Use delimiters (markdown, XML) for clarity
- Try zero-shot first, then few-shot if needed
- Use `developer` role for system rules, `user` for inputs

### Prompt Patterns

Output contract:
```xml
<output_contract>
- Return exactly the sections requested, in order.
- If a format is required (JSON, Markdown, SQL, XML), output only that format.
</output_contract>
```

Completeness:
```xml
<completeness_contract>
- Treat task as incomplete until all items covered or marked [blocked].
- Track processed items. Confirm coverage before finalizing.
</completeness_contract>
```

Verification:
```xml
<verification_loop>
Before finalizing:
- Check correctness against requirements
- Check grounding against provided context
- Check formatting matches requested schema
</verification_loop>
```

Tool persistence:
```xml
<tool_persistence_rules>
- Use tools whenever they improve correctness or completeness.
- Keep calling tools until task is complete and verification passes.
- If tool returns empty/partial, retry with different strategy.
</tool_persistence_rules>
```

## Mini and Nano Guidance

**gpt-5.4-mini**: More literal, less assumption-making. Put critical rules first. Specify full execution order. Use numbered steps and decision rules.

**gpt-5.4-nano**: Only for narrow, well-bounded tasks. Prefer closed outputs (labels, enums, short JSON). Route complex tasks to a stronger model.
