import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YardAuditReconciliationComponent } from './yard-audit-reconciliation.component';

describe('YardAuditReconciliationComponent', () => {
  let component: YardAuditReconciliationComponent;
  let fixture: ComponentFixture<YardAuditReconciliationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YardAuditReconciliationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(YardAuditReconciliationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
