import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WashingOperationsComponent } from './washing-operations.component';

describe('WashingOperationsComponent', () => {
  let component: WashingOperationsComponent;
  let fixture: ComponentFixture<WashingOperationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WashingOperationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WashingOperationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
