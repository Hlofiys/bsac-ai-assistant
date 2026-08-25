# BSAC AI Assistant

A branded, production-quality **internal web application** for BSAC — the Belarusian State Academy of Communications (Белорусская государственная академия связи) — that combines an **AI chat assistant** (powered by DeepSeek) with an **AI PowerPoint generator**.

All AI requests are handled **server-side only** — the DeepSeek API key never reaches the browser. The app is designed to run locally with **Docker Compose**, secured behind a **Caddy reverse proxy with Basic Auth**, and reachable from any device on the local network.

---

## 1. Features

- **Branded home page** — a landing page with quick links to the AI chat, the prompt library, and AI services.
- **Prompt library** — ready-made prompts organized by category with search; a click opens the chat with the prompt inserted into the input. Prompts are managed by administrators.
- **AI services page** — short descriptions and links to useful external AI services.
- **Branded AI chat** with streaming responses, stop/retry controls, keyboard support (Enter to send, Shift+Enter for a new line), response copying, and local chat search/rename/export.
- **Preset prompt buttons** that insert starter prompts into the chat input.
- **Russian, English, and Belarusian** interface and response language support.
- **AI PowerPoint generator** — describe a topic, preview a validated slide outline, and download a branded `.pptx` file.
- **Document workspace** — attach files to create an editable quiz, action-item list, letter, Markdown/Word export, or document-grounded presentation.
- **Knowledge base** — administrators can upload reference files and users can enable cited, source-grounded chat answers.
- **Prompt management** — administrators can add, edit, and delete library prompts (with categories and language targeting) from the admin page.
- **Server-side DeepSeek integration** using the AI SDK's OpenAI-compatible provider. The API key is never exposed to the browser.
- **Strict runtime validation** with Zod on every API input and on AI-generated JSON.
- **Standardized JSON error responses**, friendly user-facing error messages, and no leaked stack traces or secrets.
- **In-memory rate limiting** on all expensive endpoints.
- **Security headers** and healthcheck endpoint.
- **Containerized (Podman/Docker) deployment** with Caddy Basic Auth for LAN access.
- Unit tests (Vitest) and Playwright smoke tests.

## 2. Stack

| Area       | Technology                                               |
| ---------- | -------------------------------------------------------- |
| Framework  | Next.js (App Router)                                     |
| UI         | React, TypeScript, Tailwind CSS, shadcn/ui, Lucide icons |
| AI         | DeepSeek via `@ai-sdk/openai` + `ai` SDK                 |
| Validation | Zod                                                      |
| PowerPoint | pptxgenjs (server-side)                                  |
| Word export | docx (server-side)                                      |
| Quality    | ESLint, Prettier, Vitest, Playwright                     |
| Deploy     | Podman (or Docker), Compose, Caddy                       |

## 3. Prerequisites

- **Node.js 20+** (latest LTS recommended) for local development.
- **npm**.
- A **DeepSeek API key** from <https://platform.deepseek.com>.
- **Podman** with **podman-compose** (or **Docker** + **Docker Compose**) for the containerized deployment.

## 4. Local development setup

```bash
cp .env.example .env.local
# Open .env.local and add your DEEPSEEK_API_KEY
npm install
npm run dev
```

The app is available at **<http://localhost:3000>**. Basic Auth is **not** required in local development.

## 5. Environment variables

See `.env.example` for all options.

