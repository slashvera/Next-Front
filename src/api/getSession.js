export async function getSession() {
  const res = await fetch("/api/auth/session");
  const session = await res.json();
  return Object.keys(session).length > 0 ? session : null;
}
