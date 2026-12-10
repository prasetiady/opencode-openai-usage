import { Plugin } from "@opencode/plugin/tui"
import type { Context } from "@opencode/plugin/tui/context"
import { createSignal, onCleanup, onMount, Show } from "solid-js"
const USAGE_URL = "https://chatgpt.com/backend-api/wham/usage"

type Window = {
  used_percent: number
  reset_at: number
}

type Usage = {
  rate_limit?: {
    primary_window?: Window
    secondary_window?: Window
  }
}

function timeLeft(seconds: number) {
  const minutes = Math.max(0, Math.floor(seconds / 60))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const remainingMinutes = minutes % 60

  if (days) return `${days}d ${hours}h`
  if (hours) return `${hours}h ${remainingMinutes}min`
  return `${remainingMinutes}min`
}

async function fetchUsage(context: Context, signal: AbortSignal): Promise<Usage> {
  const credentials = await context.client.credential.list({ signal })
  const credential = credentials.find((entry) => entry.integrationID === "openai" && entry.active)?.value
  if (credential?.type !== "oauth") throw new Error("Sign in to OpenAI to show limits")

  const accountID = credential.metadata?.accountID
  const response = await fetch(USAGE_URL, {
    signal,
    headers: {
      Authorization: `Bearer ${credential.access}`,
      ...(typeof accountID === "string" ? { "ChatGPT-Account-Id": accountID } : {}),
    },
  })
  // An expired or revoked login gets its own message, so it does not look like an outage.
  if (response.status === 401 || response.status === 403) throw new Error("Sign in to OpenAI again to show limits")
  if (!response.ok) throw new Error(`Usage request failed (${response.status})`)
  const usage = (await response.json()) as Usage
  for (const window of [usage.rate_limit?.primary_window, usage.rate_limit?.secondary_window]) {
    if (window && (!Number.isFinite(window.used_percent) || !Number.isFinite(window.reset_at))) {
      throw new Error("Usage data is unavailable")
    }
  }
  return usage
}

function UsageStatus(props: { context: Context }) {
  const [usage, setUsage] = createSignal<Usage>()
  const [status, setStatus] = createSignal("Loading usage…")
  const [now, setNow] = createSignal(Date.now())
  const [updatedAt, setUpdatedAt] = createSignal<number>()
  const [stale, setStale] = createSignal(false)
  let controller: AbortController | undefined
  let disposed = false

  const refreshUsage = async () => {
    if (controller) return
    controller = new AbortController()
    const timeout = setTimeout(() => controller?.abort(), 10_000)
    try {
      const result = await fetchUsage(props.context, controller.signal)
      if (!disposed) {
        setUsage(result)
        setUpdatedAt(Date.now())
        setStale(false)
        setStatus(result.rate_limit?.primary_window || result.rate_limit?.secondary_window ? "" : "No limits reported")
      }
    } catch (error) {
      if (!disposed) {
        const signIn = error instanceof Error && error.message.startsWith("Sign in")
        // A failed refresh keeps the last numbers and says how old they are. Only a login problem clears them.
        if (signIn || !usage()) {
          setUsage(undefined)
          setStatus(signIn ? (error as Error).message : "Usage unavailable")
        } else setStale(true)
      }
    } finally {
      clearTimeout(timeout)
      controller = undefined
    }
  }

  onMount(() => void refreshUsage())
  const usageInterval = setInterval(() => void refreshUsage(), 60_000)
  const clockInterval = setInterval(() => setNow(Date.now()), 15_000)
  onCleanup(() => {
    disposed = true
    clearInterval(usageInterval)
    clearInterval(clockInterval)
    controller?.abort()
  })

  const primary = () => usage()?.rate_limit?.primary_window
  const secondary = () => usage()?.rate_limit?.secondary_window
  const theme = props.context.theme

  // Label column width: "Session" is the longest label. The reset line starts under the bar.
  const LABEL = 7

  function UsageWindow(props: { label: string; window: Window }) {
    const percent = () => Math.max(0, Math.min(100, props.window.used_percent))
    const color = () => percent() >= 90 ? theme.text.feedback.warning.base : theme.text.base
    const reset = () => timeLeft(props.window.reset_at - now() / 1000)
    return (
      <box flexDirection="column" gap={0}>
        <box flexDirection="row" gap={1}>
          <box width={LABEL} flexShrink={0}>
            <text fg={theme.text.base}>{props.label}</text>
          </box>
          <box height={1} flexGrow={1} backgroundColor={theme.border.base}>
            <box height={1} width={`${percent()}%`} backgroundColor={color()} />
          </box>
          <box width={4} flexShrink={0} flexDirection="row" justifyContent="flex-end">
            <text fg={color()}>{Math.round(percent())}%</text>
          </box>
        </box>
        <box paddingLeft={LABEL + 1}>
          <text fg={theme.text.muted}>{percent() >= 100 ? `Limit reached, resets in ${reset()}` : `Resets in ${reset()}`}</text>
        </box>
      </box>
    )
  }

  return (
    <box flexDirection="column" gap={1} marginTop={1}>
      <text fg={theme.text.base}><b>Limits</b></text>
      <Show when={primary()}>{(item) => <UsageWindow label="Session" window={item()} />}</Show>
      <Show when={secondary()}>{(item) => <UsageWindow label="Weekly" window={item()} />}</Show>
      <Show when={stale() && updatedAt()}>
        {(at) => <text fg={theme.text.muted}>Updated {timeLeft((now() - at()) / 1000)} ago</text>}
      </Show>
      <Show when={status()}><text fg={theme.text.muted}>{status()}</text></Show>
    </box>
  )
}

export default Plugin.define({
  id: "openai-usage",
  setup(context) {
    return context.ui.slot({
      append: "sidebar.content",
      render: () => <UsageStatus context={context} />,
    })
  },
})
