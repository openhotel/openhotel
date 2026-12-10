const SCHEME_REGEX = /^[a-z][a-z\d+\-.]*:\/\//i;

export const getURL = (url: string): URL =>
  new URL(SCHEME_REGEX.test(url) ? url : `http://${url}`);
