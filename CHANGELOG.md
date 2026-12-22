# Changelog

All notable changes to `devnors-mcp`, the Devnors Data MCP Server, are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Dates are commit dates (UTC+8).

Only two versions are on [PyPI](https://pypi.org/project/devnors-mcp/#history). Both were built outside this repository, so their PyPI descriptions and project links differ from this repository's README and `pyproject.toml`:

- 0.1.0, uploaded 2026-07-21, before this repository existed. It had four tools (`legal_case_search`, `legal_law_search`, `data_query` and `list_capabilities`), not the 15 listed under [0.1.0](#010---2026-07-24) below.
- 0.4.0, uploaded 2026-12-16. Its server code is the same as this repository's 0.4.0.

Versions 0.2.0 to 0.3.2 were version bumps in this repository that were never uploaded.

Platform-side changes, such as new data domains or retired capabilities, are listed in the [Devnors Data changelog](https://data.devnors.com/changelog).

## [Unreleased]

Packaging, documentation and repository metadata only. No server code changes; the version stays 0.4.0.

**Not yet on PyPI.** The PyPI page for 0.4.0 still shows the old README, summary and project links. PyPI never accepts a second upload of the same version, so these changes reach PyPI with the next release (0.4.1), which `.github/workflows/publish.yml` publishes from this repository.

### Added

- `server.json` for the [official MCP Registry](https://registry.modelcontextprotocol.io/), under the name `io.github.DevnorsAI/devnors-data`. It lists the remote server (`https://data.devnors.com/mcp`, Streamable HTTP, API key sent as `Authorization: Bearer …`) and the `devnors-mcp` PyPI package (stdio, run with `uvx`, API key in `DEVNORS_API_KEY`).
- The line `<!-- mcp-name: io.github.DevnorsAI/devnors-data -->` in `README.md`. The registry looks for it in the PyPI description to confirm that `devnors-mcp` belongs to this server, so the package entry can be published from 0.4.1 on.
- `glama.json`, which names the maintainers of the [Glama](https://glama.ai/mcp/servers) listing.
- `CHANGELOG.md` (this file), reconstructed from the git history and the PyPI release history.
- GitHub Actions CI. It runs the test suite on Python 3.10 to 3.13. A build job prepares the PyPI README, checks `server.json` and `glama.json`, builds the sdist and wheel, runs `twine check --strict` and imports the server from the installed wheel.
- A publish workflow for `v*` tags. It checks that the tag, `__version__` and `server.json` agree, uploads to PyPI with trusted publishing (no stored token), then publishes `server.json` to the MCP Registry with GitHub OIDC.
- `scripts/pypi_readme.py`, which rewrites relative image and link paths in `README.md` to absolute GitHub URLs before a build, because PyPI does not resolve relative paths.
- `scripts/check_registry_metadata.py`, which checks `server.json` against its JSON schema, the package version and the README, and checks `glama.json`.
- GitHub issue forms in English and Chinese: bug reports (with the MCP client, the transport and the server version) and feature requests, plus links to the docs, the console and the Python SDK repository.
- `.github/SECURITY.md`: how to report vulnerabilities privately and how to keep API keys out of shared MCP client configs.
- README images in `docs/assets/`: an animated chat demo in Chinese (`demo.svg`) and English (`demo-en.svg`) in which `legal_law_search` returns Civil Code articles 562 to 566 (their published opening words), a connection diagram in each language, the brand mark, the 8 data-domain icons and a GitHub social preview. `docs/assets/src/export.mjs` regenerates them; every SVG has its text converted to paths and stays under 500 KB.

### Changed

- Rewrote the README. `README.md` is now Simplified Chinese and is also the PyPI page. The English README moved to `README.en.md`, and `README.zh-CN.md` was removed.
- Package metadata: a one-line Chinese and English PyPI summary in place of the keyword list, 25 keywords, trove classifiers (Beta, Python 3.10 to 3.13, Chinese and English, AI), and `Changelog`, `Python SDK` and `Pricing` project links. `Documentation` points to the usage guide instead of `/docs`, which lands on the platform changelog.
- The license is declared as the SPDX expression `MIT` (PEP 639), and the build requires `setuptools>=77`.

## [0.4.0] - 2026-12-16

### Added

- Five customs tools for HS codes (海关编码): `trade_hs_code_search` (by code or tariff name), `trade_hs_code_detail` (tariff rates and declaration elements), `trade_hs_classify` (classification by product name), `trade_hs_code_map` (category lookup) and `trade_hs_code_updates` (update records).
- `cloud_text_vector` (text embedding vectors).

### Changed

- The enterprise tools now match the platform's current 19 enterprise types: `enterprise_search`, `enterprise_baseinfo_normal`, `enterprise_contact`, `enterprise_staff`, `enterprise_holder`, `enterprise_invest`, `enterprise_changeinfo`, `enterprise_kt_announcement`, `enterprise_court_announcement`, `enterprise_court_register`, `enterprise_punishment`, `enterprise_illegal`, `enterprise_abnormalinfo`, `enterprise_copy_reg`, `enterprise_copy_reg_works`, `enterprise_company_info`, `enterprise_stock_announcement`, `enterprise_equity_change` and `enterprise_bonus_info`. The server now has 46 tools.
- The `insufficient_balance` message also describes the legal bundle that can be bought on the recharge page.
- `mcp` is pinned to `>=1.0.0,<2`. mcp 2.x no longer ships `mcp.server.fastmcp`, so a fresh install resolved to 2.x and failed on import.

### Removed

- The 27 enterprise tools added in 0.3.0, such as `enterprise_company_detail_v2`, `enterprise_annual_report_list` and `enterprise_breach_of_trust`. Their types are no longer in the platform's capability list.

## [0.3.2] - 2026-09-15

### Added

- `content_bidword`: bid keywords for a website domain or URL (`top_k` defaults to 100).
- `insufficient_balance` errors include `recharge_url`, the console's recharge page.

### Changed

- `insufficient_balance` errors are marked `retryable: false` and `fallback_forbidden: true`. `next_action` tells the agent to send the user to the recharge page, not to work around the error with web search or other tools, and not to retry until the account is topped up.

### Removed

- `content_hot_rank` (Weibo and Douyin hot-search snapshots), which the platform retired.

## [0.3.1] - 2026-08-13

### Changed

- `list_capabilities` returns only capabilities whose status is `live`.
- Requires `devnors-data>=0.1.3`.

### Removed

- The tools marked deprecated in 0.3.0: `content_wechat_index` (use `content_wechat_index_v2`), `enterprise_company_detail`, `enterprise_annual_report`, `enterprise_tax_invoice`, `enterprise_shixin_check` and `enterprise_zhixing_check`.

## [0.3.0] - 2026-08-13

### Added

- 27 enterprise tools for registration details, annual reports, shareholders, key persons, branches, registration changes, tax records, court records, enforcement and dishonest-debtor lists, and listed companies (for example `enterprise_company_detail_v2` and `enterprise_annual_report_list`).
- Content tools: `content_suggest_list` (autocomplete keywords from several platforms), `content_keyword_word` (long-tail keywords) and `content_wechat_index_v2` (WeChat Index time series, billed per keyword).
- Cloud tools: `cloud_web_search` and `cloud_invoice_ocr`.

### Changed

- Requires `devnors-data>=0.1.2`.

### Deprecated

- `content_wechat_index`, `enterprise_company_detail`, `enterprise_annual_report`, `enterprise_tax_invoice`, `enterprise_shixin_check` and `enterprise_zhixing_check`, in favour of the new tools.

### Removed

- `content_keyword_expand`, split into `content_suggest_list` and `content_keyword_word`.

## [0.2.0] - 2026-07-27

### Added

- Eight research tools: `research_paper_search`, `research_paper_detail`, `research_patent_search`, `research_patent_detail`, `research_journal_search`, `research_journal_detail`, `research_scholar_search` and `research_scholar_detail`.

## [0.1.0] - 2026-07-24

### Added

- First version in this repository: a FastMCP stdio server, started with the `devnors-mcp` command, that calls the Devnors Data API through the `devnors-data` SDK. It reads the API key from `DEVNORS_API_KEY` and an optional base URL from `DEVNORS_DATA_BASE_URL`.
- 15 tools: `list_capabilities` (reads the platform's `capabilities.json`), `data_query` (any domain and type), two legal tools, five enterprise tools, four content tools and two express-tracking tools.
- Errors are returned as results with `code`, `retryable`, `next_action` and `request_id`, so an agent can correct its call instead of failing.
- English and Chinese READMEs.

[Unreleased]: https://github.com/DevnorsAI/devnors-data-mcp/compare/fc1d8ff34f1ba4def0d04b68ce46189bd17e9998...main
[0.4.0]: https://github.com/DevnorsAI/devnors-data-mcp/commit/fc1d8ff34f1ba4def0d04b68ce46189bd17e9998
[0.3.2]: https://github.com/DevnorsAI/devnors-data-mcp/commit/71c8568b0cd2eabc692d641ddd95e8371f601188
[0.3.1]: https://github.com/DevnorsAI/devnors-data-mcp/commit/165fc556b1a39f8e47bd861d0de58d0a35b557db
[0.3.0]: https://github.com/DevnorsAI/devnors-data-mcp/commit/8d255b055902882883e91cee728a22545845c632
[0.2.0]: https://github.com/DevnorsAI/devnors-data-mcp/commit/f488b50c17ef2fad9780241698392b2fc62f1be5
[0.1.0]: https://github.com/DevnorsAI/devnors-data-mcp/commit/2f6bc72dac7a07aca481a34ef17ad59476c90622
