import * as signalR from "@microsoft/signalr";

const HUB_URL = "https://localhost:7290/messageHub";

let connection = null;
let starting = null;

// One shared connection for the whole app - conversations join/leave SignalR
// groups on top of it rather than each opening their own socket.
export function getHubConnection() {
  if (connection) return connection;

  connection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, {
      // The API's JWT middleware reads the token from ?access_token= for the
      // /messageHub path specifically (see Program.cs OnMessageReceived) -
      // accessTokenFactory wires that up automatically for every transport.
      accessTokenFactory: () => localStorage.getItem("token") || "",
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  return connection;
}

// Starting a HubConnection twice concurrently throws - this makes sure every
// caller shares one in-flight start() promise instead of racing.
export async function ensureConnected() {
  const conn = getHubConnection();
  if (conn.state === signalR.HubConnectionState.Connected) return conn;
  if (!starting) {
    starting = conn.start().finally(() => {
      starting = null;
    });
  }
  await starting;
  return conn;
}

export async function joinConversation(conversationId) {
  const conn = await ensureConnected();
  await conn.invoke("JoinConversation", conversationId);
}

export async function leaveConversation(conversationId) {
  if (!connection || connection.state !== signalR.HubConnectionState.Connected) return;
  try {
    await connection.invoke("LeaveConversation", conversationId);
  } catch {
    // connection may already be closing - safe to ignore
  }
}
