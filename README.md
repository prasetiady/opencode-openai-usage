# OpenCode OpenAI usage widget

An OpenCode terminal user interface (TUI) plugin that shows your ChatGPT (Codex) rate limits in the session sidebar: the **Session** and **Weekly** windows, how much of each you used, and when each resets.

![The widget in the OpenCode sidebar: a Limits section with a Session bar at 6% that resets in 32 minutes and a Weekly bar at 3% that resets in 19 hours 20 minutes](docs/screenshot.png)

## Requirements

- OpenCode 2.x.
- OpenCode signed in to OpenAI with a ChatGPT account (OAuth). The widget reads that login. With an API key, it shows "Sign in to OpenAI to show limits".
- Git access to this repository. It is private, so sign in first, for example with `gh auth login`.

## Install

1. To install the widget, run:

	```sh
	opencode plugin add github:prasetiady/opencode-openai-usage#main
	```

2. Restart OpenCode.

`opencode plugin add` installs the package and adds it to the `plugins` list in `~/.config/opencode/cli.json`.

## Update

The install follows the `main` branch. OpenCode checks for a newer commit when it starts and every 24 hours, and installs it. To update now, run `opencode plugin update`.

## Uninstall

To remove the widget, run:

```sh
opencode plugin remove github:prasetiady/opencode-openai-usage#main
```

## Develop

1. Remove the installed package, so that OpenCode does not load the widget twice.
2. Clone this repository to `~/.config/opencode/plugins/openai-usage/`. OpenCode loads a plugin folder there on its own.
3. Edit `tui.tsx`, then restart OpenCode to see the change.

## How it works

The widget sends the OpenAI login that OpenCode stores to `https://chatgpt.com/backend-api/wham/usage`, the endpoint that the ChatGPT apps use for usage limits. It is not a documented API, so it can change without notice.
