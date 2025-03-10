const { execSync } = require('child_process');

const issue = execSync('git rev-parse --abbrev-ref HEAD').toString().trim().split('-')[0].split('/')[1];

const ticketNumber = `#${issue}`;

const messagesToIgnore = ['wip', 'WIP', 'deps', 'deps-dev', '!'];

const projectScopes = ['api', 'api-e2e', 'utilities', 'components', 'authentication', 'root'];

/** @type {import('cz-git').UserConfig} */
const Configuration = {
  extends: ['@commitlint/config-conventional'],
  parserPreset: {
    parserOpts: {
      referenceActions: null
    }
  },
  rules: {
    'type-enum': [2, 'always', ['fix', 'hotfix', 'feat', 'ci', 'style', 'refactor', 'docs', 'test', 'revert', 'chore', 'deps']],
    'type-case': [1, 'always', ['lower-case']],
    'type-empty': [2, 'never'],
    'type-min-length': [2, 'always', 2],
    'header-max-length': [2, 'always', 150],
    'references-empty': [2, 'never', ['#']],
    'subject-case': [1, 'always', ['lower-case']],
    'subject-empty': [2, 'never'],
    'subject-min-length': [2, 'always', 5]
  },
  ignores: [commit => messagesToIgnore.some(message => commit.includes(message))],
  prompt: {
    messages: {
      type: "Select the type of change you're committing:",
      subject: 'Write a CRUCIAL tense description of the change:\n',
      breaking: 'List any BREAKING CHANGES (optional). Use "|" to break new line:\n',
      confirmCommit: 'Are you sure you want to proceed with the commit above?'
    },
    types: [
      { value: 'feat', name: 'feat:           A new feature' },
      { value: 'fix', name: 'fix:            A bug fix' },
      { value: 'hotfix', name: 'hotfix:         A hot fix' },
      { value: 'docs', name: 'docs:           Documentation changes only' },
      { value: 'style', name: 'style:          Changes that do not affect the meaning of the code' },
      { value: 'refactor', name: 'refactor:       A code change that neither fixes a bug nor adds a feature' },
      { value: 'test', name: 'test:           Adding missing tests or correcting existing test' },
      { value: 'ci', name: 'ci:             Changes to your CI configuration files and scripts' },
      { value: 'chore', name: "chore:          Other changes that don't modify src or test files" },
      { value: 'revert', name: 'revert:         Reverts a previous commit' }
    ],
    scopes: [
      { value: 'api', name: 'api:         Api related commits' },
      { value: 'app', name: 'app:         App commits' },
      { value: 'dashboard', name: 'dashboard:   Dashboard commits' },
      { value: 'docs', name: 'docs:        Documentation updates' },
      { value: 'deps', name: 'deps:        Everything dependencies' },
      { value: 'config', name: 'config:      Config updates' }
    ],
    themeColorCode: '',
    upperCaseSubject: false,
    markBreakingChangeMode: true,
    allowBreakingChanges: ['feat', 'fix', 'refactor'],
    breaklineNumber: 100,
    breaklineChar: '|',
    skipQuestions: ['body', 'footerPrefix', 'footer'],
    confirmColorize: true,
    maxHeaderLength: Infinity,
    maxSubjectLength: Infinity,
    minSubjectLength: 5,
    allowCustomScopes: false,
    allowEmptyScopes: false,
    scopes: projectScopes
  }
};

module.exports = Configuration;
