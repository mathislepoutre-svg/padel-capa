import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfettiOverlay } from './confetti-overlay';

describe('ConfettiOverlay', () => {
  let component: ConfettiOverlay;
  let fixture: ComponentFixture<ConfettiOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfettiOverlay]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfettiOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
