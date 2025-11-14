import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductExportedFromBoxComponent } from './product-exported-from-box.component';

describe('ProductExportedFromBoxComponent', () => {
  let component: ProductExportedFromBoxComponent;
  let fixture: ComponentFixture<ProductExportedFromBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductExportedFromBoxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductExportedFromBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
