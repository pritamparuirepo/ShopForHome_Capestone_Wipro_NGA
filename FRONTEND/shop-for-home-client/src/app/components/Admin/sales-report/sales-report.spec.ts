import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { SalesReportsComponent } from './sales-report';

describe('SalesReportsComponent', () => {
  let component: SalesReportsComponent;
  let fixture: ComponentFixture<SalesReportsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalesReportsComponent, HttpClientTestingModule, ReactiveFormsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(SalesReportsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

