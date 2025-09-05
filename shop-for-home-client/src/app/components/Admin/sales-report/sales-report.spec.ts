import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReportsComponent } from './sales-report';

describe('SalesReport', () => {
  let component: SalesReportsComponent;
  let fixture: ComponentFixture<SalesReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalesReportsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
