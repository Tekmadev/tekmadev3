/**
 * /for on its own is not a page: the industry routes live under it, so it
 * sends visitors to the homepage with a permanent 308.
 *
 * A route handler, not a page calling permanentRedirect(): the root
 * app/loading.tsx wraps every page in a Suspense boundary, so a redirect
 * thrown by a page streams as a 200 with a meta refresh. A handler answers
 * with a real 308 and a Location header that search engines follow.
 */
export function GET(request: Request): Response {
  return Response.redirect(new URL("/", request.url), 308);
}

export const HEAD = GET;
