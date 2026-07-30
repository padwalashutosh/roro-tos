import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VesselPlanningComponent } from './vessel-planning.component';

describe('VesselPlanningComponent', () => {
  let component: VesselPlanningComponent;
  let fixture: ComponentFixture<VesselPlanningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VesselPlanningComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VesselPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
