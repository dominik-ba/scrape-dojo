import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TranslocoModule } from '@jsverse/transloco';
import { ScrapeService } from '../../services/scrape.service';
import {
  BadgeComponent,
  EmptyStateComponent,
  SpinnerComponent,
} from '../shared';

/** Werte, mit denen ein Lauf gestartet wurde, und ihre Herkunft */
@Component({
  selector: 'app-run-parameters-view',
  imports: [
    BadgeComponent,
    EmptyStateComponent,
    SpinnerComponent,
    TranslocoModule,
  ],
  host: { class: 'block h-full overflow-y-auto p-4' },
  template: `
    @if (!runId()) {
      <app-empty-state
        size="sm"
        icon="SlidersHorizontal"
        [title]="'parameters.select_run' | transloco"
      />
    } @else if (parameters.isLoading()) {
      <div class="flex justify-center py-8"><app-spinner size="lg" /></div>
    } @else if (parameters.error()) {
      <app-empty-state
        size="sm"
        icon="SlidersHorizontal"
        [title]="'parameters.load_failed' | transloco"
      />
    } @else if (parameters.value(); as list) {
      <dl class="divide-y divide-dojo-border">
        @for (parameter of list; track parameter.name) {
          <div class="flex items-start justify-between gap-4 py-2 text-sm">
            <dt class="min-w-0">
              <span class="block text-dojo-text">{{
                parameter.label || parameter.name
              }}</span>
              @if (parameter.label) {
                <span class="block font-mono text-xs text-dojo-text-muted">{{
                  parameter.name
                }}</span>
              }
            </dt>
            <dd class="flex items-center gap-2 min-w-0">
              @if (parameter.source === 'secret') {
                <span class="text-dojo-text-muted">{{
                  'parameters.hidden' | transloco
                }}</span>
              } @else if (parameter.value === '') {
                <span class="text-dojo-text-muted">{{
                  'parameters.empty_value' | transloco
                }}</span>
              } @else {
                <span class="font-mono break-all text-dojo-text">{{
                  parameter.value
                }}</span>
              }
              <app-badge
                class="shrink-0"
                size="xs"
                [variant]="parameter.source === 'entered' ? 'info' : 'default'"
                >{{
                  'parameters.source.' + parameter.source | transloco
                }}</app-badge
              >
            </dd>
          </div>
        } @empty {
          <app-empty-state
            size="sm"
            icon="SlidersHorizontal"
            [title]="'parameters.none' | transloco"
          />
        }
      </dl>
    } @else {
      <app-empty-state
        size="sm"
        icon="SlidersHorizontal"
        [title]="'parameters.not_recorded' | transloco"
        [description]="'parameters.not_recorded_info' | transloco"
      />
    }
  `,
})
export class RunParametersViewComponent {
  private scrapeService = inject(ScrapeService);

  runId = input<string>();

  protected parameters = rxResource({
    params: () => this.runId(),
    stream: ({ params }) => this.scrapeService.getRunParameters(params),
  });
}
