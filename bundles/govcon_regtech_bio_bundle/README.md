# Procurement and regulatory watch

Separate open opportunities from historical awards and regulatory notices in a weekly sourcing brief.

## Example · `search_federal_awards`

Selected fields from a local run with synthetic test data. Values are for checking the response format only.

```json
{
  "award_group": "contracts",
  "period": {
    "start_date": "2023-03-02",
    "end_date": "2024-02-29"
  },
  "results": []
}
```

## What $5 in Apify free credit covers

December 2026 Store comparison scenarios and earlier KData proposals. Check the live price and available credit before use. Each estimate rounds down and assumes one billable unit per call, excluding starts, retries and platform costs. A dash means no separate start rate was specified.

| Scenario or proposed server | USD per call | Calls for $5 | Start (USD) |
|---|---:|---:|---:|
| Store scenario · low | $0.002 | 2,500 | — |
| Store scenario · high | $0.005 | 1,000 | — |
| us-federal-register | $0.015 | 333 | 0.0005 |
| usaspending-govcon | $0.010 | 500 | — |
| eu-ted-procurement | $0.010 | 500 | — |
| clinicaltrials-fda | $0.015 | 333 | — |
| nhtsa-vehicle-safety | $0.008 | 625 | — |

One call to each of the 5 servers at proposed rates costs $0.058. That allows **86 complete rounds** under these assumptions. A prompt can trigger several calls.

## Connect in Claude Code

Set APIFY_TOKEN in the environment that launches Claude Code. Choose one method. Copy the supplied .mcp.json into a project without an existing configuration, or merge its mcpServers entries. Alternatively, run this single line in Bash or Zsh. Single quotes keep the variable reference in the configuration. Restart Claude Code and check /mcp.

```sh
claude mcp add us-federal-register-mcp-server https://kdata-works--us-federal-register-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add usaspending-govcon-mcp-server https://kdata-works--usaspending-govcon-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add eu-ted-procurement-mcp-server https://kdata-works--eu-ted-procurement-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add clinicaltrials-fda-mcp-server https://kdata-works--clinicaltrials-fda-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}' && claude mcp add nhtsa-vehicle-safety-mcp-server https://kdata-works--nhtsa-vehicle-safety-mcp-server.apify.actor/mcp -t http --header 'Authorization: Bearer ${APIFY_TOKEN}'
```

## Limited permissions

- [ ] Verify each Actor is available and review its Limited permissions request before granting access.
- [ ] Use a scoped token for the selected Actors. Keep credentials out of files and prompts.
- [ ] Decline unrelated storage access or broader permissions. Review each tool request before accepting it.
- [ ] Check usage after one lookup and set a spending limit before batch work.

## Try three prompts

1. Compare US federal awards for hospital equipment over the past year with open EU TED tenders. Show buyer, currency and date. Keep awarded amounts separate from estimates.
2. Find Federal Register notices on medical device labeling and recent FDA recalls for infusion pumps. Split comment deadlines from recall dates and include record IDs.
3. For a municipal fleet review, list NHTSA recalls for the 2022 Ford Transit and relevant federal safety notices. Separate model-specific recalls from proposed rules.
