# OpenCode OpenAI usage widget

Shows your ChatGPT (Codex) **Session** and **Weekly** rate limits in the OpenCode sidebar.

![The widget in the OpenCode sidebar: a Limits section with a Session bar at 6% that resets in 9 minutes and a Weekly bar at 3% that resets in 18 hours 56 minutes](docs/screenshot.png)

## Requirements

OpenCode 2.x, signed in to OpenAI with a ChatGPT account. With an API key, the widget shows "Sign in to OpenAI to show limits".

## Install

```sh
opencode plugin add github:prasetiady/opencode-openai-usage#v0.0.2
```

Then restart OpenCode. The command adds the plugin to `~/.config/opencode/cli.json`.

## Update and remove

The install stays on the release tag that you name. OpenCode does not update it on its own. To move to a newer release, remove the old tag and add the new one:

```sh
opencode plugin remove github:prasetiady/opencode-openai-usage#v0.0.2
opencode plugin add github:prasetiady/opencode-openai-usage#<new tag>
```

The [releases page](https://github.com/prasetiady/opencode-openai-usage/releases) lists the tags. To remove the widget, run only the first command.

## Develop

1. In `~/.config/opencode/cli.json`, replace `github:prasetiady/opencode-openai-usage#v0.0.2` with the absolute path of your checkout.
2. Edit `tui.tsx`, then restart OpenCode.
3. When you finish, put `github:prasetiady/opencode-openai-usage#v0.0.2` back.

## How it works

The widget calls `https://chatgpt.com/backend-api/wham/usage` with the OpenAI login that OpenCode stores. The ChatGPT apps use this endpoint. It is not documented, so it can change.

The widget refreshes about 3 seconds after each agent turn ends, and every 5 minutes while the sidebar is open. All open sidebars share one request.

## Release

1. Set `version` in `package.json`.
2. Change the tag in this README.
3. Commit and push to `main`.
4. Tag the commit, for example `v0.0.3`, and push the tag.
5. Create a GitHub release for the tag.

Release tags cannot be moved or deleted. To fix a release, publish a new one.
