import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { App } from './app';


describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // HttpClientTestingModule is needed because child components (like Header) use services
      // that depend on HttpClient.
      imports: [App, RouterTestingModule, HttpClientTestingModule],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
