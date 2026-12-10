# OpenCode OpenAI usage widget

An OpenCode TUI plugin that shows your ChatGPT (Codex) rate limits in the session sidebar: the **Session** and **Weekly** windows, how much of each you used, and when each resets.

![The widget in the OpenCode sidebar: a Limits section with a Session bar at 6% that resets in 32 minutes and a Weekly bar at 3% that resets in 19 hours 20 minutes](docs/screenshot.png)

## Requirements

- OpenCode 2.x.
- OpenCode signed in to OpenAI with a ChatGPT account (OAuth). The widget reads that login. With an API key, it shows "Sign in to OpenAI to show limits".
- Bun or Node.

## Install

1. Clone this repository:

	```sh
	git clone https://github.com/prasetiady/opencode-openai-usage.git
	```

2. Run the installer:

	```sh
	./opencode-openai-usage/install.sh
	```

3. Restart OpenCode.

The installer does three things in `~/.config/opencode/` (or `$XDG_CONFIG_HOME/opencode/`):

- Copies `tui.tsx` and `package.json` to `plugins/openai-usage/`.
- Adds `solid-js` and `@opencode-ai/plugin` to the folder's `package.json`.
- Adds `./plugins/openai-usage` to the `plugins` list in `cli.json`.

Running it again is safe.

## Update

To update, pull the repository and run `install.sh` again.

## Uninstall

1. Delete `~/.config/opencode/plugins/openai-usage/`.
2. Remove `./plugins/openai-usage` from the `plugins` list in `~/.config/opencode/cli.json`.

## How it works

The widget sends the OpenAI login that OpenCode stores to `https://chatgpt.com/backend-api/wham/usage`, the endpoint that the ChatGPT apps use for usage limits. It is not a documented API, so it can change without notice.
