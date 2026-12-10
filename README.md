# Secret Santa: one-time reveal links

Each person gets a personal link. They tap **Reveal**, see their name once, and the record is deleted from the database. The name is encrypted, and the key exists only in the part of the link after `#`, which is never sent to or stored on the server.

Group: `lib/config.ts`. Optional fixed pairs: the `FIXED_PAIRS` environment variable (e.g. `Alice:Bob`), kept out of the code.

---

## Deploy (about 15 minutes, free)

### 1. Supabase (the database)
1. Go to supabase.com, sign up, and click **New project**. Any name, any password, and pick the region closest to you (e.g. Mumbai).
2. When it's ready, open **SQL Editor → New query**, paste everything from `supabase/schema.sql`, and click **Run**.
3. Go to **Project Settings → API** (or **API Keys**) and copy:
   - **Project URL**: this is `SUPABASE_URL`
   - the **service_role** key (older projects) or the **Secret key** (`sb_secret_…`, newer projects): this is `SUPABASE_SERVICE_ROLE_KEY`

   Keep this key private. It only ever goes into Vercel.

### 2. GitHub (to hold the code)
1. github.com → **New repository** → name it `secret-santa` → public or private both work → Create.
2. Click **uploading an existing file** and drag in everything from this folder **except** `node_modules` and `.next`, if they're there. Commit.

### 3. Vercel (the website)
1. vercel.com → sign up with GitHub → **Add New → Project** → import `secret-santa`.
2. Before clicking Deploy, open **Environment Variables** and add:
   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | from step 1 |
   | `SUPABASE_SERVICE_ROLE_KEY` | from step 1 |
   | `ADMIN_PASSWORD` | anything you'll remember |
   | `FIXED_PAIRS` | optional, e.g. `Alice:Bob` |
3. **Deploy.** You'll get a URL such as `secret-santa-xyz.vercel.app`.

---

## Running the draw
1. Open `https://YOUR-URL.vercel.app/admin` and enter the admin password.
2. Tap **Run the draw**.
3. You get 10 links. Send each one with **WhatsApp** (opens with a ready message) or **Copy**.
   - The links are shown **only on that screen**. Send them all before closing it.
   - **Don't open anyone's link yourself.** Opening one burns it.
4. Come back to `/admin` any time to see who has revealed (never who drew whom).
5. After Christmas, tap **Wipe everything**.

If something goes wrong (a link was lost, a name was misspelled): fix `lib/config.ts` if needed, then **Redraw**. All old links stop working and you send new ones.

## How the "no traces" part works
- **Opening the link** only shows "Hi {name}!" and a button. WhatsApp's link preview can't burn it.
- **Tapping Reveal** deletes the row and returns it in one database step, so it can be read exactly once.
- The browser decrypts the name with the key from the `#…` part, then removes the key from the address bar.
- After that, the database holds nothing for that person. A second visit shows "already revealed".
- If someone sees "already revealed" without having opened the link, someone else opened it.

## Test locally (optional)
```
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000/admin
npm run test:draw            # checks the draw rules over 20,000 runs
```
