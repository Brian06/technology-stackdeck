import { SKILLS, type Stack, type SkillId } from '../data/stack';

export type OutputMode = 'prompt' | 'guide';

export interface Selection {
  /** Names of ticked technologies */
  tech: ReadonlySet<string>;
  /** Ids of ticked skills */
  skills: ReadonlySet<SkillId>;
}

export const defaultSelection = (stack: Stack): Selection => ({
  tech: new Set(stack.tech.filter((t) => t.on).map((t) => t.name)),
  skills: new Set(stack.skills.filter((s) => s.on).map((s) => s.id)),
});

/**
 * Builds the AI prompt or manual install guide for a stack.
 * Shared by the server render (default state) and the client script.
 */
export function buildStackOutput(stack: Stack, sel: Selection, mode: OutputMode): string {
  const tech = stack.tech.filter((t) => sel.tech.has(t.name));
  const skills = stack.skills.filter((s) => sel.skills.has(s.id)).map((s) => SKILLS[s.id]);

  if (mode === 'prompt') {
    const hasTest = tech.some((t) => t.kind === 'testing');
    const lines = [
      `Set up a new project: ${stack.name}.`,
      `Goal: ${stack.goal}`,
      '',
      'Use exactly this stack (latest stable versions):',
      ...tech.map((t) => `- ${t.name} (${t.kind})`),
    ];
    if (skills.length) {
      lines.push('', `Before writing code, load these skills: ${skills.map((s) => s.name).join(', ')}.`);
    }
    lines.push(
      '',
      'Steps:',
      '1. Scaffold the project and install everything above.',
      '2. Enable TypeScript strict mode and set up lint + format.',
      '3. Add light and dark theme tokens.',
      `4. ${hasTest ? 'Add one example test per test tool and an npm script for each.' : 'Skip tests for now.'}`,
      '5. Show me the folder tree and the commands to run it.',
    );
    return lines.join('\n');
  }

  let step = 1;
  const blocks: string[] = [];
  if (skills.length) blocks.push(`# ${step++}. Install agent skills\n${skills.map((s) => s.cmd).join('\n')}`);
  blocks.push(`# ${step++}. Scaffold & install\n${tech.map((t) => t.cmd).join('\n')}`);
  blocks.push(`# ${step}. Run it\nnpm run dev`);
  return blocks.join('\n\n');
}
