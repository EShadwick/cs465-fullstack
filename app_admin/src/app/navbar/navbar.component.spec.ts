import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { NavbarComponent } from './navbar.component';
import { AuthenticationService } from '../services/authentication.service';
import { mockUser } from '../testing/mock-jwt';

describe('NavbarComponent (mock login state)', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let loggedIn = false;
  const mockAuth = {
    isLoggedIn: () => loggedIn,
    getCurrentUser: () => mockUser,
    logout: vi.fn(() => { loggedIn = false; })
  };

  async function setup(isLoggedIn: boolean) {
    loggedIn = isLoggedIn;
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        { provide: AuthenticationService, useValue: mockAuth }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
  }

  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('shows Log In (and not Log Out) when logged out', async () => {
    await setup(false);
    expect(text()).toContain('Log In');
    expect(text()).not.toContain('Log Out');
  });

  it('shows Log Out and the user name when logged in', async () => {
    await setup(true);
    expect(text()).toContain('Log Out');
    expect(text()).toContain('Signed in as Test Admin');
    expect(text()).not.toContain('Log In');
  });

  it('Log Out clears the token and switches the link back to Log In', async () => {
    await setup(true);
    const spy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const logout = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('a'))
      .find(a => a.textContent?.includes('Log Out'))!;
    logout.click();
    fixture.detectChanges();
    expect(mockAuth.logout).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(['']);
    expect(text()).toContain('Log In');
  });
});
