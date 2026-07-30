import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BufferYardAllocationComponent } from './buffer-yard-allocation.component';

describe('BufferYardAllocationComponent', () => {
  let component: BufferYardAllocationComponent;
  let fixture: ComponentFixture<BufferYardAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BufferYardAllocationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BufferYardAllocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
