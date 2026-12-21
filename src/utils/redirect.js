/**
 * Builds the path to return to after signing in. The protected route stores the
 * full location it blocked, including query parameters (for example
 * /tasks?status=Completed), so we keep search and hash intact.
 */
export const getRedirectTarget = (from, fallback = '/dashboard') => {
  if (!from?.pathname) {
    return fallback;
  }

  return `${from.pathname}${from.search || ''}${from.hash || ''}`;
};
