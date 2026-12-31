import { Scrape } from '../types/scrape.interface';

/** Key of the `scrape_data` row that holds the parameters of a run */
export const RUN_PARAMETERS_KEY = '__parameters';

export type RunParameterSource = 'default' | 'entered' | 'stored' | 'secret';

export interface RunParameter {
  name: string;
  label?: string;
  source: RunParameterSource;
  /** Missing for secrets: only the fact that one was used is recorded */
  value?: string | number | boolean;
}

/**
 * Lists the values a run uses for the variables of its workflow.
 *
 * Defaults are copied to the variables table at startup and the run dialog sends
 * them back, so only a comparison with the workflow definition tells them apart.
 */
export function buildRunParameters(
  scrape: Scrape,
  previousData: Map<string, any>,
  entered: Record<string, any> = {},
  secretNames: ReadonlySet<string> = new Set(),
): RunParameter[] {
  return (scrape.metadata?.variables ?? []).map((variable) => {
    const { name, label } = variable;
    if (
      variable.secretRef ||
      variable.type === 'password' ||
      secretNames.has(name)
    ) {
      return { name, label, source: 'secret' };
    }

    const value = previousData.get(`var_${name}`) ?? '';
    let source: RunParameterSource = 'stored';
    if (String(value) === String(variable.default ?? '')) source = 'default';
    else if (entered[name] !== undefined) source = 'entered';
    return { name, label, source, value };
  });
}
