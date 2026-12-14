import { z } from "zod";

export const loanSchema = z.object({
  book_id: z.string().uuid("Alege o carte."),
  borrowed_at: z.string().min(1, "Alege data împrumutului."),
  due_date: z.string().min(1, "Alege data returnării."),
  notes: z.string().max(500, "Maximum 500 de caractere.").optional(),
}).refine((v) => v.due_date >= v.borrowed_at, {
  message: "Returnarea nu poate fi înainte de împrumut.", path: ["due_date"],
});