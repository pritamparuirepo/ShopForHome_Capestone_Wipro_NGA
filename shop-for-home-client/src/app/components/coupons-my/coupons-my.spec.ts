import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CouponsMy } from './coupons-my';

describe('CouponsMy', () => {
  let component: CouponsMy;
  let fixture: ComponentFixture<CouponsMy>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CouponsMy]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CouponsMy);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
