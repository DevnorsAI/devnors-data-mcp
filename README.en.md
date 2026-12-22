<h1 align="center">
  <img src="docs/assets/mark.svg" width="72" height="72" alt="Devnors Data"><br>
  Devnors Data MCP&nbsp;Server
</h1>

<p align="center">
  <b>One API key, all the data</b><br>
  Chinese laws, court cases, company records, HS codes, patents, tenders and gaokao data
</p>

<p align="center">
  <a href="https://cursor.com/install-mcp?name=devnors-data&config=eyJ1cmwiOiJodHRwczovL2RhdGEuZGV2bm9ycy5jb20vbWNwIiwiaGVhZGVycyI6eyJBdXRob3JpemF0aW9uIjoiQmVhcmVyIFlPVVJfREVWTk9SU19BUElfS0VZIn19"><img alt="Install in Cursor" src="https://img.shields.io/badge/Cursor-Install_server-1F53FF?style=for-the-badge&logo=cursor&logoColor=white&labelColor=1e293b"></a>
  <a href="https://vscode.dev/redirect/mcp/install?name=devnors-data&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fdata.devnors.com%2Fmcp%22%2C%22headers%22%3A%7B%22Authorization%22%3A%22Bearer%20%24%7Benv%3ADEVNORS_API_KEY%7D%22%7D%7D"><img alt="Install in VS Code" src="https://img.shields.io/badge/VS_Code-Install_server-1F53FF?style=for-the-badge&labelColor=1e293b"></a>
</p>

<p align="center"><sub>After the Cursor button, replace <code>YOUR_DEVNORS_API_KEY</code> with your key. The VS Code button reads the <code>DEVNORS_API_KEY</code> environment variable.</sub></p>

<p align="center">
  <a href="https://data.devnors.com/console"><b>Get&nbsp;an&nbsp;API&nbsp;key</b></a>&nbsp;·&nbsp;
  <a href="https://data.devnors.com/docs/sdk"><b>Docs</b></a>&nbsp;·&nbsp;
  <a href="https://data.devnors.com/pricing">Pricing</a>&nbsp;·&nbsp;
  <a href="https://github.com/DevnorsAI/devnors-data-python">Python&nbsp;SDK</a>&nbsp;·&nbsp;
  <a href="CHANGELOG.md">Changelog</a>&nbsp;·&nbsp;
  <a href="README.md">简体中文</a>&nbsp;|&nbsp;<b>English</b>
</p>

<p align="center">
  <a href="https://pypi.org/project/devnors-mcp/"><img alt="PyPI version" src="https://img.shields.io/pypi/v/devnors-mcp?style=flat-square&label=PyPI&labelColor=1e293b&color=1F53FF"></a>
  <a href="https://pypi.org/project/devnors-mcp/"><img alt="Python 3.10+" src="https://img.shields.io/badge/python-3.10%2B-1F53FF?style=flat-square&labelColor=1e293b"></a>
  <a href="https://modelcontextprotocol.io"><img alt="MCP Streamable HTTP" src="https://img.shields.io/badge/MCP-Streamable_HTTP-1F53FF?style=flat-square&logo=modelcontextprotocol&logoColor=white&labelColor=1e293b"></a>
  <a href="https://github.com/DevnorsAI/devnors-data-mcp/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/DevnorsAI/devnors-data-mcp/ci.yml?branch=main&style=flat-square&label=CI&labelColor=1e293b"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1F53FF?style=flat-square&labelColor=1e293b"></a>
</p>

<p align="center">
  <img alt="Chinese legal data MCP demo: in a generic chat window, the user asks what the Civil Code says about terminating a contract; the AI agent calls legal_law_search, gets Articles 562 to 566 of the Civil Code of the People's Republic of China and answers article by article with the official source links" src="docs/assets/demo-en.svg" width="100%">
</p>
<p align="center"><sub><i>Asked what the Civil Code says about terminating a contract, the agent calls <code>legal_law_search</code> and cites Articles 562–566 with source links.</i></sub></p>

