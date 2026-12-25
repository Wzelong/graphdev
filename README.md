# GraphDev

A 3D map of a codebase that shows what a pull request touches before it is merged.

[![A pull request lighting up the map of a codebase](docs/pull-request.png)](https://www.youtube.com/watch?v=s3d6DrzzuA4)

A small change in one file can break something far away, and a normal diff doesn't show that. So I drew the whole codebase as a map and let the pull request light it up.

Red is what the pull request changes. Orange is what those changes can reach. The one in the picture changes 19 pieces of code and reaches 78 more.

[Watch the demo, 3 min](https://www.youtube.com/watch?v=s3d6DrzzuA4)

I built it alone in February and March 2026. It won the Anthropic Grand Prize at the [GitLab AI Hackathon](https://devpost.com/software/graphdev).

## How it works

1. It reads the TypeScript and pulls out the components, hooks, functions and API handlers.
2. It links them by who calls, renders or fetches what.
3. A model describes each one in a sentence. Code that does similar things sits close together on the map.
4. For a pull request, it compares the two branches and follows the links two steps out.

At the hackathon it ran on GitLab, where an agent posted the result as a comment on the merge request.

## Run it

You need Python 3.12, Node 22 and an OpenAI API key. It reads TypeScript projects only.

Start the backend. Put your key in `.env` before the last line.

```bash
cd graphdev/backend
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app
```

Start the frontend in a second terminal.

```bash
cd graphdev/frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). It asks for an API key first. That is `GRAPHDEV_API_SECRET` from `.env`, and if you left it empty, anything works.

Then draw the sample app in this repository and light up its pull request:

```bash
curl -X POST http://localhost:8000/api/repos/analyze-by-url \
  -H "Content-Type: application/json" \
  -d '{
    "repo_url": "https://github.com/Wzelong/graphdev.git",
    "repo_name": "pulse",
    "source_root": "pulse",
    "source_branch": "feature/task-due-reminders",
    "target_branch": "main"
  }'
```

Open the `url` from the answer. The first run takes a few minutes and costs about $0.25 in tokens.

## What is where

| Folder | |
| --- | --- |
| `graphdev/backend` | FastAPI, tree-sitter, SQLite |
| `graphdev/frontend` | Next.js, Three.js |
| `pulse` | The sample app on the map |
| `agents`, `flows`, `.gitlab` | The GitLab agent |

## License

MIT
