import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';

import { authInterceptProvider } from './jwt.interceptor';
import { TripDataService } from '../services/trip-data.service';
import { AuthenticationService } from '../services/authentication.service';
import { trips } from '../data/trips';
import { Trip } from '../models/trip';
import { mockUser, validToken, expiredToken } from '../testing/mock-jwt';

// Confirms the interceptor attaches the JWT to API calls only when the user
// is logged in, and never to the login/register calls.
describe('JwtInterceptor (mock tokens)', () => {
  let tripService: TripDataService;
  let httpMock: HttpTestingController;
  const tripsUrl = 'http://localhost:3000/api/trips';
  const mockTrip = { ...trips[0], _id: 'abc123' } as unknown as Trip;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        authInterceptProvider
      ]
    });
    tripService = TestBed.inject(TripDataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('sends no Authorization header when logged out', () => {
    tripService.updateTrip(mockTrip).subscribe({ error: () => {} });
    const req = httpMock.expectOne(tripsUrl + '/GALR210214');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({}, { status: 401, statusText: 'Unauthorized' });
  });

  it('sends no Authorization header when the stored token has expired', () => {
    localStorage.setItem('travlr-token', expiredToken());
    tripService.addTrip(mockTrip).subscribe({ error: () => {} });
    const req = httpMock.expectOne(tripsUrl);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({}, { status: 401, statusText: 'Unauthorized' });
  });

  it('adds "Bearer <token>" to add, update, and delete calls when logged in', () => {
    const token = validToken();
    localStorage.setItem('travlr-token', token);

    tripService.addTrip(mockTrip).subscribe();
    tripService.updateTrip(mockTrip).subscribe();
    tripService.deleteTrip('GALR210214').subscribe();

    const post = httpMock.expectOne(r => r.method === 'POST' && r.url === tripsUrl);
    const put = httpMock.expectOne(r => r.method === 'PUT');
    const del = httpMock.expectOne(r => r.method === 'DELETE');
    for (const req of [post, put, del]) {
      expect(req.request.headers.get('Authorization')).toBe('Bearer ' + token);
      req.flush(mockTrip);
    }
  });

  it('does not add the token to the login call', () => {
    localStorage.setItem('travlr-token', validToken());
    tripService.login(mockUser, 'TestPass123!').subscribe();
    const req = httpMock.expectOne('http://localhost:3000/api/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ token: validToken() });
  });

  it('logs out and routes to /login when the API rejects the token', () => {
    localStorage.setItem('travlr-token', validToken());
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    let status = 0;
    tripService.updateTrip(mockTrip).subscribe({ error: e => status = e.status });
    httpMock.expectOne(tripsUrl + '/GALR210214')
      .flush({ message: 'Token Validation Error!' }, { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
    expect(TestBed.inject(AuthenticationService).isLoggedIn()).toBe(false);
    expect(spy).toHaveBeenCalledWith(['login']);
  });
});
