import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { TripCardComponent } from './trip-card.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';

describe('TripCardComponent (mock data)', () => {
  let fixture: ComponentFixture<TripCardComponent>;
  let component: TripCardComponent;
  const mockTrip = trips[0];
  const mockRouter = { navigate: vi.fn() };
  const mockService = { deleteTrip: vi.fn(() => of(mockTrip)) };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [TripCardComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: TripDataService, useValue: mockService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TripCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('trip', mockTrip);
    fixture.detectChanges();
  });

  it('renders the trip name, resort, image, and price', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.card-header')?.textContent).toContain('Gale Reef');
    expect(el.querySelector('.card-body h6')?.textContent).toContain('Emerald Bay, 3 stars');
    expect(el.querySelector('img')?.getAttribute('src')).toBe('assets/images/reef1.jpg');
    expect(el.textContent).toContain('$799.00 per person');
  });

  it('editTrip() stashes the trip code and routes to edit-trip', () => {
    component.editTrip(mockTrip as any);
    expect(localStorage.getItem('tripCode')).toBe('GALR210214');
    expect(mockRouter.navigate).toHaveBeenCalledWith(['edit-trip']);
  });

  it('deleteTrip() calls the service and notifies the listing when confirmed', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    let emitted = '';
    component.tripDeleted.subscribe(code => emitted = code);
    component.deleteTrip(mockTrip as any);
    expect(mockService.deleteTrip).toHaveBeenCalledWith('GALR210214');
    expect(emitted).toBe('GALR210214');
  });

  it('deleteTrip() does nothing when the user cancels', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.deleteTrip(mockTrip as any);
    expect(mockService.deleteTrip).not.toHaveBeenCalled();
  });
});
