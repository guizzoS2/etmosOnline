# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Responsive web app (React + Vite). Used on desktop and on phones; `public/sw.js` registers a service worker, but there is no native shell.

## Users

- **Players** of the Etmos tabletop RPG: keep their character sheets, roll dice from the sheet, follow their campaigns and talk in the campaign chat.
- **Game masters (GMs):** run campaigns, invite players by link, manage players, NPCs and creatures, roll for creatures and move magic cards on the shared board.
- **Admins:** run the platform itself: whitelist, user accounts, default limits and other admins.

Today access is closed (registration requires a whitelisted email). The plan is to open it to the public, so new players who have never seen the app, and may be new to Etmos itself, are a target audience.

## Product Purpose

A digital table for Etmos: everything a group needs to play (sheets, dice, magic cards, chat, bestiary, campaign management) in one place, saved in real time. Success means a group can run a whole session in the app without paper sheets or a separate dice bot.

## Positioning

A tool made for Etmos specifically: its sheet (Alma/Corpo/Mente, ferimentos, estresse, growth marks), its particle-based magic system (Funções, Objetos, Características, Complementos) and its rules are built in, rather than a generic virtual tabletop adapted to it.

## Operating Context

- Groups play both **online** (remote session, the app is the table: sheet, dice, chat) and **in person** (same room, phones used for sheets and rolls).
- Sessions last hours; players glance at the sheet and roll repeatedly, the GM switches between players, creatures and the board.
- Interface language: Brazilian Portuguese.

## Capabilities and Constraints

- Auth with whitelist gate (to be revisited when opening to the public), session timeout 1h idle / 24h max.
- Characters (players and NPCs) with autosave; per-user limits on characters and campaigns.
- Campaigns: invite link, join requests, public campaign board, GM management page, live board of magic cards, campaign chat with dice rolls (public or private to GM).
- Community bestiary: public and private creatures, votes, favorites.
- Direct messages between users.
- Admin panel: users (deactivate/reactivate, reset password, purge content), whitelist, default limits, create admin, audit log.
- Backend: Firebase Auth + Firestore with security rules; hosting on Netlify.
- Open decisions: how registration works once the app is public (whitelist removal or invite flow); whether manually deselected complements should stay deselected.

## Brand Commitments

- **Unofficial fan content.** Etmos is a product of the publisher Balde Galáctico and its creators; the app must say so ("EtmosOnline is unofficial Fan Content") and must never present itself as official or imply endorsement.
- Name: Etmos Online / EtmosOnline.
- The Landing and Auth screens are the current visual reference (see `ai/design-system.md`); other screens still mix older styles.

## Evidence on Hand

- Real game content: magic particle data in `src/lib/magicCardsData.ts`, particle images in `public/img`, avatars in `public/img/avatar`.
- No testimonials, user counts, press or reviews exist. Do not invent any.

## Product Principles

1. **The session comes first.** Anything used mid-game (sheet, dice, chat, board) must be fast to read and one tap away, on a phone as well as a desktop.
2. **Faithful to Etmos.** Use the system's own terms and rules; do not genericize them into another RPG's vocabulary.
3. **Honest fan tool.** Never claim official status, invent social proof or overstate features.
4. **Ready for newcomers.** As the app opens to the public, a first-time player should understand what to do without a GM explaining the interface.
5. **Players own their data.** Saving is automatic and visible; destructive actions are confirmed.
