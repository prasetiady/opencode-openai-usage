#!/bin/sh
# Installs the Codex usage widget into OpenCode's config folder.
set -eu

CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
DEST="$CONFIG/plugins/openai-usage"
SRC="$(cd "$(dirname "$0")" && pwd)"

if command -v bun >/dev/null 2>&1; then RUN=bun; elif command -v node >/dev/null 2>&1; then RUN=node; else
  echo "Bun or Node is required." >&2
  exit 1
fi

mkdir -p "$DEST"
cp "$SRC/tui.tsx" "$SRC/package.json" "$DEST/"

# The widget imports solid-js. The OpenCode config folder keeps its packages in its own package.json.
cd "$CONFIG"
[ -f package.json ] || echo '{}' > package.json
if [ "$RUN" = bun ]; then bun add solid-js@1.9.15 @opencode-ai/plugin@1.18.25; else npm install solid-js@1.9.15 @opencode-ai/plugin@1.18.25; fi

# The TUI loads a local plugin from the plugins list in cli.json.
[ -f cli.json ] || echo '{}' > cli.json
"$RUN" -e '
const fs = require("fs");
const file = process.argv[process.argv.length - 1];
const config = JSON.parse(fs.readFileSync(file, "utf8"));
const plugins = Array.isArray(config.plugins) ? config.plugins : [];
if (!plugins.includes("./plugins/openai-usage")) plugins.push("./plugins/openai-usage");
config.plugins = plugins;
fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
' "$CONFIG/cli.json"

echo "Installed in $DEST. Restart OpenCode to see the widget in the sidebar."
