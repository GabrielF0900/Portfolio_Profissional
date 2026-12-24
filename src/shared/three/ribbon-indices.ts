/** Triângulos de uma fita: a cada passo há dois vértices, um em cada borda. */
export function appendRibbonIndices(indices: number[], firstVertex: number, steps: number): void {
  for (let step = 0; step < steps; step++) {
    const vertex = firstVertex + step * 2;
    indices.push(vertex, vertex + 1, vertex + 2, vertex + 1, vertex + 3, vertex + 2);
  }
}
