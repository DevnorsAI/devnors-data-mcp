#!/usr/bin/env python3
"""Check server.json (official MCP Registry) and glama.json before a build or release.

    python scripts/check_registry_metadata.py [--tag v0.4.1] [--readme README.md] [--schema PATH_OR_URL]

server.json must:

- carry the package version: its ``version`` and the ``devnors-mcp`` package
  ``version`` both equal ``devnors_mcp.__version__`` (and ``--tag`` minus its ``v``);
- keep ``description`` within the registry's 100-character limit;
- match the README: the registry verifies the PyPI package by looking for
  ``mcp-name: <name>`` in its README, which becomes the PyPI description;
- validate against its ``$schema`` (needs the ``jsonschema`` package) and use only
  keys the schema defines. The registry drops unknown keys, such as ``is_secret``
  for ``isSecret``, without an error.

glama.json must list at least one maintainer (GitHub usernames).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.request
from pathlib import Path
from typing import Any, Iterator

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = "devnors-mcp"
VERSION_FILE = ROOT / "devnors_mcp" / "__init__.py"
DESCRIPTION_MAX = 100

errors: list[str] = []


def fail(path: str, message: str) -> None:
    errors.append(f"{path}: {message}")


def package_version() -> str:
    m = re.search(r'^__version__ = "([^"]+)"', VERSION_FILE.read_text(encoding="utf-8"), re.M)
    if not m:
        raise SystemExit(f"error: no __version__ in {VERSION_FILE}")
    return m.group(1)


def load_schema(ref: str) -> dict[str, Any]:
    if re.match(r"^https?://", ref):
        with urllib.request.urlopen(ref, timeout=30) as resp:  # noqa: S310 (fixed https URL)
            return json.load(resp)
    return json.loads(Path(ref).read_text(encoding="utf-8"))


def schema_keys(node: Any, acc: set[str]) -> set[str]:
    if isinstance(node, dict):
        if isinstance(node.get("properties"), dict):
            acc.update(node["properties"])
        for value in node.values():
            schema_keys(value, acc)
    elif isinstance(node, list):
        for value in node:
            schema_keys(value, acc)
    return acc


def doc_keys(node: Any, path: str = "") -> Iterator[tuple[str, str]]:
    if isinstance(node, dict):
        for key, value in node.items():
            # Keys of a "variables" map are names chosen by the author, not schema fields.
            if not path.endswith("/variables"):
                yield path, key
            yield from doc_keys(value, f"{path}/{key}")
    elif isinstance(node, list):
        for i, value in enumerate(node):
            yield from doc_keys(value, f"{path}/{i}")


def check_server(args: argparse.Namespace, version: str) -> None:
    path = "server.json"
    server = json.loads((ROOT / path).read_text(encoding="utf-8"))
    name = server.get("name", "")

    if server.get("version") != version:
        fail(path, f'"version" is {server.get("version")!r}; devnors_mcp.__version__ is {version!r}')
    pypi = [p for p in server.get("packages", []) if p.get("identifier") == PACKAGE]
    if not pypi:
        fail(path, f"no package entry for {PACKAGE}")
    for pkg in pypi:
        if pkg.get("version") != version:
            fail(path, f'{PACKAGE} "version" is {pkg.get("version")!r}; devnors_mcp.__version__ is {version!r}')
    if args.tag and args.tag != f"v{version}":
        fail(path, f"tag {args.tag} does not match devnors_mcp.__version__ {version}")

    description = server.get("description", "")
    if len(description) > DESCRIPTION_MAX:
        fail(path, f'"description" has {len(description)} characters (max {DESCRIPTION_MAX})')

    readme = (ROOT / args.readme).read_text(encoding="utf-8")
    # The registry wants the token followed by whitespace, a tag, "-->" or the end of the text.
    if not re.search(rf"mcp-name: {re.escape(name)}(?=\s|<|-->|$)", readme):
        fail(args.readme, f"missing the line <!-- mcp-name: {name} --> (the MCP Registry needs it on PyPI)")

    try:
        import jsonschema
    except ImportError:
        if args.schema:
            raise SystemExit("error: --schema needs the jsonschema package (pip install jsonschema)")
        print("warning: jsonschema is not installed; skipped the schema check", file=sys.stderr)
        return
    schema = load_schema(args.schema or server["$schema"])
    validator_cls = jsonschema.validators.validator_for(schema)
    validator = validator_cls(schema, format_checker=validator_cls.FORMAT_CHECKER)
    for err in sorted(validator.iter_errors(server), key=lambda e: list(e.absolute_path)):
        where = "/".join(str(p) for p in err.absolute_path) or "(root)"
        message = err.message if len(err.message) <= 200 else err.message[:200] + "…"
        fail(path, f"schema: {where}: {message}")
    known = schema_keys(schema, {"$schema"})
    for where, key in doc_keys(server):
        if key not in known:
            fail(path, f"unknown key {key!r} at {where or '/'} (the registry would drop it)")


def check_glama() -> None:
    path = "glama.json"
    glama = json.loads((ROOT / path).read_text(encoding="utf-8"))
    maintainers = glama.get("maintainers")
    if not maintainers or not all(isinstance(m, str) and m for m in maintainers):
        fail(path, '"maintainers" must list at least one GitHub username')
    elif len(set(maintainers)) != len(maintainers):
        fail(path, '"maintainers" has duplicates')


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--tag", help="release tag, such as v0.4.1")
    p.add_argument("--readme", default="README.md", help="README that becomes the PyPI description")
    p.add_argument("--schema", help="schema path or URL (default: the $schema in server.json)")
    args = p.parse_args(argv)

    version = package_version()
    check_server(args, version)
    check_glama()

    if errors:
        annotate = os.environ.get("GITHUB_ACTIONS") == "true"
        for e in errors:
            print(f"::error::{e}" if annotate else f"error: {e}", file=sys.stderr)
        return 1
    print(f"server.json and glama.json OK for {PACKAGE} {version}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
