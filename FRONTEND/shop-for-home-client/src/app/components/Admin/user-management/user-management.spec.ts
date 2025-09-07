import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { UserManagementComponent } from './user-management';
import { AdminService } from '../../../services/admin';

describe('UserManagementComponent', () => {
  let component: UserManagementComponent;
  let fixture: ComponentFixture<UserManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // 1. We import the component we are testing.
      imports: [
        UserManagementComponent,
        HttpClientTestingModule, // <-- This provides the fake HttpClient for the AdminService
        ReactiveFormsModule      // <-- This is needed because the component uses reactive forms
      ],
      // 2. We list the services that this component depends on.
      providers: [AdminService]
    })
    .compileComponents();

    // 3. Create an instance of the component for our test.
    fixture = TestBed.createComponent(UserManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Trigger initial data binding.
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

