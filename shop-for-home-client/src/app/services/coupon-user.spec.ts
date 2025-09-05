import { TestBed } from '@angular/core/testing';

import { CouponUser } from './coupon-user';

describe('CouponUser', () => {
  let service: CouponUser;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CouponUser);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
