# Naily ESLint Config

It's based on [@antfu/eslint-config](https://github.com/antfu/eslint-config) and [eslint-flat-config-utils](https://github.com/antfu/eslint-flat-config-utils).

## Installation

```bash
npm install --save-dev naily-eslint-config
```

## Usage

```ts
import naily from 'naily-eslint-config'

export default naily()
```

For TypeScript files, `naily()` enables type information by default. The `naily/require-override` rule checks inherited methods and adds a missing `override` with ESLint's `--fix`. The files must be included in their nearest `tsconfig.json`.

## Vite+ scripts

When a project has `vite-plus` installed and a `vite.config.ts`, `naily/no-package-scripts` rejects `scripts` in `package.json` and asks you to move the tasks to `run.tasks` in `vite.config.ts`.

`prepare` and `postinstall` are allowed by default because they are package-manager lifecycle hooks. Configure exceptions through the rule itself:

```ts
export default naily().append({
  rules: {
    'naily/no-package-scripts': [
      'error',
      {
        allow: ['prepare', 'postinstall', 'husky']
      }
    ],
  },
})
```

Set the rule to `'off'` to disable it.

## Differences from @antfu/eslint-config

I very like the way @antfu/eslint-config is organized, so I keep almost all the rules from it, but I have some little changes:

- Disable `antfu/if-newline` rule.
- Add `naily/if-oneline` rule.
- Add `naily/interface-naming` rule.
- Add `naily/no-package-scripts` rule for Vite+ projects: `package.json` must not contain `scripts`; define tasks in `vite.config.ts` `run.tasks` instead. `prepare` and `postinstall` are allowed by default.
- Add `naily/require-override` rule for type-aware TypeScript files.

- Add `naily/typescript/convention` rule when `convention` is `true`.
- Add `naily/typescript/unsafe` rule when `freedom` is `true`.

- Disable `vue/singleline-html-element-content-newline` rule.
