function randomInt(max: number) {
  const range = 2 ** 32;
  const sample = new Uint32Array(1);
  do {
    crypto.getRandomValues(sample);
  } while (sample[0] >= range - (range % max));
  return sample[0] % max;
}

export function draw(ids: string[], couples: string[][]) {
  const free = new Set(ids);
  if (
    ids.length < 3 ||
    ids.length > 30 ||
    free.size !== ids.length ||
    ids.includes("")
  )
    throw Error("Escolha de 3 a 30 participantes distintos.");
  const pairs = couples.map((pair) => {
    if (pair.length !== 2 || !pair.every((id) => free.delete(id)))
      throw Error("Confira os casais.");
    return randomInt(2) ? [...pair].reverse() : [...pair];
  });
  if (ids.length === 3 && pairs.length)
    throw Error("Com três pessoas e um casal, não há sorteio possível.");
  function shuffle<T>(a: T[]) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // Em um ciclo único de pelo menos três pessoas nunca há troca recíproca.
  for (let i = 0; i < 128; i++) {
    const ring = shuffle([...ids]);
    const result = new Map(
      ring.map((id, k) => [id, ring[(k + 1) % ring.length]]),
    );
    if (pairs.every(([a, b]) => result.get(a) !== b && result.get(b) !== a))
      return result;
  }
  shuffle(pairs);
  const singles = shuffle([...free]);
  const order = [
    ...pairs.map((p) => p[0]),
    ...singles.splice(0, pairs.length === 1 ? 1 : 0),
    ...pairs.map((p) => p[1]),
    ...singles,
  ];
  return new Map(order.map((id, i) => [id, order[(i + 1) % order.length]]));
}
