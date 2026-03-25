import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingPosts } from './pending-posts';

describe('PendingPosts', () => {
  let component: PendingPosts;
  let fixture: ComponentFixture<PendingPosts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingPosts],
    }).compileComponents();

    fixture = TestBed.createComponent(PendingPosts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
