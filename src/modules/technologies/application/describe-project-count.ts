/** "1 projeto", "4 projetos" ou nada, quando nenhum projeto lista a tecnologia. */
export function describeProjectCount(count: number): string | null {
  if (count === 0) return null;
  return count === 1 ? "1 projeto" : `${count} projetos`;
}
