import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrailerProductivityComponent } from './trailer-productivity.component';

describe('TrailerProductivityComponent', () => {
  let component: TrailerProductivityComponent;
  let fixture: ComponentFixture<TrailerProductivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrailerProductivityComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrailerProductivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
