import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DamageTypeMasterComponent } from './damage-type-master.component';

describe('DamageTypeMasterComponent', () => {
  let component: DamageTypeMasterComponent;
  let fixture: ComponentFixture<DamageTypeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DamageTypeMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DamageTypeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
