import { useState } from 'react';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(
    localStorage.getItem('token') || ''
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');

  async function login() {
    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage('Login gagal');
        return;
      }

      localStorage.setItem('token', data.accessToken);
      setToken(data.accessToken);
      setMessage('Login berhasil');
    } catch {
      setMessage('Gagal terhubung ke backend');
    }
  }

  async function addTask() {
    try {
      const response = await fetch('http://localhost:3000/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          priority,
        }),
      });

      if (!response.ok) {
        setMessage('Gagal menambahkan task');
        return;
      }

      setMessage('Task berhasil ditambahkan');
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch {
      setMessage('Gagal terhubung ke backend');
    }
  }

  function logout() {
    localStorage.removeItem('token');
    setToken('');
    setMessage('');
  }

  return (
    <div>
      <h1>Task Manager</h1>

      {!token ? (
        <div>
          <h2>Login</h2>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <br /><br />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <br /><br />

          <button onClick={login}>Login</button>
        </div>
      ) : (
        <div>
          <button onClick={logout}>Logout</button>

          <h2>Tambah Task</h2>

          <input
            placeholder="Judul task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <br /><br />

          <textarea
            placeholder="Deskripsi task"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <br /><br />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <br /><br />

          <button onClick={addTask}>Tambah Task</button>
        </div>
      )}

      <p>{message}</p>
    </div>
  );
}

export default App;