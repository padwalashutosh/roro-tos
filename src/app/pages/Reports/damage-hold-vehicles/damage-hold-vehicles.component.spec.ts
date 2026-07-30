import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DamageHoldReportComponent } from './damage-hold-vehicles.component';


describe('DamageHoldReportComponent', () => {
  let component: DamageHoldReportComponent;
  let fixture: ComponentFixture<DamageHoldReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DamageHoldReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DamageHoldReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
