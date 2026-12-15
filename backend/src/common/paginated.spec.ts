import { likeTerm, paginate } from './paginated';

describe('paginate', () => {
  it('monta data e meta com o total de páginas arredondado para cima', () => {
    const result = paginate(['a', 'b'], 21, 2, 10);
    expect(result).toEqual({
      data: ['a', 'b'],
      meta: { page: 2, limit: 10, total: 21, totalPages: 3 },
    });
  });

  it('retorna zero páginas quando não há registros', () => {
    expect(paginate([], 0, 1, 10).meta.totalPages).toBe(0);
  });
});

describe('likeTerm', () => {
  it('envolve o termo com % e remove espaços das pontas', () => {
    expect(likeTerm('  hobbit ')).toBe('%hobbit%');
  });

  it('escapa os curingas do LIKE para a busca ser literal', () => {
    expect(likeTerm('50%_off\\')).toBe('%50\\%\\_off\\\\%');
  });
});
