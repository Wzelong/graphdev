---
name: openai-sdk
description: OpenAI Python SDK reference. Use when writing code that imports openai, creates an OpenAI client, calls the Responses API, Chat Completions API, generates embeddings, uses function calling, structured outputs, streaming, reasoning models, or works with GPT-5.4/GPT-5/GPT-4.1 models.
---

# OpenAI Python SDK Quick Reference

## Client Setup

```python
from openai import OpenAI
client = OpenAI()  # reads OPENAI_API_KEY from env
```

## Responses API (Recommended)

Primary API for all new projects. Supports reasoning, tools, structured outputs, and conversation state.

```python
response = client.responses.create(
    model="gpt-5.4",
    input="Your prompt here",
    instructions="System-level instructions",
    reasoning={"effort": "low"},       # none|low|medium|high|xhigh
    text={"verbosity": "medium"},      # low|medium|high
)
print(response.output_text)
```

Multi-turn with message roles:

```python
response = client.responses.create(
    model="gpt-5.4",
    input=[
        {"role": "developer", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Hello"},
    ],
)
```

Conversation state via `previous_response_id`:

```python
response2 = client.responses.create(
    model="gpt-5.4",
    previous_response_id=response.id,
    input=[{"role": "user", "content": "Follow-up question"}],
)
```

For detailed patterns, see [responses-api.md](responses-api.md).

## Chat Completions API (Legacy)

```python
completion = client.chat.completions.create(
    model="gpt-5.4",
    messages=[
        {"role": "system", "content": "You are helpful."},
        {"role": "user", "content": "Hello"},
    ],
)
print(completion.choices[0].message.content)
```

## Embeddings

```python
response = client.embeddings.create(
    input="Your text here",
    model="text-embedding-3-small",  # or text-embedding-3-large
    dimensions=256,                   # optional, reduce dimensions
)
vector = response.data[0].embedding
```

Models: `text-embedding-3-small` (1536d, cheaper), `text-embedding-3-large` (3072d, better). Max input: 8192 tokens. Use `cl100k_base` encoding with tiktoken.

For detailed patterns, see [embeddings.md](embeddings.md).

## Function Calling

```python
tools = [{
    "type": "function",
    "name": "get_weather",
    "description": "Get weather for a location",
    "parameters": {
        "type": "object",
        "properties": {
            "location": {"type": "string"},
        },
        "required": ["location"],
        "additionalProperties": False,
    },
    "strict": True,
}]

response = client.responses.create(
    model="gpt-5.4",
    tools=tools,
    input=[{"role": "user", "content": "Weather in Paris?"}],
)

for item in response.output:
    if item.type == "function_call":
        result = call_function(item.name, json.loads(item.arguments))
        # Return result to model
```

For tool_choice, parallel calls, custom tools, namespaces, and CFGs, see [function-calling.md](function-calling.md).

## Structured Outputs

With Pydantic (Responses API):

```python
from pydantic import BaseModel

class CalendarEvent(BaseModel):
    name: str
    date: str
    participants: list[str]

response = client.responses.parse(
    model="gpt-5.4",
    input=[{"role": "user", "content": "Extract: Alice and Bob meet Tuesday"}],
    text_format=CalendarEvent,
)
```

For Chat Completions, refusals, and JSON mode, see [structured-outputs.md](structured-outputs.md).

## Streaming

```python
stream = client.responses.create(
    model="gpt-5.4",
    input="Tell me a story",
    stream=True,
)

for event in stream:
    if event.type == "response.output_text.delta":
        print(event.delta, end="")
```

Key events: `response.created`, `response.output_text.delta`, `response.completed`, `error`.

## Reasoning Models

GPT-5.4 is a reasoning model. Control reasoning with `reasoning.effort`:

| Effort | Use case |
|--------|----------|
| `none` | Fast execution, extraction, routing |
| `low` | Small accuracy gain, latency-sensitive |
| `medium`/`high` | Planning, coding, synthesis |
| `xhigh` | Maximum intelligence, long agentic tasks |

```python
response = client.responses.create(
    model="gpt-5.4",
    input="Complex problem here",
    reasoning={"effort": "medium", "summary": "auto"},
)
```

Pass reasoning items back between turns for better performance and lower token usage.

## Built-in Tools

```python
# Web search
response = client.responses.create(
    model="gpt-5.4",
    tools=[{"type": "web_search_preview"}],
    input="Latest news about...",
)

# File search
response = client.responses.create(
    model="gpt-5.4",
    tools=[{"type": "file_search", "vector_store_ids": ["vs_abc"]}],
    input="Find in documents...",
)

# Remote MCP
response = client.responses.create(
    model="gpt-5.4",
    tools=[{
        "type": "mcp",
        "server_label": "my_server",
        "server_url": "https://example.com/sse",
        "require_approval": "never",
    }],
    input="Use the MCP tool",
)
```

## GPT-5.4 Specifics

- Default reasoning: `none` (fast by default, increase as needed)
- Verbosity: `text={"verbosity": "low"|"medium"|"high"}`
- 1M token context window
- `temperature`/`top_p`/`logprobs` only with `reasoning.effort="none"`
- Phase parameter for long-running agents: `"commentary"` vs `"final_answer"`
- Supports tool search (`tool_search`) for large tool ecosystems
- Native compaction support for long trajectories

For model variants, migration guidance, and prompting patterns, see [models.md](models.md).

## Additional Resources

- [responses-api.md](responses-api.md) — Responses API detailed patterns
- [embeddings.md](embeddings.md) — Embedding models and use cases
- [function-calling.md](function-calling.md) — Function calling, custom tools, tool search
- [structured-outputs.md](structured-outputs.md) — Structured outputs and JSON mode
- [models.md](models.md) — GPT-5.4 family, reasoning, migration, prompting guidance
