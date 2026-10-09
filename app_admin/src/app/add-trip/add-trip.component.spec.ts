import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { AddTripComponent } from './add-trip.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';

describe('AddTripComponent (mock data)', () => {
  let fixture: ComponentFixture<AddTripComponent>;
  let component: AddTripComponent;
  const mockRouter = { navigate: vi.fn() };
  const mockService = { addTrip: vi.fn((t: any) => of(t)) };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [AddTripComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: TripDataService, useValue: mockService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AddTripComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('starts with an invalid (empty) form', () => {
    expect(component.addForm.valid).toBe(false);
  });

  it('shows validation messages and does not save an empty form', () => {
    component.onSubmit();
    fixture.detectChanges();
    expect(mockService.addTrip).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Trip Code is required');
  });

  it('saves a completed form through the service and returns to the listing', () => {
    const t = trips[1];
    component.addForm.patchValue({ ...t, start: '2021-03-15' });
    component.onSubmit();
    expect(mockService.addTrip).toHaveBeenCalledWith(expect.objectContaining({ code: 'DAWR210315' }));
    expect(mockRouter.navigate).toHaveBeenCalledWith(['']);
  });
});
