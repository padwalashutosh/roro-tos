import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YardMasterComponent } from './yard-master.component';

describe('YardMasterComponent', () => {
  let component: YardMasterComponent;
  let fixture: ComponentFixture<YardMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YardMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YardMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
