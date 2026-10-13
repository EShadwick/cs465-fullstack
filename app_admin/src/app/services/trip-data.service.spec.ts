import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TripDataService } from './trip-data.service';
import { trips } from '../data/trips';
import { Trip } from '../models/trip';

// Verifies each service method sends the right HTTP verb to the right
// Express API URL, using the mock trip data instead of a live server.
describe('TripDataService (mock HTTP backend)', () => {
  let service: TripDataService;
  let httpMock: HttpTestingController;
  const baseUrl = 'http://localhost:3000/api/trips';
  const mockTrip = { ...trips[0], _id: 'abc123' } as unknown as Trip;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TripDataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getTrips() sends GET /api/trips and returns the list', () => {
    let result: Trip[] = [];
    service.getTrips().subscribe(t => result = t);
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(trips);
    expect(result.length).toBe(3);
  });

  it('getTrip() sends GET /api/trips/:tripCode', () => {
    service.getTrip('GALR210214').subscribe();
    const req = httpMock.expectOne(baseUrl + '/GALR210214');
    expect(req.request.method).toBe('GET');
    req.flush([mockTrip]);
  });

  it('addTrip() sends POST /api/trips with the trip in the body', () => {
    service.addTrip(mockTrip).subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.code).toBe('GALR210214');
    req.flush(mockTrip);
  });

  it('updateTrip() sends PUT /api/trips/:tripCode with the trip in the body', () => {
    service.updateTrip(mockTrip).subscribe();
    const req = httpMock.expectOne(baseUrl + '/GALR210214');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.name).toBe('Gale Reef');
    req.flush(mockTrip);
  });

  it('deleteTrip() sends DELETE /api/trips/:tripCode', () => {
    service.deleteTrip('GALR210214').subscribe();
    const req = httpMock.expectOne(baseUrl + '/GALR210214');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockTrip);
  });

  it('login() sends POST /api/login with name, email, and password', () => {
    service.login({ name: '', email: 'admin@travlr.com' }, 'TestPass123!').subscribe();
    const req = httpMock.expectOne('http://localhost:3000/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: '', email: 'admin@travlr.com', password: 'TestPass123!' });
    req.flush({ token: 'mock.jwt.token' });
  });

  it('register() sends POST /api/register', () => {
    service.register({ name: 'Test Admin', email: 'admin@travlr.com' }, 'TestPass123!').subscribe();
    const req = httpMock.expectOne('http://localhost:3000/api/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('Test Admin');
    req.flush({ token: 'mock.jwt.token' });
  });
});
