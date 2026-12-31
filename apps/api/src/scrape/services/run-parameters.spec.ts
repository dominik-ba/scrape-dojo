import { buildRunParameters } from './run-parameters';

describe('buildRunParameters', () => {
  const build = (
    variable: any,
    value: any,
    entered?: Record<string, any>,
    secretNames?: Set<string>,
  ) =>
    buildRunParameters(
      { id: 'shop', steps: [], metadata: { variables: [variable] } } as any,
      new Map([[`var_${variable.name}`, value]]),
      entered,
      secretNames,
    )[0];

  it('should return an empty list for a workflow without variables', () => {
    expect(
      buildRunParameters({ id: 'shop', steps: [] } as any, new Map()),
    ).toEqual([]);
  });

  it('should mark a value that differs from the default as entered', () => {
    const variable = { name: 'startPage', type: 'number', default: 1 };
    expect(build(variable, 2, { startPage: 2 })).toEqual({
      name: 'startPage',
      label: undefined,
      source: 'entered',
      value: 2,
    });
  });

  it('should recognize a default sent by the run dialog or read as text', () => {
    const variable = { name: 'startPage', type: 'number', default: 1 };
    expect(build(variable, 1, { startPage: 1 }).source).toBe('default');
    expect(build(variable, '1').source).toBe('default');
  });

  it('should record an empty value without a default as default', () => {
    const variable = { name: 'year', type: 'string' };
    expect(build(variable, undefined)).toMatchObject({
      source: 'default',
      value: '',
    });
  });

  it('should mark a changed value from the variables table as stored', () => {
    const variable = { name: 'region', type: 'string', default: 'de' };
    expect(build(variable, 'at').source).toBe('stored');
  });

  it.each([
    ['secretRef', { name: 'login', type: 'string', secretRef: 'LOGIN' }],
    ['password type', { name: 'login', type: 'password' }],
    ['linked variable', { name: 'login', type: 'string' }],
  ])('should never record the value of a secret (%s)', (_, variable) => {
    const parameter = build(
      variable,
      '<<fixture-not-a-real-secret>>',
      { login: '<<fixture-not-a-real-secret>>' },
      new Set(variable.type === 'string' ? ['login'] : []),
    );
    expect(parameter).toEqual({
      name: 'login',
      label: undefined,
      source: 'secret',
    });
  });
});
