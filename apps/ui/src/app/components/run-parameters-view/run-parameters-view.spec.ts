import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { RunParameter } from '@scrape-dojo/shared';
import { Observable, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import en from '../../../assets/i18n/en.json';
import { ScrapeService } from '../../services/scrape.service';
import { RunParametersViewComponent } from './run-parameters-view';

describe('RunParametersViewComponent', () => {
  const show = async (response: Observable<RunParameter[] | null>) => {
    TestBed.configureTestingModule({
      imports: [
        RunParametersViewComponent,
        TranslocoTestingModule.forRoot({
          langs: { en },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        {
          provide: ScrapeService,
          useValue: { getRunParameters: () => response },
        },
      ],
    });
    const fixture = TestBed.createComponent(RunParametersViewComponent);
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  };

  beforeEach(() => TestBed.resetTestingModule());

  it('should show values with their source and hide secrets', async () => {
    const text = await show(
      of<RunParameter[]>([
        { name: 'startPage', source: 'entered', value: 2 },
        { name: 'targetYear', label: 'Year', source: 'default', value: '' },
        { name: 'password', source: 'secret' },
      ]),
    );
    expect(text).toMatch(/startPage\s*2\s*Entered/);
    expect(text).toMatch(/Year\s*targetYear\s*\(empty\)\s*Default/);
    expect(text).toMatch(/password\s*hidden\s*Secret/);
  });

  it('should tell runs without a record from workflows without parameters', async () => {
    expect(await show(of(null))).toContain('Not recorded');
    TestBed.resetTestingModule();
    expect(await show(of([]))).toContain('has no parameters');
  });

  it('should report a failed request', async () => {
    const text = await show(throwError(() => new Error('offline')));
    expect(text).toContain('could not be loaded');
  });
});
