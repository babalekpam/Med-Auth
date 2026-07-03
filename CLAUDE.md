# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

## Graphify — Codebase Knowledge Graph (use on every project)

Standing instruction: use [Graphify](https://github.com/safishamsi/graphify) whenever working on a project in this repository (and any project we work on together). Graphify turns the project folder into a queryable knowledge graph (tree-sitter AST parsing + LLM semantic analysis, Leiden community clustering) so architecture and cross-file relationships can be queried instead of grepped for.

### Setup (once per environment)

```bash
uv tool install graphifyy   # note: package name has a double "y"
graphify install            # registers the /graphify skill with Claude Code
```

### Workflow

1. **At the start of substantial work**, build or refresh the graph:
   ```bash
   /graphify .                 # full build for the current folder
   /graphify . --update        # incremental — re-extract changed files only
   ```
2. **Before exploring the codebase manually**, query the graph first:
   ```bash
   /graphify query "what connects auth to the database?"
   ```
3. **Consult the outputs** when reasoning about architecture:
   - `graph.json` — raw queryable graph data
   - `GRAPH_REPORT.md` — architectural insights, key concepts, surprising connections
   - `graph.html` — interactive visualization (filtering + search)
4. **After significant changes** (new modules, moved files, changed relationships), re-run `/graphify . --update` so the graph stays current.

### Notes

- Relationship confidence is marked `EXTRACTED`, `INFERRED`, or `AMBIGUOUS` — prefer `EXTRACTED` edges when making architectural claims.
- Code is parsed locally via tree-sitter; only docs/media go to the configured LLM backend.
- `# NOTE:` and `# WHY:` comments are extracted as explanation nodes — use them to record non-obvious rationale in code.
- Graphify also exposes an MCP server if structured tool access to the graph is preferred over the CLI.
