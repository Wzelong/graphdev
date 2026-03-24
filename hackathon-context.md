# GitLab AI Hackathon Context

## Overview
- **Event**: GitLab AI Hackathon -- "You Orchestrate. AI Accelerates."
- **Deadline**: March 25, 2026, 2:00pm EDT (1 day remaining)
- **Prizes**: $65,000 total
- **Participants**: 6,741
- **Participant**: @zelong1222 (solo)

## Challenge
Build AI agents that remove friction from the SDLC. Not chatbots -- agents that react to triggers and take action.

**Requirements**:
- At least one custom **public** agent or **public** flow
- Must tell a story: pain point, how the agent solves it, what changes for developers
- Chat-only solutions do not qualify

## Submission Requirements
1. Public project URL in the GitLab AI Hackathon group (open source, detectable license)
2. Text description of features and functionality
3. Demo video (max 3 minutes, YouTube or Vimeo, public)

## Prize Categories

| Prize | Amount |
|-------|--------|
| Grand Prize | $15,000 |
| Most Technically Impressive | $5,000 |
| Most Impactful | $5,000 |
| Easiest to Use | $5,000 |
| Honorable Mention (x6) | $500 each |
| Sustainable Design Bonus (x4) | $500 each |
| GitLab + Google Grand Prize | $10,000 |
| GitLab + Google Runner Up | $3,500 |
| GitLab + Anthropic Grand Prize | $10,000 |
| GitLab + Anthropic Runner Up | $3,500 |
| Green Agent Prize | $3,000 |

## Bonus Prize Tracks
- **$13,500** for use of Google Cloud with GitLab
- **$13,500** for running Anthropic through GitLab
- **$3,000** for Green Agents

## Technical Setup
- Default GitLab Duo namespace must be set to "GitLab AI Hackathon"
- Agent/flow templates provided in project (`agents/agent.yml.template`, `flows/flow.yml.template`)
- CI pipeline validates agent/flow configs on commit
- Create a git tag to publish agent/flow to public AI Catalog, then enable in project

## Testing
- **Agents**: Chat via GitLab Duo sidebar > New Chat > select agent, or via IDE extensions
- **Flows**: Trigger in issues/MRs by assigning `@ai-flow-name-gitlab-ai-hackathon` or mentioning the handle in a comment

## Iteration Loop
1. Edit agent/flow YAML
2. Commit changes
3. Create new tag
4. Test agent/flow
5. Repeat

## Key Resources
- Discord: #ai-hackathon channel
- [Getting Started Guide](https://about.gitlab.com/blog/2026/01/14/get-started-with-gitlab-duo-agent-platform/)
- [Agent Documentation](https://docs.gitlab.com/ee/user/gitlab_duo_agent_platform/agents/)
- [Flow Documentation](https://docs.gitlab.com/ee/user/gitlab_duo_agent_platform/flows/)
- [Flow Schema](https://docs.gitlab.com/ee/user/gitlab_duo_agent_platform/flows/flow_registry_framework/)
- [Tool Reference](https://docs.gitlab.com/ee/user/gitlab_duo_agent_platform/agents/custom_agents.html#agent-tools)
- [Prompt Library](https://docs.gitlab.com/ee/user/gitlab_duo_agent_platform/prompt_library.html)

## Idea Inspirations
- VueJS Unit Test Writer
- Issue Triage
- Documentation Writer (Knowledge Graph)
- Security Sentinel (CLI monitoring)
- OpenTofu Expert (IaC)
- Jenkins Migration
