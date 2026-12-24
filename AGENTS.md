# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Development Commands

**IMPORTANT**: Run every pnpm command in the DevContainer. Do not run pnpm, npm, or npx on the host.

```bash
# Start the DevContainer
devcontainer up --workspace-folder .

# Run a script of package.json
devcontainer exec --workspace-folder . pnpm run <script>
```

### Demo Page Generation

The `pnpm run demo` command runs `demo-showcase`, which scans the `demoSrc/` directory for JavaScript files with the `demo` prefix and generates the corresponding HTML files in `docs/demo/`. Key points:

- Each `demo*.js` file in `demoSrc/` becomes a `demo*.html` file in `docs/demo/`
- Generated HTML includes `<canvas id="webgl-canvas" width="640" height="480"></canvas>` by default
- Reference an asset with `new URL("./texture/<file>", import.meta.url).href`, so that the build includes it
- Demo source files should import from `../esm/index.js` (the built ESM output)
- Never manually edit files in `docs/` directory - modify source files in `demoSrc/` instead

### Code Quality

- The local `pre-commit` Git hook runs the `pre-commit` script in the DevContainer, which formats the staged files with Prettier
- CI runs the type check and the tests on each pull request

## Development Rules and Guidelines

### Git and GitHub Workflow

- **Branch Strategy**: GitHub Flow - create feature branches from `main`, use pull requests for merging
- **Branch Naming**: `type/[issue-number-]purpose` format
  - Types: `feature/`, `fix/`, `test/`, `maintain/`, `perf/`, `docs/`
- **Main Branch**: Direct commits/pushes to `main` are prohibited
- **Git Commands**: Always use `--no-pager` option (e.g., `git --no-pager log`)

### TypeScript Coding Standards

- **Local Imports**: Include `.js` extension for ESM compatibility (`import { func } from './file.js'`)
- **Type Safety**: Avoid `as any` casts - redesign types instead
- **Shaders**: Write each effect in TSL, as a node class and a function that creates the node (`src/MonotoneNode.ts`)
