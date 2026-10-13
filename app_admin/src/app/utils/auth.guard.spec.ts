import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthenticationService } from '../services/authentication.service';

describe('authGuard (mock login state)', () => {
  let loggedIn = false;
  const mockAuth = { isLoggedIn: () => loggedIn };

  const runGuard = () => TestBed.runInInjectionContext(
    () => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot)
  );

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthenticationService, useValue: mockAuth }
      ]
    });
  });

  it('lets a logged-in user through', () => {
    loggedIn = true;
    expect(runGuard()).toBe(true);
  });

  it('sends a logged-out user to /login', () => {
    loggedIn = false;
    const result = runGuard() as UrlTree;
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result)).toBe('/login');
  });
});
