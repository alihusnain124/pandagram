# Pandagram

Make someone a New Year surprise with your words, pictures and little games, and send it as a link.
The name is panda + telegram. Change it in `src/lib/brand.ts`.

## Run it

```bash
npm install
cp .env.local.example .env.local   # then set MAKER_KEY in it
npm run dev
```

Open http://localhost:3000. Type your `MAKER_KEY` to get in. No database or account is needed.

## How it works

- `/` is the wish maker. It and picture uploads need the key in `MAKER_KEY`; a browser stays signed
  in for 30 days, and changing the key signs everyone out.
- `/w#<code>` is what the recipient opens, without any key.
- The recipient taps an envelope, enters a four-digit code (optional), then goes through up to 12
  screens: greeting, big words, pictures, spin the wheel, balloons, stars, scratch card, flip cards, letter,
  question and finale.
- The maker picks any of six songs, which play one after another. They are synthesised in
  `src/features/wishes/music.ts` from old, out-of-copyright melodies (and one original), so there are
  no audio files. To add one, add its id to the end of `SONGS` in `wish.ts` and its notes to `SONG`.
- The code and its hint are part of the link, so the code is a game, not real security.
- The words are stored in the part of the link after `#`, which browsers don't send to the server.
  Anyone with the link can see the wish, and a made link can't be edited or revoked.
- Pictures are shrunk in the browser (which also removes their location data), then stored by
  `src/lib/photo-store.ts`: in `.data/photos` locally, or in a private Vercel Blob store when
  `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID` is set. The link holds only their random ids.
- Uploads need the maker key but have no limit, and pictures are never deleted automatically.
- The opening time uses the recipient's clock. It is a surprise, not a security feature.
- "Wishes you've made" is kept in the browser's local storage.

## Where things are

| Path                              | What it holds                                    |
| --------------------------------- | ------------------------------------------------ |
| `src/features/wishes/wish.ts`     | Wish model, link encoding and decoding, dates    |
| `src/features/wishes/messages.ts` | Suggested messages by occasion and relation      |
| `src/features/wishes/themes.ts`   | Card colours                                     |
| `src/features/wishes/art.ts`      | Card illustration, shared by screen and PNG      |
| `src/features/wishes/slice.ts`    | Redux state for the draft and made wishes        |
| `src/components/wish/scenes/`     | One component per kind of screen                 |
| `src/components/wish/`            | Editor, envelope and code, story player, sharing |

`OCCASIONS`, `THEMES` and `SCREEN_KINDS` in `wish.ts` are stored in links by position: only add to the end.

## Deploying

Set `MAKER_KEY` in the host's environment settings, or nobody can make wishes.

On Vercel, connect a **private** Blob store to the project first, or picture uploads will fail.
Other hosts need a persistent disk for `.data/photos`, and need `NEXT_PUBLIC_SITE_URL` set to your public address before building, so link previews in chat apps can show their picture.

## Checks

```bash
npm test
npm run lint
npm run build
```

Built on [nextjs-starter](https://github.com/alihusnain124/nextjs-starter) by Ali Husnain. Its
example `posts` feature, axios client and `/dashboard` guard are still here, unused.
