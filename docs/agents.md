# Agents

The Agents page (`/agents`, also under *More* on the phone) shows the team, lets anyone hand them work in plain words, and lists what they are doing.

## The team

| Agent | Does | Skill the worker runs |
|---|---|---|
| Scout | Finds new businesses near you and adds them to Prospects, marked by website and number | `killer-prospector` |
| Builder | Builds a sample website for a business and saves it under Websites with a short link | `killer-demo-builder` |
| Closer | Writes the pitch for one business: door script, follow-up texts, objections, which plan to offer | `killer-pitch-kit` |
| Polish | Reviews a screen or a sample site so it looks designed, not generated, and fixes what it finds | `unslop` |

The roster lives in `src/components/atomic-crm/agents/agentRoster.ts`. Add a row there to add an agent.

## The queue

Every *Ask* writes a row in `agent_requests`:

| Column | Meaning |
|---|---|
| `agent` | the roster id (`scout`, `builder`, `closer`, `polish`) |
| `request` | what was asked, as typed |
| `status` | `queued` → `running` → `done` or `failed` |
| `result` | what the agent reports back, shown on the page |
| `sales_id`, `company_id` | who asked, and the business it is about when there is one |
| `started_at`, `finished_at` | when the worker picked it up and when it finished |

The page reads the newest 50 rows. The *Worker last finished …* line is the latest `finished_at`; with nothing finished in 25 hours the page says the worker is not running, and Settings → Integrations says the same.

## The worker

The worker is a scheduled Claude task that runs every hour in a fresh session with the CRM's Supabase connector. It is not turned on by default, because it costs usage each hour it runs. Its prompt:

> Check the CRM's `agent_requests` table for rows with status `queued`, oldest first, at most 3 per run. For each one: set `status = 'running'` and `started_at = now()`; run the skill that matches `agent` (scout → killer-prospector, builder → killer-demo-builder, closer → killer-pitch-kit, polish → unslop) with `request` as the ask, and `company_id` as the business when set; then write a plain-words summary of what was done, with links where there are any, into `result`, set `status = 'done'` and `finished_at = now()`. If it cannot be done, set `status = 'failed'` and say why in `result`. Never change other rows. Keep every result under 600 characters, in the language the request was written in.

Turning it on: say so in a Claude session that has the Supabase connector for this project; it creates the scheduled task. Turning it off: pause or delete that scheduled task.

## Demo data

The demo (`vite.demo.config.ts`) seeds four requests in `providers/fakerest/dataGenerator/agentRequests.ts` so the page shows every status.
