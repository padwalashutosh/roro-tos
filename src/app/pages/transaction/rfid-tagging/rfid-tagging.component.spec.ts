import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RFIDTaggingComponent } from './rfid-tagging.component';

describe('RFIDTaggingComponent', () => {
  let component: RFIDTaggingComponent;
  let fixture: ComponentFixture<RFIDTaggingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RFIDTaggingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RFIDTaggingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
