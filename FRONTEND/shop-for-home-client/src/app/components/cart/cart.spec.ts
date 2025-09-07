import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing'; // <-- Import this
import { RouterTestingModule } from '@angular/router/testing'; // <-- Import for router dependencies

import { CartComponent } from './cart';
import { OrderService } from '../../services/order';
import { CartService } from '../../services/cart';
import { CouponUser } from '../../services/coupon-user';

describe('CartComponent', () => {
  let component: CartComponent;
  let fixture: ComponentFixture<CartComponent>;

  beforeEach(async () => {
    // TestBed is Angular's main testing utility.
    await TestBed.configureTestingModule({
      // 1. We import the component we are testing.
      imports: [ 
        CartComponent,
        HttpClientTestingModule, // <-- This provides the fake HttpClient
        RouterTestingModule    // <-- This provides fake router services
      ],
      // 2. We list the services that this component depends on.
      providers: [
        CartService,
        OrderService,
        CouponUser
      ]
    })
    .compileComponents();

    // 3. Create an instance of the component for our test.
    fixture = TestBed.createComponent(CartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger initial data binding.
  });

  // This is the default test that checks if the component can be created.
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});