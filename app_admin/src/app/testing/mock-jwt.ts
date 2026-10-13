// Builds unsigned JWT-shaped strings for unit tests.
// The Angular app never checks the signature (only Express can, since only
// it knows the secret), so a header.payload.signature string with a real
// base64url payload is all the client-side code needs.
function base64url(obj: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let binary = '';
  bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function mockJwt(payload: object): string {
  return base64url({ alg: 'HS256', typ: 'JWT' }) + '.' + base64url(payload) + '.mock-signature';
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

// Mock admin user and tokens shared by the auth specs
export const mockUser = { email: 'admin@travlr.com', name: 'Test Admin' };
export const validToken = () => mockJwt({ _id: 'u1', ...mockUser, iat: nowSeconds(), exp: nowSeconds() + 3600 });
export const expiredToken = () => mockJwt({ _id: 'u1', ...mockUser, iat: nowSeconds() - 7200, exp: nowSeconds() - 3600 });
