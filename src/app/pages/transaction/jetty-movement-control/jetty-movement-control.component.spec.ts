import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JettyMovementControlComponent } from './jetty-movement-control.component';

describe('JettyMovementControlComponent', () => {
  let component: JettyMovementControlComponent;
  let fixture: ComponentFixture<JettyMovementControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JettyMovementControlComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JettyMovementControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
