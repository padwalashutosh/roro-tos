import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BayMasterComponent } from './bay-master.component';

describe('BayMasterComponent', () => {
  let component: BayMasterComponent;
  let fixture: ComponentFixture<BayMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BayMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BayMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
