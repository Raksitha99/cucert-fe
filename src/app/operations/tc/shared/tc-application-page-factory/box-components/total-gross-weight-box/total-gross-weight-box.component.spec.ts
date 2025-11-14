import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TotalGrossWeightBoxComponent } from './total-gross-weight-box.component';

describe('TotalGrossWeightBoxComponent', () => {
  let component: TotalGrossWeightBoxComponent;
  let fixture: ComponentFixture<TotalGrossWeightBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TotalGrossWeightBoxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TotalGrossWeightBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
