import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthenticationService } from './authentication.service';
import { mockJwt, mockUser, validToken, expiredToken } from '../testing/mock-jwt';

// Exercises token storage, expiry checks, and the login/register calls
// against a mock HTTP backend with mock user data.
describe('AuthenticationService (mock tokens)', () => {
  let service: AuthenticationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthenticationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('is logged out when no token is stored', () => {
    expect(service.getToken()).toBe('');
    expect(service.isLoggedIn()).toBe(false);
  });

  it('saves the token under the travlr-token key', () => {
    const token = validToken();
    service.saveToken(token);
    expect(localStorage.getItem('travlr-token')).toBe(token);
    expect(service.getToken()).toBe(token);
  });

  it('is logged in with an unexpired token', () => {
    service.saveToken(validToken());
    expect(service.isLoggedIn()).toBe(true);
  });

  it('is logged out once the token has expired', () => {
    service.saveToken(expiredToken());
    expect(service.isLoggedIn()).toBe(false);
  });

  it('is logged out (no crash) when the stored token is garbage', () => {
    localStorage.setItem('travlr-token', 'not-a-jwt');
    expect(service.isLoggedIn()).toBe(false);
  });

  it('getCurrentUser() reads email and name from the token payload', () => {
    service.saveToken(validToken());
    expect(service.getCurrentUser()).toEqual(mockUser);
  });

  it('decodes base64url payloads and non-ASCII names', () => {
    // '???' and '>>>' encode to base64url '-' and '_' characters,
    // which plain atob() would reject
    const name = 'José Ñúñez ??? >>>';
    service.saveToken(mockJwt({ email: 'jose@travlr.com', name, exp: Date.now() / 1000 + 60 }));
    expect(service.isLoggedIn()).toBe(true);
    expect(service.getCurrentUser().name).toBe(name);
  });

  it('logout() removes the token', () => {
    service.saveToken(validToken());
    service.logout();
    expect(localStorage.getItem('travlr-token')).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('login() posts the credentials and stores the returned token', () => {
    const token = validToken();
    service.login({ ...mockUser, name: '' }, 'TestPass123!').subscribe();
    const req = httpMock.expectOne('http://localhost:3000/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: '', email: 'admin@travlr.com', password: 'TestPass123!' });
    req.flush({ token });
    expect(service.getToken()).toBe(token);
    expect(service.isLoggedIn()).toBe(true);
  });

  it('login() with a bad password stores nothing and passes the error on', () => {
    let status = 0;
    service.login(mockUser, 'wrong').subscribe({ error: e => status = e.status });
    httpMock.expectOne('http://localhost:3000/api/login')
      .flush({ message: 'Incorrect email or password.' }, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
    expect(service.isLoggedIn()).toBe(false);
  });

  it('register() posts to /api/register and stores the returned token', () => {
    const token = validToken();
    service.register(mockUser, 'TestPass123!').subscribe();
    const req = httpMock.expectOne('http://localhost:3000/api/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('Test Admin');
    req.flush({ token });
    expect(service.getToken()).toBe(token);
  });
});
