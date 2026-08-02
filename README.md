# News Portal — React frontend

A React (Vite) single-page app consuming the existing News_Portal.Web API,
replacing the earlier ASP.NET MVC client.

## Setup

```bash
npm install
npm run dev
```

Runs at http://localhost:5173. The API is expected at `https://localhost:7290`
(see `src/api/client.js` — change `API_BASE` if yours runs elsewhere). Since
the API and dev server are on different origins, make sure CORS is enabled
on the API for `http://localhost:5173`.

## Auth

JWT is stored in `localStorage` (`token`, `profileId`) and decoded client-side
in `src/context/AuthContext.jsx` to get userId/name/role/profileId — no
server-side session needed since this is a pure SPA.

## Known API limitations (not bugs in this frontend)

- **No single-post lookup for news.** `NewsPostDto` (the feed shape) has no
  ID, and `GetMessage{postId}` actually returns *comments*, not the post.
  So `/news/manage` requires pasting in a Post ID by hand.
- **Ad posts show up under the "Ad" category** in the regular news feed,
  since `CreateAdPostAsync` forces `Category = "Ad"` and never returns the
  new post's ID.
- **`TimeFrequency` isn't implemented** — checked the actual service code,
  it's a duplicate of `PostSearch/search`, not a distinct feature.

## Real-time chat (SignalR)

Conversations use `@microsoft/signalr` (`src/api/signalr.js`) to connect to
`/messageHub`, join a group per conversation, and receive messages live —
no reload/polling. This requires three backend fixes that are **not**
optional (the frontend won't work without them):

1. **`MessagesController.SendMessage` wasn't persisting messages** — the
   `AddMessageAsync` call was commented out. Fixed: it's called before the
   SignalR broadcast now, so `GetMessageByConv` (message history) actually
   has something to return after a reload.
2. **No way for a client to join a conversation's SignalR group** — the hub
   broadcasts to `Clients.Group(conversationId)` but had no method to add a
   connection to that group. Added `JoinConversation`/`LeaveConversation` to
   `MessageService : Hub`.
3. **Event name mismatch** — the REST path broadcast `"RecieveMessage"`
   (typo) while the hub's own methods broadcast `"ReceiveMessage"`. Both are
   now `"ReceiveMessage"` with the same payload shape:
   `{id, content, sentAt, senderId, senderName, conversationId}`.
4. **Fixed a data leak while in there**: `GetMessageByConv` was returning
   raw `Message` entities with `.Include(m => m.Sender)` — meaning the full
   `User` object, password hash included, was going out over the wire. Now
   projected to a plain DTO.

See the conversation with your backend project for the exact file diffs
(`News_Portal.Application/Service/MessageService.cs` and
`News_Portal.Web/Controllers/MessagesController.cs`).

## Structure

- `src/api/` — axios client + JSON field helpers (API casing is inconsistent
  across endpoints, so `str()`/`pick()`/`asArray()` do case-insensitive lookups)
- `src/context/AuthContext.jsx` — JWT session state
- `src/components/` — Navbar, ProtectedRoute
- `src/pages/` — one file per route, grouped by feature (News, PersonalPost,
  Profile, Friends, Matches, Notifications, Discover, Users, Conversations)
