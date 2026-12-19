# Dependency release review

Prepare a change record for a dependency update with package metadata, published advisories and domain ownership checks.

## Example · `get_npm_package_info`

Selected fields from a local run with synthetic test data. Values are for checking the response format only.

```json
{
  "package": "@types/node",
  "version": "1",
  "license": "MIT",
  "weekly_downloads": 524,
  "dependency_count": 36
}
```

## What $5 in Apify free credit covers

December 2026 Store comparison scenarios and earlier KData proposals. Check the live price and available credit before use. Each estimate rounds down and assumes one billable unit per call, excluding starts, retries and platform costs. A dash means no separate start rate was specified.

| Scenario or proposed server | USD per call | Calls for $5 | Start (USD) |
|---|---:|---:|---:|
| Store scenario · low | $0.002 | 2,500 | — |
| Store scenario · high | $0.005 | 1,000 | — |
| cve-osv-security | $0.010 | 500 | 0.0005 |
| package-registry-deps | $0.010 | 500 | — |
| dns-rdap-domain-intel | $0.010 | 500 | — |

One call to each of the 3 servers at proposed rates costs $0.030. That allows **166 complete rounds** under these assumptions. A prompt can trigger several calls.

## Connect in Claude Code

Set APIFY_TOKEN in the environment that launches Claude Code. Choose one method. Copy the supplied .mcp.json into a project without an existing configuration, or merge its mcpServers entries. Alternatively, run this single line in Bash or Zsh. Single quotes keep the variable reference in the configuration. Restart Claude Code and check /mcp.

```sh
claude mcp add cve-osv-security-mcp-server https://kdata-works--cve-osv-security-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add package-registry-deps-mcp-server https://kdata-works--package-registry-deps-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add dns-rdap-domain-intel-mcp-server https://kdata-works--dns-rdap-domain-intel-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}'
```

## Limited permissions

- [ ] Verify each Actor is available and review its Limited permissions request before granting access.
- [ ] Use a scoped token for the selected Actors. Keep credentials out of files and prompts.
- [ ] Decline unrelated storage access or broader permissions. Review each tool request before accepting it.
- [ ] Check usage after one lookup and set a spending limit before batch work.

## Try three prompts

1. Review the versions in my approved dependency list against OSV. Join package license and release metadata. Mark missing coverage separately from zero advisories.
2. For the advisory IDs in our patch ticket, summarize published fixed versions and CISA KEV status. Separate confirmed matches from ambiguous names.
3. For our own release notification domain, summarize SPF and DMARC records and the RDAP expiry date. List missing fields for the domain owner.
