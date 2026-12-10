# OpenCode OpenAI usage widget

Shows your ChatGPT (Codex) **Session** and **Weekly** rate limits in the OpenCode sidebar.

![The widget in the OpenCode sidebar: a Limits section with a Session bar at 6% that resets in 9 minutes and a Weekly bar at 3% that resets in 18 hours 56 minutes](docs/screenshot.png)

## Requirements

- OpenCode 2.x, signed in to OpenAI with a ChatGPT account. With an API key, the widget shows "Sign in to OpenAI to show limits".
- Git access to this private repository, for example through `gh auth login`.

## Install

```sh
opencode plugin add github:prasetiady/opencode-openai-usage#main
```

Then restart OpenCode. The command adds the plugin to `~/.config/opencode/cli.json`.

## Update and remove

OpenCode checks `main` for a new version at startup and every 24 hours. To update now, run `opencode plugin update`.

To remove the widget, run `opencode plugin remove github:prasetiady/opencode-openai-usage#main`.

## Develop

1. In `~/.config/opencode/cli.json`, replace `github:prasetiady/opencode-openai-usage#main` with the absolute path of your checkout.
2. Edit `tui.tsx`, then restart OpenCode.
3. When you finish, put `github:prasetiady/opencode-openai-usage#main` back.

## How it works

The widget calls `https://chatgpt.com/backend-api/wham/usage` with the OpenAI login that OpenCode stores. The ChatGPT apps use this endpoint. It is not documented, so it can change.
