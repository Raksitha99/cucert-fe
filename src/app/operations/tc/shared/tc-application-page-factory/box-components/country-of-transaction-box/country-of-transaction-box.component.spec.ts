import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountryOfTransactionBoxComponent } from './country-of-transaction-box.component';

describe('CountryOfTransactionBoxComponent', () => {
  let component: CountryOfTransactionBoxComponent;
  let fixture: ComponentFixture<CountryOfTransactionBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountryOfTransactionBoxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CountryOfTransactionBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
