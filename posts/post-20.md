这套方案的链路是：

```text
Codex notify -> Bark -> iPhone -> Apple Watch
```

它适用于在 Mac 上运行 Codex CLI，希望在任务完成后通过 iPhone 和 Apple Watch 收到提醒的场景。

## 一、准备工作

- 一台运行 macOS 的电脑
- 已安装 Codex CLI
- 一部 iPhone
- 一块已与 iPhone 配对的 Apple Watch
- Bark iPhone App

## 二、安装 Bark

在 iPhone 上打开 App Store，搜索并安装 **Bark**。

首次打开时允许 Bark 发送通知。Bark 首页会显示一个类似下面的推送地址：

```text
https://api.day.app/你的设备Key/
```

其中“设备 Key”是私密凭证，不要发到聊天、截图或 Git 仓库中。

先点击 Bark 页面上的测试按钮，确认 iPhone 能收到通知。

## 三、让 Apple Watch 收到 Bark 通知

在 iPhone 上打开：

```text
Watch App -> 我的手表 -> 通知
```

在“从 iPhone 镜像提醒”列表中找到 **Bark** 并打开。

测试时锁定 iPhone 屏幕。Apple Watch 的通知镜像通常在 iPhone 锁屏时生效。

## 四、保存 Bark Key

在 Mac 终端执行：

```zsh
mkdir -p ~/.config/codex-bark
read -s "BARK_INPUT?粘贴 Bark 推送地址，然后按回车: "
printf '\n'
BARK_KEY="${BARK_INPUT#*api.day.app/}"
BARK_KEY="${BARK_KEY%%/*}"
printf '%s\n' "$BARK_KEY" > ~/.config/codex-bark/device-key
chmod 600 ~/.config/codex-bark/device-key
unset BARK_INPUT BARK_KEY
```

粘贴完整 Bark 推送地址后按回车。终端不显示输入内容是正常的。

## 五、创建 Codex Bark 通知脚本

创建文件：

```text
~/.codex/notify-bark.zsh
```

内容如下：

```zsh
#!/bin/zsh
set -u

payload="${1:-{}}"
event_type="$(/usr/bin/jq -r '.type // ""' <<< "$payload" 2>/dev/null || true)"
[[ "$event_type" == "agent-turn-complete" ]] || exit 0

key_file="$HOME/.config/codex-bark/device-key"
[[ -r "$key_file" ]] || exit 0
device_key="$(< "$key_file")"

cwd="$(/usr/bin/jq -r '.cwd // ""' <<< "$payload" 2>/dev/null || true)"
project="${cwd:t}"
message="$(/usr/bin/jq -r '."last-assistant-message" // "Codex 任务已完成"' <<< "$payload" 2>/dev/null || true)"

input_tokens="$(/usr/bin/jq -r '(.input_tokens // .inputTokens // .usage.input_tokens // .usage.inputTokens // "") | if type == "number" then tostring else . end' <<< "$payload" 2>/dev/null || true)"
output_tokens="$(/usr/bin/jq -r '(.output_tokens // .outputTokens // .usage.output_tokens // .usage.outputTokens // "") | if type == "number" then tostring else . end' <<< "$payload" 2>/dev/null || true)"

[[ -n "$message" ]] || message="Codex 任务已完成"
title="Codex · ${project:-任务完成}"
message="${message[1,400]}"

if [[ -n "$input_tokens" || -n "$output_tokens" ]]; then
  message+=$'\n\nToken：输入 '"${input_tokens:-未知}"$' · 输出 '"${output_tokens:-未知}"
else
  message+=$'\n\nToken：本次未提供统计'
fi

request_body="$(/usr/bin/jq -n \
  --arg device_key "$device_key" \
  --arg title "$title" \
  --arg body "$message" \
  '{device_key: $device_key, title: $title, body: $body, group: "Codex", icon: "https://avatars.githubusercontent.com/u/14957082?s=256"}')"

/usr/bin/curl --fail --silent --show-error --max-time 15 \
  --request POST "https://api.day.app/push" \
  --header "Content-Type: application/json; charset=utf-8" \
  --data-binary "$request_body" >/dev/null
```

赋予脚本执行权限：

```zsh
chmod 700 ~/.codex/notify-bark.zsh
```

脚本依赖 macOS 自带的 `curl` 和 `jq`。如果系统没有 `jq`，可以使用 Homebrew 安装：

```zsh
brew install jq
```

## 六、配置 Codex

编辑：

```text
~/.codex/config.toml
```

添加或修改为：

```toml
notify = ["zsh", "/Users/你的用户名/.codex/notify-bark.zsh"]
```

把路径中的“你的用户名”替换成实际 macOS 用户名。也可以在终端执行 `whoami` 查看。

修改配置后，完全退出并重新打开 Codex，让新配置生效。

## 七、发送测试通知

可以先手动测试脚本：

```zsh
zsh ~/.codex/notify-bark.zsh '{"type":"agent-turn-complete","cwd":"/tmp","last-assistant-message":"Codex Bark 测试成功","usage":{"inputTokens":100,"outputTokens":50}}'
```

正常情况下，iPhone 和 Apple Watch 会收到一条静音通知，内容类似：

```text
Codex Bark 测试成功

Token：输入 100 · 输出 50
```

## 八、关闭 Bark 铃声

通知请求中不要加入 `sound` 字段。比如不要写：

```json
"sound": "minuet"
```

这样 Bark 通知不会主动播放铃声，但仍会显示在 iPhone 和 Apple Watch 上。

## 九、解决重复通知

如果同一个任务出现两条通知，通常是因为同时启用了：

1. Codex 或 ChatGPT 应用自己的通知
2. Bark 转发通知

确认 `~/.codex/config.toml` 只有一条 Bark 配置：

```toml
notify = ["zsh", "/Users/你的用户名/.codex/notify-bark.zsh"]
```

如果 Mac 上还会出现一条原生 Codex 通知，可以在：

```text
系统设置 -> 通知 -> ChatGPT/Codex
```

关闭应用本身的通知，只保留 Bark 到 iPhone 和 Apple Watch 的通知。

修改后需要完全退出并重新打开 Codex。旧进程可能仍在使用旧配置。

## 十、安全注意事项

- Bark Key 等同于推送密码，不要公开。
- 不要把 `~/.config/codex-bark/device-key` 提交到 Git。
- 建议保持文件权限为 `600`。
- 如果 Key 已经出现在公开截图或聊天中，建议在 Bark 中重新注册设备并换一个新 Key。
- 如果不希望把回答正文发送到 Bark，可以把脚本中的 `message` 固定为“Codex 任务已完成”。

## 十一、故障排查

### iPhone 没收到

- 确认 Bark 已允许通知。
- 先点击 Bark App 内置测试按钮。
- 检查 Mac 是否能访问 `api.day.app`。
- 检查 `device-key` 是否存在且内容正确。

### Apple Watch 没收到

- 确认 Watch App 中 Bark 已开启“从 iPhone 镜像提醒”。
- 锁定 iPhone 后再测试。
- 确认 Apple Watch 已解锁并与 iPhone 连接。

### Token 显示“未提供统计”

这表示当前 Codex 通知事件没有携带用量字段，不代表推送失败。通知正文仍会正常发送。

