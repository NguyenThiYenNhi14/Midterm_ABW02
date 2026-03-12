import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Narbar1 } from './narbar1';

describe('Narbar1', () => {
  let component: Narbar1;
  let fixture: ComponentFixture<Narbar1>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Narbar1],
    }).compileComponents();

    fixture = TestBed.createComponent(Narbar1);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
