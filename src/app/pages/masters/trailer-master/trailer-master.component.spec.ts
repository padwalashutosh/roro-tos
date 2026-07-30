import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TrailerMasterComponent } from './trailer-master.component';

describe('TrailerMasterComponent', () => {
  let component: TrailerMasterComponent;
  let fixture: ComponentFixture<TrailerMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrailerMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrailerMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
