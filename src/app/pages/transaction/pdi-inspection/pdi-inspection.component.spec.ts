import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdiInspectionComponent } from './pdi-inspection.component';

describe('PdiInspectionComponent', () => {
  let component: PdiInspectionComponent;
  let fixture: ComponentFixture<PdiInspectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdiInspectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PdiInspectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
