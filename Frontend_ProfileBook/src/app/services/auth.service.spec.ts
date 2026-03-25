import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should save session to localStorage', () => {
    const mockAuth = {
      token: 'test-token',
      userId: 1,
      username: 'testuser',
      email: 'test@test.com',
      role: 'User',
      profileImage: ''
    };
    service.saveSession(mockAuth);
    expect(localStorage.getItem('token')).toBe('test-token');
    expect(localStorage.getItem('username')).toBe('testuser');
    expect(localStorage.getItem('role')).toBe('User');
  });

  it('should return true when token exists', () => {
    localStorage.setItem('token', 'test-token');
    expect(service.isLoggedIn()).toBeTruthy();
  });

  it('should return false when token does not exist', () => {
    localStorage.removeItem('token');
    expect(service.isLoggedIn()).toBeFalsy();
  });

  it('should return true for admin role', () => {
    localStorage.setItem('role', 'Admin');
    expect(service.isAdmin()).toBeTruthy();
  });

  it('should return false for non-admin role', () => {
    localStorage.setItem('role', 'User');
    expect(service.isAdmin()).toBeFalsy();
  });

  it('should clear localStorage on logout', () => {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('username', 'testuser');
    service.logout();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should get correct userId', () => {
    localStorage.setItem('userId', '5');
    expect(service.getUserId()).toBe(5);
  });
});
