import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrailerTurnaroundTimeComponent } from './trailer-turnaround-time.component';

describe('TrailerTurnaroundTimeComponent', () => {
  let component: TrailerTurnaroundTimeComponent;
  let fixture: ComponentFixture<TrailerTurnaroundTimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrailerTurnaroundTimeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrailerTurnaroundTimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