An MCP server for Chinese legal, company and public data: court judgments (裁判文书), laws and regulations (法律法规), company registry and risk records (企业工商), HS customs codes (海关编码), papers and patents, tender notices (招投标) and gaokao admissions data (高考), for AI agents in Claude, Cursor, VS Code, Codex and other MCP clients. The remote server needs nothing installed; add the URL and header to your client:

```txt
URL     https://data.devnors.com/mcp
Header  Authorization: Bearer devnors_sk_...
```

- **Official sources for the law:** law-article hits link to the official text in `source_url`, so you can check the original.
- **Errors that say what to do next:** errors come back as structured results that say whether a retry can help and what to do next, so the agent can fix its own parameters or hand the top-up page to the user.
- **Capabilities discovered at run time:** `list_capabilities` reads the live capability list and parameter docs; capabilities without a dedicated tool go through `data_query`.

## Quick start

The remote and local servers use the same API key and the same billing.

- **Remote (recommended):** Streamable HTTP, with the URL and header above. Nothing to install.
- **Local (stdio):** start it with `uvx devnors-mcp` and put the key in the `DEVNORS_API_KEY` environment variable. Useful for debugging, for a custom API base URL, or for clients that can't send custom headers.

<details>
<summary><b>How it connects</b></summary>
<br>
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-en-dark.svg">
    <img alt="How it connects: an MCP client either connects to the remote server at https://data.devnors.com/mcp (Streamable HTTP, nothing to install, Bearer key header) or runs the server locally over stdio with uvx devnors-mcp (key in DEVNORS_API_KEY); both call the Devnors Data endpoint POST /v1/data/query, which covers 8 data domains and 71 capabilities" src="docs/assets/architecture-en-light.svg" width="100%">
  </picture>
</p>
</details>

### Step 1: Get an API key

