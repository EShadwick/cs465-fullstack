import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthenticationService } from '../services/authentication.service';

describe('LoginComponent (mock credentials)', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let loggedIn = false;
  const mockRouter = { navigate: vi.fn() };
  const mockAuth = {
    login: vi.fn(),
    isLoggedIn: () => loggedIn
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    loggedIn = false;
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: AuthenticationService, useValue: mockAuth }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders email and password fields and a Sign In button', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('input[type=email]')).toBeTruthy();
    expect(el.querySelector('input[type=password]')).toBeTruthy();
    expect(el.querySelector('button[type=submit]')?.textContent).toContain('Sign In!');
  });

  it('shows an error and does not call the API when fields are empty', () => {
    component.credentials = { name: '', email: '', password: '' };
    component.onLoginSubmit();
    fixture.detectChanges();
    expect(mockAuth.login).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).querySelector('.alert-danger')?.textContent)
      .toContain('Email and password are required');
  });

  it('logs in without a Name and routes to the trip list on success', () => {
    mockAuth.login.mockImplementation(() => { loggedIn = true; return of({ token: 'x' }); });
    component.credentials = { name: '', email: 'admin@travlr.com', password: 'TestPass123!' };
    component.onLoginSubmit();
    expect(mockAuth.login).toHaveBeenCalledWith({ name: '', email: 'admin@travlr.com' }, 'TestPass123!');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['']);
    expect(component.formError).toBe('');
  });

  it('shows the API message for a wrong password and stays on the page', () => {
    mockAuth.login.mockReturnValue(throwError(() => new HttpErrorResponse({
      status: 401, error: { message: 'Incorrect email or password.' }
    })));
    component.credentials = { name: '', email: 'admin@travlr.com', password: 'wrong' };
    component.onLoginSubmit();
    fixture.detectChanges();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(component.submitted).toBe(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('.alert-danger')?.textContent)
      .toContain('Incorrect email or password.');
  });

  it('explains when the API server cannot be reached', () => {
    mockAuth.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    component.credentials = { name: '', email: 'admin@travlr.com', password: 'TestPass123!' };
    component.onLoginSubmit();
    expect(component.formError).toContain('Cannot reach the API server');
  });
});
