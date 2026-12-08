# Custom agent tooling

Everything in this folder is written for this repo. The third-party skills in `.agents/skills/` are installed from `skills-lock.json` and shouldn't be edited by hand.

```text
.agents/custom/
├── skills/work-issue/            # /work-issue <N>: issue → branch → code → review → draft PR
│   ├── SKILL.md
│   └── scripts/visual-diff.*     # pixel diff of every page × theme × viewport vs a base ref
└── agents/                       # read-only reviewers the skill runs in parallel
    ├── code-reviewer.md
    ├── qa-tester.md              # all test suites + functional QA + visual QA
    ├── accessibility-reviewer.md
    └── security-reviewer.md
```

Claude Code finds them through symlinks, the same way it finds the installed skills:

- `.claude/skills/work-issue` → `../../.agents/custom/skills/work-issue`
- `.claude/agents` → `../.agents/custom/agents` (the whole folder, so new agents are picked up automatically)

## Adding one

- **Agent:** add `agents/<name>.md` with `name`, `description`, `tools` and `model` frontmatter. The symlink to the folder picks it up. Reviewers stay read-only: no `Edit`, and `Write` only for temp files outside the repo.
- **Skill:** add `skills/<name>/SKILL.md`, then `ln -s ../../.agents/custom/skills/<name> .claude/skills/<name>`.

## Visual diff on its own

```bash
.agents/custom/skills/work-issue/scripts/visual-diff.sh            # vs main, temp output folder
.agents/custom/skills/work-issue/scripts/visual-diff.sh main ./out # keep the screenshots
```
