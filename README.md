# Leaf Me Alone

**SCI 6492 Quantitative Aesthetics · Harvard GSD · Fall 2026**
Qianyu Tang & Alice Hu

Does a plant's shape tell you what it is for? We measured leaves, roots and fruits
against three uses — eaten, used as medicine, known to be poisonous — and built a
garden where four regional readers argue over plants you sculpt yourself.

> **Never eat or use a plant because of it.** The readings come from statistical
> models fitted to trait databases, and the scores a sculpted plant receives are
> invented. Do not eat or treat anything on the basis of these pages.

## What is here

| Path | What it is |
|---|---|
| `index.html` | The landing page the site opens on |
| `03_Game/clay-plant-garden/` | The garden game: sculpt a plant, plant it, hear it read |
| `04_Trait_Spaces/` | Leaf, root and fruit trait spaces, one HTML file each |
| `01_Presentation/` | The final presentation (PDF) |
| `02_Demo_Video/` | A recorded walkthrough |
| `supabase/schema.sql` | The one table the shared garden needs |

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
3. **Project Settings → Data API**, copy the **Project URL** and the
   **anon / public** key.
4. Put both into `03_Game/clay-plant-garden/garden/config.js`:

   ```js
   window.GARDEN_CLOUD = {
     url: 'https://abcdefghijkl.supabase.co',
     key: 'eyJhbGciOi...',     // the anon / public key
     show: 24,
     ask_name: true
   };
   ```

5. Commit and push. Pages rebuilds, and the garden is shared.

**About that key.** The anon key is made to sit in a web page; it is not a password.
What anyone holding it may do is decided entirely by the policies in `schema.sql`,
which allow exactly two things: add a plant, and read the garden. No visitor can
change or delete a plant, their own included — you can, from the Supabase dashboard.
The **service_role** key is a password: never put it in this repository or in any page.

## How the shared garden works

- A plant is saved the moment it is planted: the three outlines a visitor sculpted
  (leaf, fruit, root), the form, density and colour settings, where it stands, the
  nickname they chose, and the reading the four judges gave it.
- The judges' scores for a sculpted plant are invented, seeded from the plant itself.
  Saving the reading alongside the plant is what makes every visitor see the same
  judgement of it rather than a new one each time.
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
