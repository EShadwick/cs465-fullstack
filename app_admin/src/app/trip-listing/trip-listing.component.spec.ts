import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { TripListingComponent } from './trip-listing.component';
import { TripDataService } from '../services/trip-data.service';
import { AuthenticationService } from '../services/authentication.service';
import { trips } from '../data/trips';

describe('TripListingComponent (mock data)', () => {
  let fixture: ComponentFixture<TripListingComponent>;
  let component: TripListingComponent;
  let mockService: { getTrips: any, deleteTrip: any };
  let loggedIn = true;
  const mockAuth = { isLoggedIn: () => loggedIn };

  async function setup(data: any[], isLoggedIn = true) {
    loggedIn = isLoggedIn;
    mockService = { getTrips: vi.fn(() => of(data)), deleteTrip: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [TripListingComponent],
      providers: [
        provideRouter([]),
        { provide: AuthenticationService, useValue: mockAuth }
      ]
    })
    // The component registers TripDataService in its own providers,
    // so swap in the mock at the component level.
    .overrideComponent(TripListingComponent, {
      set: { providers: [{ provide: TripDataService, useValue: mockService }] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(TripListingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // runs ngOnInit -> getTrips()
  }

  it('renders one trip card per mock trip', async () => {
    await setup(trips);
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-trip-card');
    expect(mockService.getTrips).toHaveBeenCalled();
    expect(cards.length).toBe(3);
    expect(component.message).toBe('There are 3 trips available.');
  });

  it('reports when no trips come back', async () => {
    await setup([]);
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('app-trip-card').length).toBe(0);
    expect(component.message).toBe('There were no trips retrieved from the database');
  });

  it('addTrip() routes to the add-trip form', async () => {
    await setup(trips);
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(spy).toHaveBeenCalledWith(['add-trip']);
  });

  it('removes a card after its trip is deleted', async () => {
    await setup([...trips]);
    component.onTripDeleted('GALR210214');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('app-trip-card').length).toBe(2);
    expect(component.message).toBe('There are 2 trips available.');
  });

  it('hides the Add Trip button when logged out but still lists trips', async () => {
    await setup(trips, false);
    const el = fixture.nativeElement as HTMLElement;
    expect(Array.from(el.querySelectorAll('button')).some(b => b.textContent?.includes('Add Trip'))).toBe(false);
    expect(el.querySelectorAll('app-trip-card').length).toBe(3);
  });
});
