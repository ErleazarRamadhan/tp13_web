import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { API_URL } from './lib/api';
import './App.css';

interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: 'low' | 'medium' | 'high';
  done: boolean;
}

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState(
    () => localStorage.getItem('token') ?? ''
  );
  const [isRegister, setIsRegister] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
    setTasks([]);
    setEmail('');
    setPassword('');
    setTitle('');
    setDescription('');
    setPriority('medium');
    setMessage('');
    setIsRegister(false);
  }

  async function handleAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const endpoint = isRegister ? 'register' : 'login';

      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Autentikasi gagal'
        );
        return;
      }

      if (isRegister) {
        setMessage('Registrasi berhasil. Silakan login.');
        setIsRegister(false);
        setPassword('');
        return;
      }

      if (!data.accessToken) {
        setMessage('Token tidak ditemukan.');
        return;
      }

      localStorage.setItem('token', data.accessToken);
      setToken(data.accessToken);
      setPassword('');
      setMessage('');
    } catch (error) {
      console.error(error);
      setMessage('Gagal terhubung ke backend');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function getTasks() {
      try {
        const response = await fetch(`${API_URL}/tasks`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (response.status === 401) {
          handleLogout();
          setMessage('Sesi berakhir. Silakan login kembali.');
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || 'Gagal mengambil task');
          return;
        }

        setTasks(Array.isArray(data) ? data : data.data ?? []);
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error(error);
        setMessage('Gagal terhubung ke backend');
      }
    }

    void getTasks();

    return () => controller.abort();
  }, [token, refresh]);

  async function handleAddTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
        }),
      });

      if (response.status === 401) {
        handleLogout();
        setMessage('Sesi berakhir. Silakan login kembali.');
        return;
      }

      if (!response.ok) {
        const data = await response.json();

        setMessage(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Gagal menambahkan task'
        );
        return;
      }

      setTitle('');
      setDescription('');
      setPriority('medium');
      setMessage('Task berhasil ditambahkan');
      setRefresh((prev) => prev + 1);
    } catch (error) {
      console.error(error);
      setMessage('Gagal terhubung ke backend');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Task Manager</h1>

      {!token ? (
        <>
          <h2>{isRegister ? 'Register' : 'Login'}</h2>

          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <br />
            <br />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <br />
            <br />

            <button type="submit" disabled={loading}>
              {loading
                ? 'Loading...'
                : isRegister
                  ? 'Register'
                  : 'Login'}
            </button>
          </form>

          <br />

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setIsRegister(!isRegister);
              setMessage('');
              setPassword('');
            }}
          >
            {isRegister
              ? 'Sudah punya akun? Login'
              : 'Belum punya akun? Register'}
          </button>

          {message && <p>{message}</p>}
        </>
      ) : (
        <>
          <button onClick={handleLogout} disabled={loading}>
            Logout
          </button>

          <h2>Tambah Task</h2>

          <form onSubmit={handleAddTask}>
            <input
              type="text"
              placeholder="Judul task"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <br />
            <br />

            <textarea
              placeholder="Deskripsi task"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <br />
            <br />

            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as Task['priority'])
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <br />
            <br />

            <button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Tambah Task'}
            </button>
          </form>

          {message && <p>{message}</p>}

          <h2>Daftar Task</h2>

          {tasks.length === 0 ? (
            <p>Belum ada task</p>
          ) : (
            tasks.map((task) => (
              <div key={task.id}>
                <h3>{task.title}</h3>
                <p>{task.description}</p>
                <p>Prioritas: {task.priority}</p>
                <p>Status: {task.done ? 'Selesai' : 'Belum selesai'}</p>
                <hr />
              </div>
            ))
          )}
        </>
      )}
    </div>
  );
}

export default App;