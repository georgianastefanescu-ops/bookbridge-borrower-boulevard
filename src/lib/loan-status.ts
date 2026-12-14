export function loanStatus(returnedAt: string | null, dueDate: string, today: string) {
  if (returnedAt) return "Returnată";
  return dueDate < today ? "Întârziată" : "Activă";
}