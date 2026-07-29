# AGENTS.md

Guidance for AI agents working in this repository.

## Project status

**WWN** is a greenfield **Fitness Training Web App** ([GitHub description](https://github.com/rajsjunk/wwn)). The repository currently contains only `README.md` — no application code, dependency manifests, tests, or service definitions yet.

When application code is added, update this file with stack-specific commands (install, lint, test, dev server).

## Cursor Cloud specific instructions

### Environment

The cloud VM provides standard tooling out of the box:

| Tool | Version (typical) |
|------|-------------------|
| Node.js | v22.x |
| npm | 10.x |
| Python | 3.12.x |
| git | system |

No project-level dependencies are installed until manifests such as `package.json`, `pyproject.toml`, or `requirements.txt` are added to the repo.

### Services

There are **no services to start** in the current repository state. Once a web app is scaffolded, document required services here (e.g. frontend dev server, API, database).

### Lint / test / build / run

Not applicable until application code and tooling are added. After scaffolding, add the canonical commands to this section and to the VM update script (dependency install only).

### Quick sanity check (empty repo)

To confirm the workspace and HTTP tooling work before an app exists:

```bash
cd /workspace
python3 -m http.server 8080
# In another terminal: curl -s http://127.0.0.1:8080/README.md
```

Stop the server with `Ctrl+C` or by killing the process on port 8080.
