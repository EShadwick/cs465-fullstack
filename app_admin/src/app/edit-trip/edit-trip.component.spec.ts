import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { EditTripComponent } from './edit-trip.component';
import { TripDataService } from '../services/trip-data.service';
import { trips } from '../data/trips';

describe('EditTripComponent (mock data)', () => {
  let fixture: ComponentFixture<EditTripComponent>;
  let component: EditTripComponent;
  const mockTrip = { ...trips[2], _id: 'abc123' };
  const mockRouter = { navigate: vi.fn() };
  const mockService = {
    getTrip: vi.fn(() => of([mockTrip])),
    updateTrip: vi.fn((t: any) => of(t))
  };

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [EditTripComponent],
      providers: [
        { provide: Router, useValue: mockRouter },
        { provide: TripDataService, useValue: mockService }
      ]
    }).compileComponents();
    fixture = TestBed.createComponent(EditTripComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // runs ngOnInit
  }

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('loads the stashed trip into the form, with the date in yyyy-MM-dd', async () => {
    localStorage.setItem('tripCode', 'CLAR210621');
    await setup();
    expect(mockService.getTrip).toHaveBeenCalledWith('CLAR210621');
    expect(component.editForm.value.name).toBe(mockTrip.name);
    expect(component.editForm.value.start).toBe('2021-06-21');
    expect(component.message).toBe('Trip: CLAR210621 retrieved');
  });

  it('saves the edited trip through the service and returns to the listing', async () => {
    localStorage.setItem('tripCode', 'CLAR210621');
    await setup();
    component.editForm.patchValue({ perPerson: '2099.00' });
    component.onSubmit();
    expect(mockService.updateTrip).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'CLAR210621', perPerson: '2099.00' }));
    expect(mockRouter.navigate).toHaveBeenCalledWith(['']);
  });

  it('goes back to the listing if no trip code was stashed', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    await setup();
    expect(alertSpy).toHaveBeenCalled();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['']);
    expect(mockService.getTrip).not.toHaveBeenCalled();
  });
});
