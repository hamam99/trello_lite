# Level 2 — Auth

## Brief

The app has no concept of a user. Everything on screen belongs to whoever is holding
the phone. Add accounts: sign up, log in, log out, persist a session securely, guard the
screens behind it, and scope boards to the user who owns them.

This level is mostly architecture, not screens. Where does auth state live? How do
protected routes work in React Navigation? What happens to the UI while the token
refreshes, or while the stored session is being loaded at cold start? Get those wrong
and you get flashes of the login screen, requests that fire before a token exists, and
a "remember me" that forgets.

### User stories

- As a new user, I can create an account and land on an empty board list.
- As a user, I can log in with my credentials and see only my boards.
- As a user, I can log out, and logging out returns me to the login screen and clears
  my session.
- As a user, if I kill and reopen the app, I stay logged in without re-entering
  credentials.
- As a user, my session token is stored securely, not in plain, world-readable storage.
- As a user, if my token expires, I am sent back to login rather than seeing broken
  screens or silent failures.

## Key challenge

Auth state architecture, token refresh, and navigation guards. The subtle part is the
**cold-start race**: the stored token has to be read before you decide which stack to
show, or the user sees a flicker of the wrong screen.

## Acceptance criteria

- [ ] Sign-up creates an account and signs the user in.
- [ ] Login rejects bad credentials with a visible error and accepts good ones.
- [ ] Logout clears the session and returns to the unauthenticated stack.
- [ ] The app boots into the authenticated stack when a valid session exists, with no
      login-screen flash.
- [ ] An expired or invalid token routes the user back to login.
- [ ] Boards, lists and cards are scoped per user: user A cannot see user B's boards.
- [ ] Tokens are stored with secure storage (e.g. Keychain/Keystore via
      `react-native-keychain`), not AsyncStorage.
- [ ] No board/list/card API call fires before a token is present.
- [ ] `bun run typecheck`, `bun run lint` and `bun run test` pass.
- [ ] Tests cover the guard logic (unauthenticated → login, authenticated → boards) and
      the token-storage abstraction with a fake.

## Backend changes

- `POST /auth/signup`, `POST /auth/login` → return a token and a user object.
- `POST /auth/logout` → invalidates the token (mock: remove it from an in-memory set).
- `POST /auth/refresh` → returns a new token for a valid refresh token.
- Require `Authorization: Bearer <token>` on board/list/card routes; return `401`
  without it.
- Add `userId` to boards and filter list/card responses to the caller's boards.
- Document the token lifetime so developers can test expiry.

## Reference solution (locked)

Unlocks when you declare Level 2 complete. Ships as a diff against Level 1's code with
comparison notes covering: where auth state lives, how the navigation guard avoids the
cold-start flash, token storage/refresh trade-offs, and how per-user scoping was pushed
into the data layer rather than the screens.
