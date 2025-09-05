import { TestBed } from '@angular/core/testing';

import { WishlistService} from './wishlist';
import { WishlistComponent } from '../components/wishlist/wishlist';

describe('Wishlist', () => {
  let service: WishlistComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WishlistComponent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
