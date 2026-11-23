import type { CaseStudySource } from '../../lib/content/schema';

export interface CaseStudySourceView {
  repoName: string;
  pullRequestLabel: string;
  pullRequestUrl: string;
  filesUrl: string;
  shortCommit: string;
  commitUrl: string;
}

const SHORT_SHA = 7;

/** `owner/name` from a repository URL, or the URL itself when it has no path. */
export function repoName(repo: string): string {
  const path = new URL(repo).pathname.replace(/^\/+|\/+$/g, '').replace(/\.git$/, '');
  return path === '' ? repo : path;
}

/** `#123` from a `/pull/123` URL, or `Pull request` when the URL has no number. */
export function pullRequestLabel(pullRequest: string): string {
  const number = new URL(pullRequest).pathname.match(/\/pull\/(\d+)/)?.[1];
  return number ? `#${number}` : 'Pull request';
}

export function caseStudySourceView(source: CaseStudySource): CaseStudySourceView {
  const repo = source.repo.replace(/\/+$/, '');
  const pullRequest = source.pullRequest.replace(/\/+$/, '');

  return {
    repoName: repoName(repo),
    pullRequestLabel: pullRequestLabel(pullRequest),
    pullRequestUrl: pullRequest,
    filesUrl: `${pullRequest}/files`,
    shortCommit: source.commit.slice(0, SHORT_SHA),
    commitUrl: `${repo}/tree/${source.commit}`,
  };
}