| Variable                                           | Description                                                                          | Required     |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------ |
| `DEEPSEEK_API_KEY`                                 | Your DeepSeek API key (server-side only).                                            | Yes          |
| `DEEPSEEK_MODEL`                                   | Model id, default `deepseek-chat`.                                                   | No           |
| `DEEPSEEK_BASE_URL`                                | API base URL, default `https://api.deepseek.com/v1`.                                 | No           |
| `DEEPSEEK_TEMPERATURE`                             | Sampling temperature (0–2), default `0.4`.                                           | No           |
| `DEEPSEEK_MAX_TOKENS`                              | Max output tokens, default `2048`.                                                   | No           |
| `DEEPSEEK_TIMEOUT_MS`                              | AI request timeout in ms, default `60000`.                                           | No           |
| `PIXABAY_API_KEY`                                  | Free stock photos in generated slides (see pixabay.com/api/docs). Empty = no images. | No           |
| `ADMIN_PASSWORD`                                   | Password for knowledge-base and prompt-library administration, minimum 8 characters. | No           |
| `KNOWLEDGE_DATA_DIR`                               | Server-side knowledge-base index directory, default `./data/knowledge`.            | No           |
| `PROMPTS_DATA_DIR`                                 | Server-side prompt-library index directory, default `./data/prompts`.             | No           |
| `APP_NAME` / `APP_SHORT_DESCRIPTION`               | Branding overrides.                                                                  | No           |
| `BASIC_AUTH_USER`                                  | Caddy Basic Auth username (Docker only).                                             | No           |
| `BASIC_AUTH_PASSWORD_HASH`                         | Caddy Basic Auth password hash (Docker only).                                        | Yes (Docker) |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX_REQUESTS` | Rate limiting, defaults `60000` / `30`.                                              | No           |

> Never commit real secrets. `.env`, `.env.local`, and related files are git-ignored.

## 6. DeepSeek smoke test

Verify your credentials before building the full UI:

```bash
# Using the local env file
set -a; source .env.local; set +a
npm run smoke:deepseek
```

Or inline:

```bash
DEEPSEEK_API_KEY=your-key npm run smoke:deepseek
```

A success message with a short reply indicates the connection works. The script never prints your API key and exits with a non-zero code on failure.

## 7. Container deployment (Podman)

The deployment runs two containers defined in `docker-compose.yml`:

- `web` — the published Next.js image from GitHub Container Registry (GHCR).
- `caddy` — reverse proxy enforcing Basic Auth.

The same compose file works with **Podman** (`podman compose`, backed by podman-compose) and **Docker** (`docker compose`).

1. Create the environment file:

```bash
cp .env.example .env
```

2. Add your `DEEPSEEK_API_KEY` to `.env`.

3. Authenticate to GHCR (the image is private). Use a GitHub token with
   `read:packages` permission when prompted:

```bash
podman login ghcr.io
# or: docker login ghcr.io
```

The knowledge base is persisted in `./data` through the Compose volume. Create it
before starting the container and give the application user ownership:

```bash
mkdir -p data/knowledge
sudo chown -R 1001:1001 data
```

Set `ADMIN_PASSWORD` in `.env`, then open **Knowledge base admin** using the small
shield link in the footer. The password is sent in the `x-admin-password` header
and stored by the admin page in `sessionStorage` only. If `ADMIN_PASSWORD` is
unset, the admin API returns a configuration message and the knowledge base
cannot be managed.

4. Generate a Caddy Basic Auth password hash:

```bash
./scripts/generate-caddy-password.sh 'YourStrongPassword'
```

The script uses Podman when available and falls back to Docker.

5. Copy the output (e.g. `$2a$14$...`) into `.env`:

```env
BASIC_AUTH_USER=admin
BASIC_AUTH_PASSWORD_HASH=$2a$14$...
```

6. Pull and start:

```bash
podman compose pull
podman compose up -d
# or: docker compose pull && docker compose up -d
# or: npm run compose:up
```

Access the app from the local network at:

```text
http://SERVER_IP:8080
```

### Podman notes

- **SELinux**: on hosts with SELinux enforcing (e.g. Fedora), the `Caddyfile` bind mount is labeled with the `z` flag (`./Caddyfile:/etc/caddy/Caddyfile:ro,z`). If you edit the compose file, keep that flag, otherwise Caddy fails with `permission denied`.
- **Rootless Podman**: short image names cannot be prompted for without a TTY, so the compose file uses the fully qualified `docker.io/library/caddy:2-alpine` image name.
- **Healthchecks**: the compose file defines its own healthcheck for the `web` service, and `caddy` only starts once `web` is healthy.
- If you prefer Docker instead: `docker compose pull && docker compose up -d`.

## 8. Basic Auth setup

Basic Auth is enforced by Caddy in front of the web container.

- Generate a hash: `./scripts/generate-caddy-password.sh 'YourPassword'`
- Put the result into `BASIC_AUTH_PASSWORD_HASH` in `.env`.
- Username is set by `BASIC_AUTH_USER` (default `admin`).

The app prompts for credentials, and `/api/health` also sits behind the auth.

## 9. LAN access instructions

1. Find the server's LAN IP:

```bash
hostname -I
# or
ip addr
```

2. Open port `8080` in the firewall if it is active:

```bash
sudo ufw allow 8080/tcp
```

3. From another device on the same network, open `http://SERVER_IP:8080` and sign in.

