---
'naily-eslint-config': minor
---

Add `naily/no-package-scripts` to reject `scripts` in `package.json` when the project uses `vite-plus` and has a `vite.config.ts`. Tasks should be defined in `run.tasks` instead. `prepare` and `postinstall` are allowed by default, and more exceptions can be registered with the rule's `allow` option.
