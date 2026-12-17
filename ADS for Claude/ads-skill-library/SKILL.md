---
name: ads-skill-library
description: "Accenture Design System (ADS) skill library. Use for every request to build, generate or review UI in ADS: pages, prototypes, components, charts, dashboards, Gen AI and chat interfaces. Also use for any question about ADS tokens, components, brand, writing style or accessibility rules."
---

# ADS Skill Library

This folder is the whole Accenture Design System (ADS) skill library. This file is its
front door: it doesn't hold any rules itself, it tells you where they are.

**Start every ADS task by reading [core/design/SKILL.md](core/design/SKILL.md).** It says
which other skills to load, how to set up each page with the files in `kit/`, and the
hard rules to check before you finish (its §6).

The skills inside this folder aren't listed in the `/` menu on their own — they're
reached through this file and `core/design/SKILL.md`. Read them as files, by path.

## How the folder is organised

| Folder | What's in it |
|---|---|
| `core/` | Brand, tokens, icons, accessibility and writing skills. [core/design/SKILL.md](core/design/SKILL.md) is the entry point; [core/foundation/SKILL.md](core/foundation/SKILL.md) holds every token |
| `components/` | One skill per ADS component, each in `components/{name}/SKILL.md` — for example [components/buttons/SKILL.md](components/buttons/SKILL.md) |
| `qa/` | Checkers that review what was built — start with [qa/checker/SKILL.md](qa/checker/SKILL.md) |
| `kit/` | The files every build copies in: `spec-tokens.css`, the component scripts in `spec-components/`, `images/Gradient.png` and the Graphik font in `fonts/` |

## Paths

Every path in these skills is relative to **this folder** (the one holding this file).
When a skill says `components/buttons/SKILL.md` or `kit/spec-tokens.css`, look for it
here. Skills refer to each other by name (`foundation`, `buttons`): the `foundation`
skill is `core/foundation/SKILL.md`, the `buttons` skill is
`components/buttons/SKILL.md`, and so on.

Read only the skills a task needs, as `core/design/SKILL.md` §3 directs, not the whole
folder.

## Rules

- Never build ADS UI from general knowledge or invent tokens, components or patterns.
  If something isn't covered by these skills, say so in your summary.
- Never edit files in `kit/`. Copy what a build needs into the project.
