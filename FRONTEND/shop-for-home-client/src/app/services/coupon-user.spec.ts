import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CouponUser } from './coupon-user';

describe('CouponService', () => {
  let service: CouponUser;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CouponUser]
    });
    service = TestBed.inject(CouponUser);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
