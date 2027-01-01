// Keep server-only agent source and knowledge files out of the public Pages asset surface.
export const onRequest = () => new Response('Not found', {status:404, headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}});
