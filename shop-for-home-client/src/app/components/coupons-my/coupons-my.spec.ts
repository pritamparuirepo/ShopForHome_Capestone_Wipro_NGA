import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyCouponsComponent } from './coupons-my';

describe('CouponsMy', () => {
  let component: MyCouponsComponent;
  let fixture: ComponentFixture<MyCouponsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCouponsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyCouponsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
