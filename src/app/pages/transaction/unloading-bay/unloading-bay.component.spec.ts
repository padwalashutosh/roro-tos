import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnloadingBayComponent } from './unloading-bay.component';

describe('UnloadingBayComponent', () => {
  let component: UnloadingBayComponent;
  let fixture: ComponentFixture<UnloadingBayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnloadingBayComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnloadingBayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
