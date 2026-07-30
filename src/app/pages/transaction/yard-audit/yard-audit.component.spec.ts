import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YardAuditComponent } from './yard-audit.component';

describe('YardAuditComponent', () => {
  let component: YardAuditComponent;
  let fixture: ComponentFixture<YardAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YardAuditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YardAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
