<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Sign-in uses Lovable Auth (managed accounts, hosted pages); never call supabase.auth. Why: Lovable Auth owns identity on this project.
- Each signed-in user gets a `profiles` row from the session hook in src/integrations/auth/auth.server.ts. Why: the readers list is built from profiles.
- Library data (books, loans, profiles) is read in the browser through the Cloud client with React Query (src/lib/library.ts); RLS limits loan writes to the owner. Why: queries must carry the signed-in user's token.
- UI copy is Romanian. Why: the app's audience is Romanian.
- The header prefers the signed-in reader's profiles.display_name over the identity name. Why: reader names must match the library list and detail pages.
- Primary BiblioFlow routes are /borrow, /users, /users/$userId and /auth; Romanian legacy routes redirect to them. Why: existing links must continue to open the same records.
- Keep book metadata in books and loan ownership/dates in loans; derive display status with lib/loan-status.ts. Why: normalized data avoids conflicting titles and stale overdue statuses.
- The in-app auth page collects email only; credentials remain on Lovable Auth hosted pages. Why: the managed identity provider owns credential verification.
- Reuse lib/page-meta.ts for new page metadata. Why: the brand and share descriptions stay consistent.
- Validate borrow-form dates with lib/loan-schema.ts. Why: the UI and tests must share the same date-order rule.
