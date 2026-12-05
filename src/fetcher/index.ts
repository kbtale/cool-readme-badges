import { gql, GraphQLClient } from 'graphql-request';
import type { RawGithubResponse } from './types.js';

export * from './types.js';
export * from './parseGithubData.js';

const endpoint = 'https://api.github.com/graphql';

export const USER_DATA_QUERY = gql`
  query GetUserData($login: String!) {
    user(login: $login) {
      createdAt
      followers {
        totalCount
      }
      following {
        totalCount
      }
      gists(privacy: PUBLIC) {
        totalCount
      }
      starredRepositories {
        totalCount
      }
      location
      contributionsCollection {
        totalCommitContributions
        totalIssueContributions
        totalPullRequestContributions
        totalPullRequestReviewContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              weekday
              date
            }
          }
        }
        commitContributionsByRepository {
          contributions(first: 100) {
            nodes {
              occurredAt
            }
          }
        }
      }
      pullRequests(first: 1) {
        totalCount
      }
      mergedPullRequests: pullRequests(states: MERGED) {
        totalCount
      }
      issues(first: 1) {
        totalCount
      }
      closedIssues: issues(states: CLOSED) {
        totalCount
      }
      latestIssues: issues(first: 10, orderBy: {field: CREATED_AT, direction: DESC}) {
        nodes {
          createdAt
          closedAt
        }
      }
      repositoriesContributedTo(first: 50, contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY, PULL_REQUEST_REVIEW]) {
        nodes {
          nameWithOwner
          isFork
          owner {
            login
          }
          mentionableUsers {
            totalCount
          }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: {field: STARGAZERS, direction: DESC}) {
        totalCount
        nodes {
          name
          stargazerCount
          forkCount
          diskUsage
          createdAt
          pushedAt
          homepageUrl
          isTemplate
          hasDiscussionsEnabled
          isArchived
          licenseInfo {
            spdxId
          }
          repositoryTopics(first: 10) {
            nodes {
              topic {
                name
              }
            }
          }
          primaryLanguage {
            name
          }
          mentionableUsers {
            totalCount
          }
          defaultBranchRef {
            target {
              ... on Commit {
                history(first: 0) {
                  totalCount
                }
              }
            }
          }
          languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
            edges {
              size
              node {
                name
                color
              }
            }
          }
        }
      }
    }
  }
`;

export const fetchUserData = async (token: string, username: string): Promise<RawGithubResponse> => {
  const client = new GraphQLClient(endpoint, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  const data = await client.request<RawGithubResponse>(USER_DATA_QUERY, { login: username });
  return data;
};
