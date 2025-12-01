import Cell from "./components/Cell"

const API = 'https://mlleda-backend.serveo.net'

let SESSION_ID = null;
async function getSessionId() {
  if (SESSION_ID) return SESSION_ID;
  try {
    const fromStorage = localStorage.getItem('session_id');
    if (fromStorage) {
      SESSION_ID = fromStorage;
      return SESSION_ID;
    }
  } catch (_) {}
  const res = await fetch(`${API}/new-session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  } );
  if (!res.ok) throw new Error('Failed to create session');
  const data = await res.json();
  SESSION_ID = data.session_id;
  localStorage.setItem('session_id', SESSION_ID);
  return SESSION_ID;
}

async function withSession(urlPath) {
  const sessionId = await getSessionId();
  const joiner = urlPath.includes('?') ? '&' : '?';
  return `${API}${urlPath}${joiner}session_id=${encodeURIComponent(sessionId)}`;
}

export async function runCell(action, params, idx, description, subtask) {
  const url = await withSession('/run');
  console.log("url", action, params, idx);

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, params, idx, description, subtask })
  });

  if (!res.ok) {
    let errorMessage = 'Failed to run';

    try {
      const errorData = await res.json();
      if (errorData.detail) {
        errorMessage = errorData.detail;   // grab FastAPI detail message
      }
    } catch {
      // if not JSON, fallback to plain text
      errorMessage = await res.text();
    }

    alert("Error: " + errorMessage);       // 👈 popup with exact backend error
    throw new Error(errorMessage);         // keep throwing so caller knows
  }

  return res.json();
}


export async function removeCell(idx) {
  const url = await withSession('/remove-cell');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idx })
  })
  if (!res.ok) throw new Error('Failed to remove cell')
  return res.json()
}

export async function resetSession() {
  const url = await withSession('/reset-session');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error('Failed to reset session')
  return res.json();
}

export async function fetchColumns(cells) {
  const url = await withSession('/columns');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cells })
  })
  if (!res.ok) throw new Error('Failed to fetch columns')
  return res.json()
}

export async function fetchTableColumns(table, index) {
  console.log("API fetchTableColumns", table, index)
  const url = await withSession('/tablecolumns');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ table, index })
  })
  if (!res.ok) throw new Error('Failed to fetch columns')
  return res.json()
}

export async function submitNotebook(cells) {
  const url = await withSession('/submit');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cells })
  })
  if (!res.ok) {
    let errorMessage = 'Submit failed';

    try {
      const errorData = await res.json();
      if (errorData.detail) {
        errorMessage = errorData.detail; // grab FastAPI detail message
      }
    } catch (e) {
      // if not JSON, fallback to plain text
      errorMessage = await res.text();
    }

    // alert("Error: " + errorMessage);
    throw new Error(errorMessage); // keep throwing so caller knows
  }

  const blob = await res.blob();
  return blob;
}

export async function fetchUniqueValues({ table, column, search = '', idx = -1, limit = null }) {
  const body = { table, column, search, idx };
  if (limit !== null) body.limit = limit;
  const url = await withSession('/unique-values');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error('Failed to fetch unique values')
  return res.json()
}
