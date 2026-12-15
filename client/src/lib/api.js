const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

let accessToken = null;
let refreshPromise = null;
let handleLoginNeeded = () => window.location.assign('/login');

export function setAccessToken(token) {
  accessToken = token;
}

export function setLoginNeededHandler(handler) {
  handleLoginNeeded = handler;
}

class ApiRequestError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const NO_SERVER_MESSAGE = 'We could not reach the server. Check your connection and try again.';

async function send(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      credentials: 'include', // sends the httpOnly refresh cookie
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiRequestError(0, NO_SERVER_MESSAGE);
  }
}

// Anything but JSON (such as a proxy error page) means the server could not be reached.
async function readAnswer(response) {
  try {
    return await response.json();
  } catch {
    throw new ApiRequestError(response.status, NO_SERVER_MESSAGE);
  }
}

// One refresh at a time: two calls with the same cookie would cancel each other.
// Gives { accessToken, user }, or null when the person must log in again.
function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/auth/refresh`, { method: 'POST', credentials: 'include' })
      .then(async (response) => {
        if (!response.ok) return null;
        const answer = await response.json();
        setAccessToken(answer.data.accessToken);
        return answer.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function sendWithLogin(path, options) {
  // Without a token a 401 is the real answer (a wrong login), so it is shown as it is.
  const wasTokenSent = accessToken !== null;
  const response = await send(path, options);
  if (response.status !== 401 || !wasTokenSent) return response;

  const session = await refreshAccessToken();
  if (!session) {
    handleLoginNeeded();
    throw new ApiRequestError(401, 'You need to log in first.');
  }
  return send(path, options);
}

export async function api(path, options = {}) {
  const response = await sendWithLogin(path, options);
  if (response.status === 204) return null;
  const answer = await readAnswer(response);
  if (!response.ok) {
    throw new ApiRequestError(response.status, answer.error.message, answer.error.details);
  }
  return answer;
}

export function apiUrl(path) {
  return `${BASE_URL}${path}`;
}

export async function fetchFile(path) {
  const response = await sendWithLogin(path, {});
  if (!response.ok) {
    const answer = await readAnswer(response);
    throw new ApiRequestError(response.status, answer.error.message, answer.error.details);
  }
  return response.blob();
}

// After a reload the token is gone but the refresh cookie is not. Gives the user, or null.
export async function restoreSession() {
  const session = await refreshAccessToken();
  return session ? session.user : null;
}

// XMLHttpRequest, because fetch cannot report upload progress. onProgress gets 0 to 100.
export function uploadWithProgress(path, formData, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', `${BASE_URL}${path}`);
    request.withCredentials = true;
    if (accessToken) {
      request.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    }

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onerror = () => reject(new ApiRequestError(0, NO_SERVER_MESSAGE));
    request.onload = () => {
      let answer;
      try {
        answer = JSON.parse(request.responseText);
      } catch {
        reject(new ApiRequestError(request.status, NO_SERVER_MESSAGE));
        return;
      }
      if (request.status >= 400) {
        reject(new ApiRequestError(request.status, answer.error.message, answer.error.details));
        return;
      }
      resolve(answer);
    };

    request.send(formData);
  });
}
