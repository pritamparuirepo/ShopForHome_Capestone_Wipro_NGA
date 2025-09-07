import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MyCouponsComponent } from './coupons-my';

describe('MyCouponsComponent', () => {
  let component: MyCouponsComponent;
  let fixture: ComponentFixture<MyCouponsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCouponsComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(MyCouponsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
