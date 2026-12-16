# Skills Directory

This directory contains all Claude Code skills for the web-widgets repository.

## Structure

```
.agents/skills/
├── audit-docs/               # Fix mx-docs drift for released widgets (also run by the Docs Audit workflow)
├── audit-widget/             # Audit one widget into a report (tests, perf, deps, security, smells, behaviours, docs)
├── ci-analysis/              # Explain the PR CI results for the nightly CI dashboard
├── code-review/              # PR review skill for Mendix widget conventions
├── debug-widget/             # Debug Mendix pluggable widget runtime issues
├── issue-triage/             # Validate a GitHub issue and ask for what is missing
├── openspec-apply-change/    # Implement tasks from OpenSpec change
├── openspec-archive-change/  # Archive completed OpenSpec change
├── openspec-bulk-archive-change/ # Archive multiple changes at once
├── openspec-continue-change/ # Continue OpenSpec change workflow
├── openspec-explore/         # OpenSpec explore mode
├── openspec-ff-change/       # Fast-forward OpenSpec artifact creation
├── openspec-new-change/      # Start new OpenSpec change
├── openspec-onboard/         # Guided OpenSpec onboarding
├── openspec-propose/         # Propose new change with all artifacts
├── openspec-sync-specs/      # Sync delta specs to main specs
├── openspec-verify-change/   # Verify implementation matches artifacts
├── bump-transitive/          # Surgically bump a vulnerable transitive dependency
└── write-maia-skill/         # Write a widget's .maia/SKILL.md for Studio Pro's Maia agent
```

## Usage

Skills are automatically loaded by Claude Code. Users can invoke them via slash commands:

- `/audit-docs [widget or package ...]` — Fix mx-docs pages that disagree with released widgets; the Docs Audit workflow runs it in CI
- `/audit-widget [widget]` — Audit one widget and write the report to its `AUDIT.md`
- `/code-review` — Review current PR
- `/debug-widget` — Debug widget runtime issues
- `/openspec-*` or `/opsx:*` — OpenSpec workflow commands
- `/bump-transitive` — Bump a vulnerable transitive dep to its latest safe patch per major
- `/write-maia-skill [widget]` — Write or update a widget's `.maia/SKILL.md`, checked by `pnpm check-maia`

## Skill Format

Each skill is a directory containing:

- `SKILL.md` — Main skill definition (required)
- Additional supporting documents (optional)

## Migration History

**2026-05-26**: Centralized all skills from `.claude/skills/`, `.pi/skills/`, and `.github/skills/` into `.agents/skills/` to establish a single source of truth.
