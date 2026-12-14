<!--
Get your module up and running quickly.

Find and replace all on all files (CMD+SHIFT+F):
- Name: My Module
- Package name: my-module
- Description: My new Nuxt module
-->

# Quick Notes

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![Nuxt][nuxt-src]][nuxt-href]

My new Nuxt module for doing amazing things.

- [✨ &nbsp;Release Notes](/CHANGELOG.md)
<!-- - [🏀 Online playground](https://stackblitz.com/github/your-org/my-module?file=playground%2Fapp.vue) -->
<!-- - [📖 &nbsp;Documentation](https://example.com) -->

## Features

<!-- Highlight some of the features your module provide here -->
- ⛰ &nbsp;Foo
- 🚠 &nbsp;Bar
- 🌲 &nbsp;Baz

## Quick Setup

Install the module to your Nuxt application with one command:

```bash
npx nuxt module add my-module
```

That's it! You can now use My Module in your Nuxt app ✨

## Supabase playground

The playground uses Supabase Auth to sign in with email and password, then reads and saves each user's notes in a `notes` table.

1. Create a Supabase project and add an email/password user in **Authentication → Users**.
2. Create `playground/.env` with your project URL and publishable key (or legacy anon key):

   ```dotenv
   NUXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NUXT_PUBLIC_SUPABASE_KEY=your-publishable-key
   ```

   These values are used by the browser client, so never put a `service_role` key here.
3. Run `npm run dev` and sign in with the user you created.
4. In the Supabase SQL editor, create the notes table and enable row-level security:

   ```sql
   create table public.notes (
     id uuid primary key default gen_random_uuid(),
     owner_id uuid not null references auth.users (id) on delete cascade,
     text text not null,
     created_at timestamptz not null default now()
   );

   alter table public.notes enable row level security;

   create policy "Users can read their own notes"
     on public.notes for select to authenticated
     using ((select auth.uid()) = owner_id);

   create policy "Users can add their own notes"
     on public.notes for insert to authenticated
     with check ((select auth.uid()) = owner_id);
   ```


## Contribution

<details>
  <summary>Local development</summary>

  ```bash
  # Install dependencies
  npm install

  # Generate type stubs
  npm run dev:prepare

  # Develop with the playground
  npm run dev

  # Build the playground
  npm run dev:build

  # Run ESLint
  npm run lint

  # Run Vitest
  npm run test
  npm run test:watch

  # Release new version
  npm run release
  ```

</details>


<!-- Badges -->
[npm-version-src]: https://img.shields.io/npm/v/my-module/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/my-module

[npm-downloads-src]: https://img.shields.io/npm/dm/my-module.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/my-module

[license-src]: https://img.shields.io/npm/l/my-module.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/my-module

[nuxt-src]: https://img.shields.io/badge/Nuxt-020420?logo=nuxt
[nuxt-href]: https://nuxt.com
