---
name: commit-message
description: Use when the user asks for a git commit message, asks to commit changes ("commit dit", "maak een commit"), or asks to amend or squash commits.
---

# Commit message

## Workflow

1. Read `git status` and the full diff. Base the message on the actual changes, not only on the conversation.
2. If the changes cover more than one topic, propose one commit per topic and name the files in each. Changes to CLAUDE.md always get their own commit, and only for lasting agreements about how we work together. Design decisions about one part of the app, the to-do list and progress are no reason to commit it: leave those parts out, also when an agreement in the same file is committed, and mention that in one line. Exception: when the user explicitly asks for it, commit the whole file, for example to continue on another computer. That holds for that one time only.
3. If the previous commit is a WIP commit for the same work, propose combining it with this one. Say whether it was already pushed.
4. Show the full message and wait for the user's approval. This also applies when the user asks to commit in plain words ("commit this"): that request is not the approval.
5. After approval, commit on the current branch. Push only when the user asks for it.

## Format

```
<Prefix>: <short descriptive title>

<short description of what changed and why>

Fixes #<number>
```

- **Language:** English, even when the conversation is in Dutch.
- **Title:** imperative mood ("Add", not "Added"), specific, no period at the end.
- **Description:** usually 2 to 5 lines, wrapped at about 72 characters, in plain language.
- **Reason:** give the concrete reason for the change itself. Never refer to the WPF app ("like in the WPF app"): this is a separate project that goes its own way.
- **Fixes line:** include it only when the user says the commit fixes a GitHub issue. The user provides the number; ask for it if it is missing.
- **End of message:** the description or the Fixes line is the last line. The user wants no `Co-Authored-By` or other attribution lines.

## Prefixes

Use exactly one, chosen by what the commit mainly does.

| Prefix | For |
|---|---|
| `Core` | models, services, state, storage, app logic |
| `UI` | components, layout, styling, UX |
| `Fix` | correcting wrong behavior |
| `Refactor` | restructuring or renaming without changing behavior |
| `Test` | adding or changing tests |
| `Docs` | README, CLAUDE.md, other documentation |
| `Build` | project config, dependencies, tooling, packaging |
| `Versioning` | app version and releases |

If none fits, propose a new prefix and say why. Temporary WIP commits on a feature branch need no prefix.

## Example

```
Core: Add app state persistence interface with localStorage stub

Introduce an interface for saving and loading the app state.
Add an initial localStorage implementation that implements the
full interface, with the browser storage logic still to be filled in.
```

## Keeping this skill current

When the user states a new lasting preference about commits, update this file and tell them what changed.
