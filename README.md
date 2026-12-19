# Leaf Me Alone

**SCI 6492 Quantitative Aesthetics · Harvard GSD · Fall 2026**
Qianyu Tang & Alice Hu

Does a plant's shape tell you what it is for? We measured leaves, roots and fruits
against three uses — eaten, used as medicine, known to be poisonous — and built a
garden where four regional readers argue over plants you sculpt yourself.

> **Never eat or use a plant because of it.** Every reading comes from a statistical
> model fitted to trait databases, with weak to moderate evidence (leave-genus-out
> cross-validated AUC 0.62 to 0.77). A score says how often local plants of that shape
> carry that use, not what any real plant does. Do not eat or treat anything on the
> basis of these pages.

## What is here

| Path | What it is |
|---|---|
| `index.html` | Sends the visitor straight into the garden |
| `03_Game/clay-plant-garden/` | The garden game: sculpt a plant, plant it, hear it read |
| `04_Trait_Spaces/` | Leaf, root and fruit trait spaces, one HTML file each |
| `01_Presentation/` | The final presentation (PDF) |
| `02_Demo_Video/` | A recorded walkthrough |
| `supabase/schema.sql` | The one table the shared garden needs |
| `03_Game/clay-plant-garden/jury/judges.js` | The four fitted judges and the 154-species table |

Everything runs as plain static files. Opening `index.html` from disk works too,
except for the shared garden, which needs the page to be served over http(s).

## Putting it online

### 1. Push it to GitHub

```bash
cd Leaf_Me_Alone_Qianyu_Alice
git init
git add .
git commit -m "Leaf Me Alone"
git branch -M main
git remote add origin https://github.com/<your-username>/leaf-me-alone.git
git push -u origin main
```

### 2. Turn on Pages

On the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The workflow in `.github/workflows/pages.yml` does the rest; the first build takes a
minute or two. The site then lives at
`https://<your-username>.github.io/leaf-me-alone/`.

### 3. Let visitors' plants stay in the garden

Without this step the game works exactly as it always has, except that a visitor's
plants are kept in their own browser only. With it, every plant anyone grows is saved
and grows back for everyone.

1. Make a free project at [supabase.com](https://supabase.com) (the free tier is
   plenty: a plant is about 7 KB).
2. **SQL Editor → New query**, paste all of `supabase/schema.sql`, **Run**.
3. Copy two values: the **API URL** from **Project Settings → Integrations →
   Data API**, and the **publishable key** (it begins `sb_publishable_`) from
   **Project Settings → API Keys**. On an older project the legacy **anon** key,
   beginning `eyJ`, works just as well — both act as the `anon` role, which is
   what the policies in `schema.sql` are written for.
4. Put both into `03_Game/clay-plant-garden/garden/config.js`:

   ```js
   window.GARDEN_CLOUD = {
     url: 'https://abcdefghijkl.supabase.co',
     key: 'sb_publishable_...',   // the publishable key, never a secret one
     show: 24,
     ask_name: true
   };
   ```

5. Commit and push. Pages rebuilds, and the garden is shared.

**About that key.** The publishable key is made to sit in a web page; it is not a password.
What anyone holding it may do is decided entirely by the policies in `schema.sql`,
which allow exactly two things: add a plant, and read the garden. No visitor can
change or delete a plant, their own included — you can, from the Supabase dashboard.
A **secret** key (`sb_secret_`, or the legacy `service_role`) is a password: never put
one in this repository or in any page.

## How the shared garden works

- A plant is saved the moment it is planted: the three outlines a visitor sculpted
  (leaf, fruit, root), the form, density and colour settings, where it stands, the
  nickname they chose, and the reading the four judges gave it.
- That reading is real. The page measures the four traits the fitted judges take —
  habit (plant form plus root type), leaf class, fruit size and fruit colour — from
  the plant as sculpted, and runs the models in `jury/judges.js`, which are the
  judge files from the model build, unchanged. The same code reproduces all 828
  stored readings of the 69 library plants exactly. Evidence is weak to moderate:
  leave-genus-out CV AUC 0.62 to 0.77, so a score says how often local plants of
  that shape carry that use, not what this plant does.
- When the garden opens, the most recent plants (`show`, 24 by default) are grown
  back and placed in free plots.
- Nicknames are capped at 20 characters, stripped of markup, and only ever written
  into the page as text.

Caps are set in two places: `show` in `config.js`, and the row size and nickname
length in `schema.sql`.

## Tidying the garden

From the Supabase SQL editor:

```sql
delete from public.garden_plants where id = 123;
delete from public.garden_plants where created_at < now() - interval '30 days';
```

## Sources

Trait data: PFAF, AusTraits, GRooT, BIEN and a TRY-derived leaf set. Each trait space
carries its own source note and method. Fonts: Jeju Hallasan, Island Moments.
