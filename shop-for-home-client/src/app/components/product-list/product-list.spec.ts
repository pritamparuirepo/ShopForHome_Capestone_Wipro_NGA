import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductListComponent } from './product-list';
import { ProductService } from '../../services/product';

describe('ProductList', () => {
  let component: ProductService;
  let fixture: ComponentFixture<ProductService>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductService] 
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductService);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
