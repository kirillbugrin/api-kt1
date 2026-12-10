const BASE = 'https://dummyjson.com';

async function apiRequest(url, options = {}) {
  try {
    const res = await fetch(url, options);

    if (res.status === 400) {
      throw new Error('Некорректные данные запроса (400)');
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error('Ошибка авторизации или нехватка прав (401/403)');
    }
    if (res.status === 404) {
      throw new Error('Ресурс не найден (404)');
    }
    if (res.status >= 500) {
      throw new Error('Сервер недоступен (5xx)');
    }
    if (!res.ok) {
      throw new Error(`Неизвестная ошибка: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    if (err instanceof TypeError) {
      console.error('Сетевая ошибка:', err.message);
    } else {
      console.error('Ошибка запроса:', err.message);
    }
    return null;
  }
}

async function runDemo() {
  console.log('=== Шаг 1: получение тестового аккаунта ===');
  const users = await apiRequest(`${BASE}/users?limit=1`);
  if (!users) return;
  const { username, password } = users.users[0];
  console.log('username:', username);

  console.log('=== Шаг 2: авторизация ===');
  const login = await apiRequest(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!login) return;
  const accessToken = login.accessToken;
  console.log('accessToken получен');

  console.log('=== Шаг 3: защищённый ресурс ===');
  const me = await apiRequest(`${BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (me) {
    console.log({ firstName: me.firstName, lastName: me.lastName, email: me.email, role: me.role });
  }

  console.log('=== Шаг 4: проверка обработки ошибок ===');
  await apiRequest(`${BASE}/auth/me`, {
    headers: { Authorization: 'Bearer broken_token_123' },
  });
  await apiRequest(`${BASE}/posts/999999`);

  console.log('=== Шаг 5: изменение данных ===');
  const created = await apiRequest(`${BASE}/posts/add`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Новый пост', userId: 1 }),
  });
  console.log('POST /posts/add:', created);

  const patched = await apiRequest(`${BASE}/posts/1`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Обновлённый заголовок' }),
  });
  console.log('PATCH /posts/1:', patched);

  const deleted = await apiRequest(`${BASE}/posts/1`, { method: 'DELETE' });
  console.log('DELETE /posts/1:', deleted);
}

runDemo();