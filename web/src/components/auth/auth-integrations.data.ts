/** @deprecated Import lists from `auth-integrations-strip` or duplicate here for tests. */
export type AuthIntegrationBrand = { name: string; src: string };

export const AUTH_INTEGRATION_ROW_ONE: AuthIntegrationBrand[] = [
  { name: "GitHub", src: "/brand/github.svg" },
  { name: "GitLab", src: "/brand/gitlab.svg" },
  { name: "Bitbucket", src: "/brand/bitbucket.svg" },
  { name: "React", src: "/brand/react.svg" },
  { name: "Node.js", src: "/brand/nodedotjs.svg" },
];

export const AUTH_INTEGRATION_ROW_TWO: AuthIntegrationBrand[] = [
  { name: "Python", src: "/brand/python.svg" },
  { name: "Java", src: "/brand/openjdk.svg" },
  { name: "Go", src: "/brand/go.svg" },
];

/** @deprecated Use AUTH_INTEGRATION_ROW_ONE / ROW_TWO */
export const AUTH_INTEGRATION_PLATFORMS = AUTH_INTEGRATION_ROW_ONE;
/** @deprecated Use AUTH_INTEGRATION_ROW_TWO */
export const AUTH_INTEGRATION_STACKS = AUTH_INTEGRATION_ROW_TWO;