Sign up in the [console](https://data.devnors.com/console) with a mainland China (+86) mobile number. No invite code is needed, and new accounts get ¥1 of free credit. Then create a key on the **API 令牌** (API key) page; it looks like `devnors_sk_live_…`. The key is shown only once, so store it somewhere safe.

### Step 2: Add it to your client

Open your client below and follow the steps. All of these set up the remote server; replace `devnors_sk_...` with your key.

<details>
<summary><b>Cursor</b></summary>

Click the **Cursor** install button at the top, then replace `YOUR_DEVNORS_API_KEY` with your key in the MCP settings. Or add this to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` in a project:

```json
{
  "mcpServers": {
    "devnors-data": {
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer devnors_sk_..." }
    }
  }
}
```

To keep the key out of the file, write `"Bearer ${env:DEVNORS_API_KEY}"` and set the environment variable instead.
</details>

<details>
<summary><b>VS Code (GitHub Copilot)</b></summary>

Set the `DEVNORS_API_KEY` environment variable to your key, then click the **VS Code** install button at the top. The button writes VS Code's own editor-managed config (the `${env:…}` syntax), which belongs to the deprecated Local mode that VS Code removes in February 2027. For a lasting setup, add this to `~/.copilot/mcp-config.json` (`%USERPROFILE%\.copilot\mcp-config.json` on Windows) or to `.mcp.json` at the workspace root, using the portable `${…}` syntax:

```json
{
  "mcpServers": {
    "devnors-data": {
      "type": "http",
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer ${DEVNORS_API_KEY}" },
      "tools": ["*"]
    }
  }
}
```

Copilot CLI reads the same file. Don't put new setups in the older `.vscode/mcp.json`.
</details>

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add --transport http --scope user devnors-data https://data.devnors.com/mcp \
  --header "Authorization: Bearer devnors_sk_..."
```

`--scope user` makes the server available in every project; leave it out to add it to the current project only. Run `claude mcp list` to check the connection. In a team-shared `.mcp.json`, write `"Authorization": "Bearer ${DEVNORS_API_KEY}"` so everyone uses their own environment variable.
</details>

<details>
<summary><b>Codex</b></summary>

Put the key in the `DEVNORS_API_KEY` environment variable (the bare key; Codex adds `Bearer` itself), then add the server:

```bash
codex mcp add devnors-data --url https://data.devnors.com/mcp \
  --bearer-token-env-var DEVNORS_API_KEY
```

This writes to `~/.codex/config.toml`, which the Codex CLI and IDE extension share. The variable must be set in the environment Codex is started from.
</details>

<details>
<summary><b>Claude Desktop and claude.ai</b></summary>

Add the remote server as a custom connector. It works in both the desktop app and the web app:

1. Open [claude.ai/customize/connectors](https://claude.ai/customize/connectors), click **+ Add** and choose **Add custom connector**.
2. Enter the URL `https://data.devnors.com/mcp`.
3. Under Sign-in method choose **API key**, under Send as choose **Authorization: Bearer**, and paste the bare key (without `Bearer`).

If Claude suggests signing in with OAuth, keep the API key method. On Team and Enterprise plans, only Owners can add connectors. To run the server on your own machine instead, see "Run locally" below and put the config in `claude_desktop_config.json`.
</details>

<details>
<summary><b>More clients: Cherry Studio, Trae, Cline, Gemini CLI, Devin Desktop, Dify, TRAE 编程轻量版</b></summary>
<br>

<details>
<summary><b>Cherry Studio</b></summary>

Go to **Settings → MCP → MCP Servers → Add → Import from JSON** and paste:

```json
{
  "mcpServers": {
    "devnors-data": {
      "type": "streamableHttp",
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer devnors_sk_..." }
    }
  }
}
```

Enable the server after importing, then bind it to an agent in the agent's MCP settings. Note that **Export as JSON** exports keys in plain text.
</details>

<details>
<summary><b>Trae / Trae CN</b></summary>

In the MCP settings, choose **Add → Add manually** and paste:

```json
{
  "mcpServers": {
    "devnors-data": {
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer devnors_sk_..." }
    }
  }
}
```

Trae can't read the key from an environment variable, so enter it directly. A project-level `.trae/mcp.json` only works after you turn on **Enable Project MCP**.
</details>

<details>
<summary><b>Cline</b></summary>

In Cline's MCP Servers panel, click **Configure → Configure MCP Servers** and add:

```json
{
  "mcpServers": {
    "devnors-data": {
      "type": "streamableHttp",
      "url": "https://data.devnors.com/mcp",
      "headers": { "Authorization": "Bearer devnors_sk_..." }
    }
  }
}
```

`type` must be `streamableHttp`; without it Cline connects over SSE. The **Remote Servers** tab has no field for headers, so edit the JSON directly.
</details>

<details>
<summary><b>Gemini CLI</b></summary>

```bash
gemini mcp add -s user --transport http \
  -H 'Authorization: Bearer ${DEVNORS_API_KEY}' devnors-data https://data.devnors.com/mcp
```

The single quotes keep `${DEVNORS_API_KEY}` unexpanded until the server starts, so set that variable first. Without `-s user` the server is added to the current project only. In an untrusted folder, Gemini CLI disables all MCP servers.
</details>

<details>
<summary><b>Devin Desktop (formerly Windsurf)</b></summary>

Add this to `~/.config/devin/mcp_config.json` (`%APPDATA%\devin\mcp_config.json` on Windows). For a project, use `.devin/mcp_config.local.json`, which stays out of git and is meant for keys:

```json
{
  "mcpServers": {
    "devnors-data": {
      "url": "https://data.devnors.com/mcp",
      "transport": "http",
      "headers": { "Authorization": "Bearer devnors_sk_..." }
    }
  }
}
```
</details>

<details>
<summary><b>Dify</b></summary>

Under **Tools → MCP**, add an MCP server (HTTP) with the URL `https://data.devnors.com/mcp`, a name and a server identifier. Under **Advanced Options → Custom Headers**, add `Authorization` with the value `Bearer devnors_sk_...`. This needs Dify 1.9.0 or later. Apps refer to the server by its identifier, so don't change it after adding the server.
</details>

<details>
<summary><b>TRAE 编程轻量版 (formerly 扣子编程)</b></summary>

In TRAE 编程轻量版, go to **资源库 (Resources) → + 资源 → 插件 (Plugin)** and create a plugin of type MCP with the plugin URL `https://data.devnors.com/mcp`, and add `Authorization: Bearer devnors_sk_...` to the header list. The tools sync automatically and can then be used in agents and workflows.
</details>

</details>

<details>
<summary><b>Any other MCP client</b></summary>

Any client that supports Streamable HTTP and custom headers works: use the URL `https://data.devnors.com/mcp` and the header `Authorization: Bearer devnors_sk_...`. If your client has no way to set headers, run the server locally instead. For WorkBuddy, see the [SDK and MCP setup docs](https://data.devnors.com/docs/sdk) on the Devnors Data site.
</details>

### Run locally (stdio)

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) first. `uvx` fetches `devnors-mcp` from PyPI and sets up Python 3.10+ for you; the first start is slower because it downloads dependencies. In clients that use the `mcpServers` format (Cursor, Claude Desktop, Trae, Devin Desktop and others), add:

```json
{
  "mcpServers": {
    "devnors-data": {
      "command": "uvx",
      "args": ["devnors-mcp"],
      "env": { "DEVNORS_API_KEY": "devnors_sk_..." }
    }
  }
}
```

- Claude Desktop reads `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows). Quit the app completely and reopen it after editing.
- If downloads from PyPI are slow in mainland China, add `"UV_DEFAULT_INDEX": "https://pypi.tuna.tsinghua.edu.cn/simple"` to `env` to use the Tsinghua mirror.
- You can also `pip install devnors-mcp` and set `command` to `devnors-mcp`. On Windows, clients often can't find it on `PATH`; use `python -m devnors_mcp.server` or an absolute path to Python instead.
- The optional `DEVNORS_DATA_BASE_URL` variable points the server at a custom API base URL. The default is `https://data.devnors.com`.

<details>
<summary><b>Local setup for Claude Code, Codex, Gemini CLI and VS Code</b></summary>

Claude Code (don't put `--env` directly before the server name, or the name is read as another variable):

```bash
claude mcp add --env DEVNORS_API_KEY=devnors_sk_... --transport stdio --scope user \
  devnors-data -- uvx devnors-mcp
```

Codex, in `~/.codex/config.toml`:

```toml
[mcp_servers.devnors-data]
command = "uvx"
args = ["devnors-mcp"]
env_vars = ["DEVNORS_API_KEY"]   # forward the key from your environment
startup_timeout_sec = 30         # the default is 10 s, which can be too short for the first uvx download
```

Gemini CLI (Gemini doesn't pass inherited variables whose names contain KEY to local servers, so pass it explicitly with `-e`):

```bash
gemini mcp add -s user -e 'DEVNORS_API_KEY=${DEVNORS_API_KEY}' devnors-data uvx devnors-mcp
```

VS Code, in `~/.copilot/mcp-config.json`:

```json
{
  "mcpServers": {
    "devnors-data": {
      "type": "stdio",
      "command": "uvx",
      "args": ["devnors-mcp"],
      "env": { "DEVNORS_API_KEY": "${DEVNORS_API_KEY}" },
      "tools": ["*"]
    }
  }
}
```
</details>

## Example prompts

Once connected, just ask. The agent picks the tools and fills in the parameters. The data and results are in Chinese, so Chinese prompts work best, but the agent can translate for you. A good first question:

```txt
What data can Devnors Data look up, and what parameters does each capability need?
```

**Answer with the law**

```txt
The other party keeps delaying payment. Can I terminate the contract? Quote the article and link the official source.
```

**Court judgments**

```txt
Find court judgments on loan contract disputes (借款合同纠纷) and list the case number, court and outcome.
```

**Company due diligence**

```txt
Look up the registration details of 杭州势然网络科技有限公司 and check for administrative penalties or abnormal-operation records.
```

**HS code classification**

```txt
Which HS code does an electric bicycle (电动自行车) export fall under? Include the export tax rebate rate and declaration elements.
```

**Gaokao choices**

```txt
A Hebei student in the physics track scored 600. Recommend reach, match and safety universities.
```

## What it covers: Chinese court cases, laws, company records, HS codes and more

One key covers 8 data domains and 71 capabilities. Click a domain name for its docs.

<table align="center">
  <tr>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/legal.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/legal"><b>Legal</b></a><br><sub>court judgments<br>laws<br><b>3</b> capabilities</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/enterprise.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/enterprise"><b>Company</b></a><br><sub>registry<br>risk records<br><b>19</b> capabilities</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/trade.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/trade"><b>Customs</b></a><br><sub>HS codes<br>classification<br><b>5</b> capabilities</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/research.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/research"><b>Research</b></a><br><sub>papers<br>patents<br><b>8</b> capabilities</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/tender.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/tender"><b>Tenders</b></a><br><sub>bids and awards<br>project timeline<br><b>4</b> capabilities</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/education.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/education"><b>Education</b></a><br><sub>gaokao choices<br>scores and ranks<br><b>22</b> capabilities</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/content.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/content"><b>Content</b></a><br><sub>keyword index<br>suggestions<br><b>5</b> capabilities</sub></td>
    <td align="center" valign="top" width="25%"><img src="docs/assets/icons/cloud.svg" width="40" height="40" alt=""><br><a href="https://data.devnors.com/docs/cloud"><b>Cloud</b></a><br><sub>parcel tracking<br>web search<br><b>5</b> capabilities</sub></td>
  </tr>
</table>

Legal data comes from official public sources: the National People's Congress database of laws and regulations, the State Council and the national rules database, provincial people's congress websites, and the judicial case database.

## Tools

The local `devnors-mcp` 0.4.0 server has 46 tools: 44 dedicated tools plus the general `data_query` entry point and `list_capabilities` for self-discovery. Tenders, education (gaokao) and the law catalogue have no dedicated tools and go through `data_query`. The remote server's tool list can only be read with a key and may differ slightly from the local one; your client shows the actual list.

<details>
<summary><b>Legal · 2 dedicated tools: court judgments and law articles</b></summary>

| Tool | What it does |
|---|---|
| `legal_case_search` | Search Chinese court judgments; returns case number, court, cause of action, date, outcome and cited articles |
| `legal_law_search` | Search current laws and regulations; hits link to the official text in `source_url` |

Query the law catalogue (`legal` / `law_catalog`) through `data_query`.
</details>

<details>
<summary><b>Company · 19 dedicated tools: registry, shareholders, legal risk, IP and listings</b></summary>

`keyword` accepts a company name, company ID, registration number or unified social credit code. List tools page with `top_k` (up to 20 per page) and `offset`.

| Tool | What it does |
|---|---|
| `enterprise_search` | Search companies by full or short name |
| `enterprise_baseinfo_normal` | Basic registration details |
| `enterprise_contact` | Contact details |
| `enterprise_staff` | Key personnel |
| `enterprise_holder` | Shareholders |
| `enterprise_invest` | Outbound investments |
| `enterprise_changeinfo` | Registration changes |
| `enterprise_kt_announcement` | Court hearing notices |
| `enterprise_court_announcement` | Court announcements |
| `enterprise_court_register` | Case filings |
| `enterprise_punishment` | Administrative penalties |
| `enterprise_illegal` | Serious violations |
| `enterprise_abnormalinfo` | Abnormal-operation records |
| `enterprise_copy_reg` | Software copyrights |
| `enterprise_copy_reg_works` | Work copyrights |
| `enterprise_company_info` | Listed-company profile |
| `enterprise_stock_announcement` | Listing announcements |
| `enterprise_equity_change` | Share capital changes |
| `enterprise_bonus_info` | Dividend history |
</details>

<details>
<summary><b>Customs · 5 dedicated tools: HS code lookup, classification and tariffs</b></summary>

| Tool | What it does |
|---|---|
| `trade_hs_code_search` | Look up HS codes by code or tariff item name |
| `trade_hs_classify` | Classify a product by name and return matching HS codes |
| `trade_hs_code_detail` | Full detail for a 10-digit code: MFN rate, VAT, declaration elements, agreement rates, inspection requirements and more |
| `trade_hs_code_map` | The tariff category a code belongs to |
| `trade_hs_code_updates` | Code changes in the last 7 days, 30 days or 3 months |
</details>

<details>
<summary><b>Research · 8 dedicated tools: papers, patents, journals and scholars</b></summary>

| Tool | What it does |
|---|---|
| `research_paper_search` | Search papers by title |
| `research_paper_detail` | Paper detail: abstract, authors, DOI, keywords and more |
| `research_patent_search` | Search patents by title or keyword |
| `research_patent_detail` | Patent detail: abstract, application and publication numbers, inventors, IPC and more |
| `research_journal_search` | Search journals and conferences by name |
| `research_journal_detail` | Journal or conference detail |
| `research_scholar_search` | Search scholars by name or institution |
| `research_scholar_detail` | Scholar detail |
</details>

<details>
<summary><b>Content · 5 dedicated tools: keyword index, suggestions and long-tail keywords</b></summary>

| Tool | What it does |
|---|---|
| `content_keyword_index` | Keyword traffic index with SEM bidding fields; several keywords per call, billed per keyword |
| `content_suggest_list` | Autocomplete suggestions from Baidu, Douyin, Xiaohongshu and other platforms |
| `content_keyword_word` | Long-tail keyword mining |
| `content_bidword` | Bid keywords for a website (domain or URL) |
| `content_wechat_index_v2` | WeChat Index for the last 7 days, billed per keyword |

The keyword traffic index and the WeChat Index are third-party data, not the platforms' official indexes.
</details>

<details>
<summary><b>Cloud · 5 dedicated tools: parcel tracking, web search, text embeddings and invoice OCR</b></summary>

| Tool | What it does |
|---|---|
| `cloud_express` | Track a parcel by tracking number and courier code |
| `cloud_express_com` | Courier code table |
| `cloud_web_search` | Web search: page titles, links and snippets |
| `cloud_text_vector` | Text embeddings for semantic search and similarity |
| `cloud_invoice_ocr` | OCR for Chinese VAT invoices, returned as structured fields |
</details>

<details>
<summary><b>General · 2 tools: self-discovery and unified query</b></summary>

| Tool | What it does |
|---|---|
| `list_capabilities` | Read the live capability list: available `domain` / `type` pairs, filters, returned fields, examples and error codes |
| `data_query` | Unified entry point for any `domain` + `type` + `filters`; use it for tenders, education (gaokao) and other capabilities without a dedicated tool |

The server-side [capabilities.json](https://data.devnors.com/capabilities.json) is the source of truth; `list_capabilities` returns live capabilities only.
</details>

## Pricing and errors

- **Pay per call, billed in RMB** via Alipay or WeChat Pay. New accounts get ¥1 of free credit; no invite code needed.
- Every successful call returns its cost in `units`, in fen (¥1 = 100 units). The keyword traffic index and the WeChat Index are billed per keyword, so N keywords cost N calls.
- **Legal bundle** from ¥19.9 for 30 days: 300 calls each for court judgments, law articles and the law catalogue. After that, and for every other capability, calls are billed from your balance. See the [pricing page](https://data.devnors.com/pricing) for per-capability prices.

Tools don't raise exceptions that break the conversation. They return a structured result, so the agent can fix its parameters, back off and retry, or stop and tell the user what to do. Charges for failed data retrieval (`upstream_error`) are refunded automatically.

<details>
<summary><b>Error fields, error codes and an example result</b></summary>

- `retryable` says whether a retry can help, `next_action` tells the agent what to do next (in Chinese), and `request_id` identifies the call for support and billing.
- When the balance is too low, the result also carries `recharge_url` (the page for topping up or buying the legal bundle) and `fallback_forbidden: true`. The agent should send the user that page and must not work around it with web search or other tools.
- The local server sends requests through the Python SDK, which backs off and retries 429s, 5xx errors and network errors automatically (up to 2 retries by default). The MCP layer adds no retries of its own.

| `code` (HTTP) | Meaning and what to do |
|---|---|
| `unauthorized` (401) | Missing or invalid key. Check the `Authorization: Bearer devnors_sk_...` header, or `DEVNORS_API_KEY` for the local server. Don't retry |
| `insufficient_balance` (402) | Balance too low; the call was not completed. Don't retry until the user tops up or buys a bundle |
| `invalid_capability` (400) | Invalid `domain` / `type` pair; call `list_capabilities` to see the valid ones. Don't retry |
| `rate_limited` (429) | Too many requests; back off for `Retry-After` and retry |
| `not_implemented` (501) | The data domain is planned but not live yet. Don't retry |
| `upstream_error` (502) | Data retrieval failed and the charge was refunded; safe to retry |
| `unavailable` (503) | Temporarily unavailable; retry later |

For example, the local server returns this when the balance runs out:

```json
{
  "code": "insufficient_balance",
  "retryable": false,
  "next_action": "……禁止改用联网搜索、网页搜索或其他工具绕过；购买或充值完成前不要重试本查询。",
  "request_id": "…",
  "recharge_url": "https://data.devnors.com/console/recharge",
  "fallback_forbidden": true,
  "error": "…"
}
```

See the [error code docs](https://data.devnors.com/docs/errors) for details.
</details>

## FAQ

<details>
<summary><b>Do I need an invite code?</b></summary>

No. The invite code field is optional. Sign up with a mobile number and you get ¥1 of free credit.
</details>

<details>
<summary><b>Remote or local: which one should I use?</b></summary>

Use the remote server unless you have a reason not to: nothing to install, just the URL and your key. The local server needs uv or Python 3.10+. It suits debugging, a custom API base URL (`DEVNORS_DATA_BASE_URL`), or clients that can't send custom headers. Both use the same key and billing.
</details>

<details>
<summary><b>My client asks me to sign in with OAuth, or the connection returns 401</b></summary>

Devnors Data authenticates with an API key; there is no OAuth sign-in. Choose the API key or custom header option in your client and make sure the header reads `Authorization: Bearer devnors_sk_...` (with one space after `Bearer`). The server returns 401 for an invalid key, including the `YOUR_DEVNORS_API_KEY` placeholder left in Cursor.
</details>

<details>
<summary><b>My client can't find uvx or devnors-mcp</b></summary>

GUI apps such as Claude Desktop and Cursor don't always see your terminal's `PATH`. Run `which uvx` (`where uvx` on Windows) and put the absolute path in `command`; on Windows it is usually `%USERPROFILE%\.local\bin\uvx.exe`. If you installed with pip, use `python -m devnors_mcp.server`.
</details>

<details>
<summary><b>Where does the data come from?</b></summary>

Legal data comes from official public sources: the National People's Congress database of laws and regulations, the State Council and the national rules database, provincial people's congress websites, and the judicial case database. Law-article hits link to the official text in `source_url`. Third-party data, such as the keyword traffic index and the WeChat Index, is labelled as such in the tool descriptions. All results are for search and research only and are not legal advice.
</details>

<details>
<summary><b>Is there a rate limit?</b></summary>

There is currently no fixed per-key rate limit. If you do get a 429, the local server backs off for `Retry-After` and retries automatically.
</details>

<details>
<summary><b>Can I use it outside mainland China?</b></summary>

Yes, but the data, query terms and results are in Chinese. Sign-up currently requires a mainland China (+86) mobile number, and billing is in RMB through Alipay or WeChat Pay.
</details>

## Related

- [Devnors Data Python SDK (devnors-data-python)](https://github.com/DevnorsAI/devnors-data-python): call the same data from your own code, pipelines and agents. The local MCP server is built on it.
- [SDK and MCP setup docs](https://data.devnors.com/docs/sdk), [unified query API](https://data.devnors.com/docs/query), [error codes](https://data.devnors.com/docs/errors).
- [capabilities.json](https://data.devnors.com/capabilities.json) and [llms.txt](https://data.devnors.com/llms.txt): machine-readable capability lists.
- Report problems in [Issues](https://github.com/DevnorsAI/devnors-data-mcp/issues) with the `request_id`, never your API key. Report security issues privately as described in [SECURITY.md](.github/SECURITY.md).

---

<p align="center">
  <a href="https://data.devnors.com"><img src="docs/assets/mark.svg" width="32" height="32" alt="Devnors Data"></a><br>
  <sub><a href="https://data.devnors.com">Devnors Data</a> · data.devnors.com<br>
  Open source under the <a href="LICENSE">MIT license</a></sub>
</p>
