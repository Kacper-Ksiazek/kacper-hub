import { describe, expect, test } from 'vitest';
import { caseStudySourceView, pullRequestLabel, repoName } from './case-study-source';

describe('case study source', () => {
  test('reads owner/name from a repository URL', () => {
    expect(repoName('https://github.com/owner/app')).toBe('owner/app');
    expect(repoName('https://github.com/owner/app.git/')).toBe('owner/app');
    expect(repoName('https://github.com')).toBe('https://github.com');
  });

  test('labels a pull request by its number', () => {
    expect(pullRequestLabel('https://github.com/owner/app/pull/42')).toBe('#42');
    expect(pullRequestLabel('https://example.com/review/abc')).toBe('Pull request');
  });

  test('builds links pinned to the commit', () => {
    expect(
      caseStudySourceView({
        repo: 'https://github.com/owner/app/',
        pullRequest: 'https://github.com/owner/app/pull/42',
        commit: '0123456789abcdef0123456789abcdef01234567',
      }),
    ).toEqual({
      repoName: 'owner/app',
      pullRequestLabel: '#42',
      pullRequestUrl: 'https://github.com/owner/app/pull/42',
      filesUrl: 'https://github.com/owner/app/pull/42/files',
      shortCommit: '0123456',
      commitUrl: 'https://github.com/owner/app/tree/0123456789abcdef0123456789abcdef01234567',
    });
  });
});
