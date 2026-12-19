# KData Works · Remote MCP servers

Choose a question, then open the server name for its tool list and client configuration.
Each server uses Streamable HTTP on Apify Standby. Bring your own Apify account and token.
This repository contains connection instructions, not the Actor source.

## Portfolio and proposed pay-per-event rates

Single-tenant means calls run in your Apify account. Check the live Store price before use.
Figures below are USD proposals. A dash means no separate start price was specified.
Platform costs may apply. Only the platform handles automatic starts.

| Server | What you can ask | USD / tool-call unit | USD / automatic start |
|---|---|---:|---:|
| [SEC EDGAR MCP Server](#sec-edgar-mcp-server) | 6 tools. Search SEC filings, trace Form 4 disclosures and compare US-GAAP financials. | 0.010 | — |
| [CVE & OSV Security MCP Server](#cve-osv-security-mcp-server) | 6 tools. Review CVEs, known exploitation and package advisories for up to 25 dependencies. | 0.010 | 0.0005 |
| [ClinicalTrials.gov & FDA MCP Server](#clinicaltrials-fda-mcp-server) | 6 tools. Find trials, drug labels, adverse event reports, recalls and FDA 510(k) decisions. | 0.015 | — |
| [US Treasury & FX MCP Server](#us-treasury-macro-fx-mcp-server) | 6 tools. Track US debt, auctions, interest rates, budget balances and ECB exchange rates. | 0.010 | 0.0005 |
| [DeFiLlama Crypto MCP Server](#defillama-crypto-tvl-yields-mcp-server) | 6 tools. Compare DeFi TVL, stablecoins, protocol fees, DEX volume and token prices. | 0.010 | 0.0005 |
| [US Federal Register MCP Server](#us-federal-register-mcp-server) | 6 tools. Find US rules, comment deadlines, executive orders and public inspection filings. | 0.015 | 0.0005 |
| [Package Registry & Dependencies MCP Server](#package-registry-deps-mcp-server) | 6 tools. Compare packages, dependencies, downloads, licenses and OpenSSF Scorecards. | 0.010 | — |
| [DNS & RDAP Domain Intelligence MCP Server](#dns-rdap-domain-intel-mcp-server) | 6 tools. Review DNS records, mail policy and domain, IP or ASN registration data. | 0.010 | — |
| [FDIC Bank Risk MCP Server](#fdic-bank-risk-mcp-server) | 6 tools. Compare US bank Call Reports, branch networks and failure records. | 0.010 | — |
| [NHTSA Vehicle Safety MCP Server](#nhtsa-vehicle-safety-mcp-server) | 6 tools. Decode VINs and compare vehicle recalls, consumer complaints and NCAP ratings. | 0.008 | — |
| [EU TED Procurement MCP Server](#eu-ted-procurement-mcp-server) | 6 tools. Find EU tenders and awards by buyer, country or CPV code and summarize activity. | 0.010 | — |
| [USAspending GovCon MCP Server](#usaspending-govcon-mcp-server) | 6 tools. Find federal awards, contractors and agency budgets. Rank spending by industry or state. | 0.010 | — |

One successful lookup normally uses one `tool-call` unit, including valid empty results.
SEC `compare_companies` uses two units ($0.020). Input errors and failed upstream
lookups do not incur tool events. Some partial results with warnings can count as success.

## Connect one server

Copy a single block below. If you already have `mcpServers`, merge only the named entry.
Use your own [Apify token](https://console.apify.com/settings/integrations).
Keep tokens out of shared files, prompts, URLs and version control.

- **Claude Desktop** · Install Node.js with npx. In your private `claude_desktop_config.json`,
  replace the placeholder locally and restart. This uses the third-party mcp-remote bridge
  to reach the HTTP server. Review the package before running it.
- **Cursor** · Set `APIFY_TOKEN` in Cursor's environment and use `~/.cursor/mcp.json`.
- **Claude Code** · Export `APIFY_TOKEN` before launching and use project `.mcp.json`.

Confirm six tools appear before making a billable call.

## Coverage and limitations

Sources are linked per server. These independent services have no agency endorsement.
Records may lag, omit fields or change. Verify filings, deadlines, recalls and advisories
with their publishers. Adverse reports do not establish causation. A model-level recall
does not determine whether a specific vehicle needs repair. Respect source terms and privacy.
Results are informational and do not constitute medical, legal, financial or safety advice.

## sec-edgar-mcp-server

[SEC EDGAR](https://www.sec.gov/edgar/search/)

`https://kdata-works--sec-edgar-mcp-server.apify.actor/mcp`

`resolve_company`, `get_company_filings`, `get_financial_facts`, `search_filings_fulltext`, `get_insider_filings`, `compare_companies`

**Claude Desktop**

```json
{
  "mcpServers": {
    "sec-edgar-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--sec-edgar-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "sec-edgar-mcp-server": {
      "url": "https://kdata-works--sec-edgar-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "sec-edgar-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--sec-edgar-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## cve-osv-security-mcp-server

[OSV](https://osv.dev/), [NVD](https://nvd.nist.gov/), [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)

`https://kdata-works--cve-osv-security-mcp-server.apify.actor/mcp`

`check_package_vulnerabilities`, `get_vulnerability_details`, `search_cves`, `search_cisa_kev`, `get_recent_cisa_kev`, `audit_dependencies_batch`

**Claude Desktop**

```json
{
  "mcpServers": {
    "cve-osv-security-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--cve-osv-security-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "cve-osv-security-mcp-server": {
      "url": "https://kdata-works--cve-osv-security-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "cve-osv-security-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--cve-osv-security-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## clinicaltrials-fda-mcp-server

[ClinicalTrials.gov](https://clinicaltrials.gov/), [openFDA](https://open.fda.gov/)

`https://kdata-works--clinicaltrials-fda-mcp-server.apify.actor/mcp`

`search_clinical_trials`, `get_trial_details`, `search_fda_drug_labels`, `get_fda_adverse_events`, `search_fda_recalls`, `search_fda_510k_devices`

**Claude Desktop**

```json
{
  "mcpServers": {
    "clinicaltrials-fda-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--clinicaltrials-fda-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "clinicaltrials-fda-mcp-server": {
      "url": "https://kdata-works--clinicaltrials-fda-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "clinicaltrials-fda-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--clinicaltrials-fda-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## us-treasury-macro-fx-mcp-server

[Fiscal Data](https://fiscaldata.treasury.gov/), [ECB](https://data.ecb.europa.eu/)

`https://kdata-works--us-treasury-macro-fx-mcp-server.apify.actor/mcp`

`get_us_national_debt`, `get_treasury_interest_rates`, `get_treasury_auctions`, `get_federal_budget_summary`, `get_fx_rates`, `get_fx_timeseries`

**Claude Desktop**

```json
{
  "mcpServers": {
    "us-treasury-macro-fx-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--us-treasury-macro-fx-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "us-treasury-macro-fx-mcp-server": {
      "url": "https://kdata-works--us-treasury-macro-fx-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "us-treasury-macro-fx-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--us-treasury-macro-fx-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## defillama-crypto-tvl-yields-mcp-server

[DefiLlama](https://defillama.com/)

`https://kdata-works--defillama-crypto-tvl-yields-mcp-server.apify.actor/mcp`

`get_chain_tvl_rankings`, `search_protocols`, `get_protocol_tvl`, `get_stablecoin_overview`, `get_protocol_fees_and_dex_volume`, `get_token_prices`

**Claude Desktop**

```json
{
  "mcpServers": {
    "defillama-crypto-tvl-yields-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--defillama-crypto-tvl-yields-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "defillama-crypto-tvl-yields-mcp-server": {
      "url": "https://kdata-works--defillama-crypto-tvl-yields-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "defillama-crypto-tvl-yields-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--defillama-crypto-tvl-yields-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## us-federal-register-mcp-server

[Federal Register](https://www.federalregister.gov/)

`https://kdata-works--us-federal-register-mcp-server.apify.actor/mcp`

`search_federal_documents`, `get_document_detail`, `get_executive_orders`, `get_open_comment_rules`, `search_agencies`, `get_public_inspection_today`

**Claude Desktop**

```json
{
  "mcpServers": {
    "us-federal-register-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--us-federal-register-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "us-federal-register-mcp-server": {
      "url": "https://kdata-works--us-federal-register-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "us-federal-register-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--us-federal-register-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## package-registry-deps-mcp-server

[npm](https://www.npmjs.com/), [PyPI](https://pypi.org/), [crates.io](https://crates.io/), [deps.dev](https://deps.dev/), [OpenSSF](https://scorecard.dev/)

`https://kdata-works--package-registry-deps-mcp-server.apify.actor/mcp`

`get_npm_package_info`, `get_pypi_package_info`, `get_crate_info`, `get_package_versions_depsdev`, `get_openssf_scorecard`, `compare_packages`

**Claude Desktop**

```json
{
  "mcpServers": {
    "package-registry-deps-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--package-registry-deps-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "package-registry-deps-mcp-server": {
      "url": "https://kdata-works--package-registry-deps-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "package-registry-deps-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--package-registry-deps-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## dns-rdap-domain-intel-mcp-server

[Google Public DNS](https://developers.google.com/speed/public-dns), [RDAP](https://rdap.org/)

`https://kdata-works--dns-rdap-domain-intel-mcp-server.apify.actor/mcp`

`lookup_dns_records`, `lookup_domain_rdap`, `audit_email_security`, `lookup_ip_rdap`, `lookup_asn_rdap`, `compare_domains_posture`

**Claude Desktop**

```json
{
  "mcpServers": {
    "dns-rdap-domain-intel-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--dns-rdap-domain-intel-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "dns-rdap-domain-intel-mcp-server": {
      "url": "https://kdata-works--dns-rdap-domain-intel-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "dns-rdap-domain-intel-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--dns-rdap-domain-intel-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## fdic-bank-risk-mcp-server

[FDIC BankFind](https://banks.data.fdic.gov/)

`https://kdata-works--fdic-bank-risk-mcp-server.apify.actor/mcp`

`search_banks`, `get_bank_profile`, `get_bank_financials`, `compare_banks`, `search_bank_failures`, `get_bank_branches`

**Claude Desktop**

```json
{
  "mcpServers": {
    "fdic-bank-risk-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--fdic-bank-risk-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "fdic-bank-risk-mcp-server": {
      "url": "https://kdata-works--fdic-bank-risk-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "fdic-bank-risk-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--fdic-bank-risk-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## nhtsa-vehicle-safety-mcp-server

[NHTSA](https://www.nhtsa.gov/), [vPIC](https://vpic.nhtsa.dot.gov/)

`https://kdata-works--nhtsa-vehicle-safety-mcp-server.apify.actor/mcp`

`decode_vin`, `get_vehicle_recalls`, `get_vehicle_complaints`, `get_safety_ratings`, `audit_vin_safety`, `compare_vehicles_safety`

**Claude Desktop**

```json
{
  "mcpServers": {
    "nhtsa-vehicle-safety-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--nhtsa-vehicle-safety-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "nhtsa-vehicle-safety-mcp-server": {
      "url": "https://kdata-works--nhtsa-vehicle-safety-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "nhtsa-vehicle-safety-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--nhtsa-vehicle-safety-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## eu-ted-procurement-mcp-server

[TED](https://ted.europa.eu/), Publications Office of the European Union. We select fields, normalize dates and language, and aggregate counts. SIMAP editorial content uses [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). For notices, see the [TED legal notice](https://ted.europa.eu/en/legal-notice).

`https://kdata-works--eu-ted-procurement-mcp-server.apify.actor/mcp`

`search_eu_tenders`, `get_tender_notice`, `search_contract_awards`, `search_tenders_by_buyer`, `get_open_tenders_by_cpv`, `summarize_eu_procurement_market`

**Claude Desktop**

```json
{
  "mcpServers": {
    "eu-ted-procurement-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--eu-ted-procurement-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "eu-ted-procurement-mcp-server": {
      "url": "https://kdata-works--eu-ted-procurement-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "eu-ted-procurement-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--eu-ted-procurement-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```


## usaspending-govcon-mcp-server

[USAspending API v2](https://api.usaspending.gov/docs/endpoints). Agency reports may lag. Recipient totals can overlap across parent and child entities.

`https://kdata-works--usaspending-govcon-mcp-server.apify.actor/mcp`

`search_federal_awards`, `get_award_detail`, `search_federal_contractors`, `get_agency_budgets`, `get_spending_by_naics`, `get_spending_by_state`

**Claude Desktop**

```json
{
  "mcpServers": {
    "usaspending-govcon-mcp-server": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://kdata-works--usaspending-govcon-mcp-server.apify.actor/mcp",
        "--transport",
        "http-only",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer <YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

**Cursor**

```json
{
  "mcpServers": {
    "usaspending-govcon-mcp-server": {
      "url": "https://kdata-works--usaspending-govcon-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${env:APIFY_TOKEN}"
      }
    }
  }
}
```

**Claude Code**

```json
{
  "mcpServers": {
    "usaspending-govcon-mcp-server": {
      "type": "http",
      "url": "https://kdata-works--usaspending-govcon-mcp-server.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```

