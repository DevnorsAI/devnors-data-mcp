# Security policy / 安全策略

## Supported versions

Security fixes go into the latest release of `devnors-mcp` on [PyPI](https://pypi.org/project/devnors-mcp/). Upgrade with `pip install -U devnors-mcp`, or with `uvx devnors-mcp@latest` if you run it through uvx. The remote server at `https://data.devnors.com/mcp` is operated by Devnors, so you do not need to update anything to get its fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately through [GitHub Security Advisories](https://github.com/DevnorsAI/devnors-data-mcp/security/advisories/new) ("Report a vulnerability" on the repository's Security tab). Include whether you use the remote or the local server, the `devnors-mcp` version for the local server, a description of the issue and steps to reproduce it. Never include a real API key.

This policy covers the MCP server in this repository and the remote MCP endpoint. For problems with the Devnors Data API or console, signed-in users can also open a feedback ticket (反馈意见) in the [console](https://data.devnors.com/console).

## Protecting your API key

- Most MCP clients keep the key in their config file: in the `Authorization` header for the remote server, or in the `DEVNORS_API_KEY` environment variable for the local server. Keep that file out of source control, issues, pull requests, logs and screenshots. Do not put a key in a project-level config that is committed to a repository.
- If a key leaks, rotate it right away in the console under **API 令牌** (API keys). Every call made with a key is billed to its account, including calls an agent makes on its own.
- The local server sends the key only in the `Authorization` header, to `DEVNORS_DATA_BASE_URL` (by default `https://data.devnors.com`). Only point `DEVNORS_DATA_BASE_URL` at a gateway you trust.

---

## 报告安全漏洞

请不要在公开 Issue 中讨论安全问题，请通过 [GitHub Security Advisories](https://github.com/DevnorsAI/devnors-data-mcp/security/advisories/new)（仓库 Security 页的“Report a vulnerability”）私下报告，说明使用的是远程服务还是本地服务（本地服务请附 `devnors-mcp` 版本），并附上问题描述和复现步骤，不要附带真实的 API Key。安全修复会发布在 PyPI 上 `devnors-mcp` 的最新版本中；远程服务 `https://data.devnors.com/mcp` 由 Devnors 运维，修复后无需你做任何更新。

## 保护 API Key

- 大多数 MCP 客户端会把 Key 写在配置文件里：远程服务在 `Authorization` 请求头中，本地服务在环境变量 `DEVNORS_API_KEY` 中。不要把这个文件提交到代码仓库，也不要贴进 Issue、PR、日志或截图；不要把 Key 写进会提交到仓库的项目级配置。
- Key 泄露后，请立即在控制台的 **API 令牌** 页面更换 Key。用某个 Key 发起的调用都会计入对应账户的费用，包括智能体自行发起的调用。
- 本地服务只通过 `Authorization` 请求头发送 Key，目标是 `DEVNORS_DATA_BASE_URL`（默认 `https://data.devnors.com`）。请只把 `DEVNORS_DATA_BASE_URL` 指向可信的网关。
