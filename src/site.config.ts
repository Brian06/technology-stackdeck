/**
 * Site-wide settings. Every placeholder from the design lives here,
 * so personalising the site means editing this one file.
 */
export const SITE = {
  name: 'dotstack',
  /** Production origin. Used for canonical URLs, Open Graph and the sitemap. */
  url: 'https://dotstack.example.com',
  title: 'dotstack — favorite technologies, stacks and setup',
  description:
    'The technologies and agent skills I reach for, the project blueprints I start from, and the terminal I live in. Pick what you need, then copy an AI prompt or follow the manual guide.',
  locale: 'en_US',
  author: '[YOUR_NAME]',
  githubUser: '[YOUR_USERNAME]',
  repo: 'dotstack',
  dotfilesUrl: '[YOUR_DOTFILES_URL]',
  editor: '[YOUR EDITOR]',
  skillRepos: {
    seo: '[SEO_SKILL_REPO]',
    web: '[WEB_SKILL_REPO]',
    test: '[TEST_SKILL_REPO]',
    a11y: '[A11Y_SKILL_REPO]',
  },
} as const;

export const NAV = [
  { href: '/', label: 'Home' },
  { href: '/technologies/', label: 'Technologies' },
  { href: '/stacks/', label: 'Stacks' },
  { href: '/setup/', label: 'Setup' },
  { href: '/study/', label: 'Study list' },
] as const;