## 10. Testing

```bash
npm run lint          # ESLint
npm run typecheck     # TypeScript strict
npm run test          # Vitest unit tests
npm run build         # Production build
npm run test:e2e      # Playwright smoke tests (no real API key needed)
```

Playwright tests mock `/api/chat`, `/api/slides`, and `/api/pptx`, so they run without a DeepSeek key. Install browsers once with:

```bash
npx playwright install --with-deps
```

When **Knowledge base** is enabled beside the chat presets, answers use the
indexed files and cite source markers such as `[1]`. The sources card below an
assistant answer shows the matching filename and PDF page or section. Keep only
trusted reference material in the index; document text is treated as untrusted
content and is never allowed to override the assistant instructions.

## 11. Quality gates

Before a release, run everything:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

## 12. Troubleshooting

**Missing DeepSeek key**
The app starts but AI features return errors. Set `DEEPSEEK_API_KEY` in `.env.local` (dev) or `.env` (Docker) and restart. Verify with `npm run smoke:deepseek`.

**Invalid DeepSeek base URL**
`DEEPSEEK_BASE_URL` must be a valid URL (e.g. `https://api.deepseek.com/v1`). Check the health endpoint status and server logs.

**DeepSeek 401 errors**
Your API key is wrong, missing, or expired. Generate a new key on the DeepSeek platform and update the env file.

**DeepSeek timeout**
Increase `DEEPSEEK_TIMEOUT_MS`, or reduce `DEEPSEEK_MAX_TOKENS`. Check network connectivity to `api.deepseek.com`.

**Caddy Basic Auth not working**
Ensure `BASIC_AUTH_USER` and `BASIC_AUTH_PASSWORD_HASH` are both set in `.env` and restart with `podman compose up -d`.

**Wrong password hash format**
The hash must be a Caddy-compatible bcrypt hash generated by `./scripts/generate-caddy-password.sh` (e.g. `$2a$14$...`). Re-generate it.

**Docker port already in use**
Port `8080` is taken. Stop the conflicting service or change the host port in `docker-compose.yml` (e.g. `"8081:80"`).

**Caddy fails with "permission denied" reading the Caddyfile (SELinux)**
On SELinux-enforcing hosts the bind-mounted `Caddyfile` must carry the `container_file_t` label. The compose file already uses the `:ro,z` mount flag; if you changed it, restore `./Caddyfile:/etc/caddy/Caddyfile:ro,z` and run `podman compose up -d` again. Alternatively relabel manually: `chcon -t container_file_t ./Caddyfile`.

**podman-compose short-name resolution errors**
Rootless Podman cannot prompt for a registry without a TTY. Use fully qualified image names (as in `docker-compose.yml`: `docker.io/library/caddy:2-alpine`) or configure `unqualified-search-registries` in your containers registries config.

**App not reachable from LAN**
Verify the server IP, ensure port `8080` is open in the firewall (`sudo ufw allow 8080/tcp`), and confirm the phone/device is on the same network.

**PPTX generation failure**
Check server logs for a `PPTX_GENERATION_FAILED` error. Ensure the AI returned valid slide JSON; retry generation. Pull the current web image and restart (`podman compose pull web && podman compose up -d`).

**AI returns invalid JSON**
The app validates AI output with Zod and retries once before reporting `INVALID_AI_OUTPUT`. Retry generation. If it persists, the model may need a more specific topic.

---

## Security notes

- The DeepSeek API key is only used on the server (`src/lib/ai/deepseek.ts`, guarded by `import "server-only"`).
- All API input and all AI-generated JSON are validated with Zod.
- No secrets are logged; errors return friendly messages without stack traces.
- HTTP security headers are set in `next.config.ts`.
- Rate limiting protects expensive endpoints.
- Basic Auth protects the deployment in Docker.
- The knowledge-base data directory is excluded from the image build and should
  be mounted as a writable volume owned by UID/GID `1001:1001`.

## License

Internal use by BSAC (БГАС).
