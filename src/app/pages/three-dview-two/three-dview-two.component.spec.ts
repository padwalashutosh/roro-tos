import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ThreeDviewTwoComponent } from './three-dview-two.component';

describe('ThreeDviewTwoComponent', () => {
  let component: ThreeDviewTwoComponent;
  let fixture: ComponentFixture<ThreeDviewTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ThreeDviewTwoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ThreeDviewTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
