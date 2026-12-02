# naily-eslint-config

## 0.4.0

### Minor Changes

- Upgrade `@antfu/eslint-config` to v10 and pnpm to 12.25.1, with TypeScript 6 + 7 support.

## 0.3.0

### Minor Changes

- 77407d2: Add `naily/no-package-scripts` to reject `scripts` in `package.json` when the project uses `vite-plus` and has a `vite.config.ts`. Tasks should be defined in `run.tasks` instead. `prepare` and `postinstall` are allowed by default, and more exceptions can be registered with the rule's `allow` option.

## 0.2.0

### Minor Changes

- 679489e: Add `naily/require-override` to report inherited class methods that are missing `override` and fix them automatically. Enable TypeScript type information by default and avoid repeated editor detection logs.

## 0.1.1

### Patch Changes

- 299617a: Extend `naily/builtin-import` to require module-object bindings for destructured dynamic imports and `require()` calls.

## 0.1.0

### Minor Changes

- 4107311: Add the `naily/builtin-import` rule to enforce default or namespace imports from configured built-in modules.

## 0.0.3

### Patch Changes

- 02e6786: chore: update deps

## 0.0.2

### Patch Changes

- 1b6bb67: feat: disable vue/singleline-html-element-content-newline rule

## 0.0.1

### Patch Changes

- f0d833e: chore: release
