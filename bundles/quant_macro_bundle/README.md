# Bank earnings and macro context

Put a bank filing beside its regulatory figures, then check the rates and liquidity backdrop.

## Example · `get_bank_profile`

Selected fields from a local run with synthetic test data. Values are for checking the response format only.

```json
{
  "bank": {
    "CERT": 628,
    "ACTIVE": 0,
    "NAMEHCR": "A",
    "OFFICES": 9
  }
}
```

## What $5 in Apify free credit covers

December 2026 Store comparison scenarios and earlier KData proposals. Check the live price and available credit before use. Each estimate rounds down and assumes one billable unit per call, excluding starts, retries and platform costs. A dash means no separate start rate was specified.

| Scenario or proposed server | USD per call | Calls for $5 | Start (USD) |
|---|---:|---:|---:|
| Store scenario · low | $0.002 | 2,500 | — |
| Store scenario · high | $0.005 | 1,000 | — |
| sec-edgar | $0.010 | 500 | — |
| us-treasury-macro-fx | $0.010 | 500 | 0.0005 |
| fdic-bank-risk | $0.010 | 500 | — |
| defillama-crypto-tvl-yields | $0.010 | 500 | 0.0005 |

One call to each of the 4 servers at proposed rates costs $0.040. That allows **125 complete rounds** under these assumptions. A prompt can trigger several calls.

## Connect in Claude Code

Set APIFY_TOKEN in the environment that launches Claude Code. Choose one method. Copy the supplied .mcp.json into a project without an existing configuration, or merge its mcpServers entries. Alternatively, run this single line in Bash or Zsh. Single quotes keep the variable reference in the configuration. Restart Claude Code and check /mcp.

```sh
claude mcp add sec-edgar-mcp-server https://kdata-works--sec-edgar-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add us-treasury-macro-fx-mcp-server https://kdata-works--us-treasury-macro-fx-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add fdic-bank-risk-mcp-server https://kdata-works--fdic-bank-risk-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add defillama-crypto-tvl-yields-mcp-server https://kdata-works--defillama-crypto-tvl-yields-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}'
```

## Limited permissions

- [ ] Verify each Actor is available and review its Limited permissions request before granting access.
- [ ] Use a scoped token for the selected Actors. Keep credentials out of files and prompts.
- [ ] Decline unrelated storage access or broader permissions. Review each tool request before accepting it.
- [ ] Check usage after one lookup and set a spending limit before batch work.

## Try three prompts

1. Find the latest JPMorgan Chase 10-Q and the FDIC profile of its main US bank. Show the filing date, legal names and identifiers. Flag any difference in reporting entity.
2. Compare the last two available quarters of FDIC deposits with Treasury interest rates. Keep the original units and list the dates you matched.
3. Build a liquidity snapshot with Ethereum TVL, stablecoin totals and EUR/USD. Label timestamps and flag stale observations before comparing them.
