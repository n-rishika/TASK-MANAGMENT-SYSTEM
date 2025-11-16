'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getTasks, createTask, updateTask, deleteTask, toggleTask, Task } from '@/lib/api';

export default function Dashboard() {
  const { user, accessToken, logout } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!accessToken) {
      router.push('/login');
      return;
    }
    fetchTasks();
  }, [accessToken, page, statusFilter, search]);

  const fetchTasks = async () => {
    try {
      const data = await getTasks(accessToken!, { page, limit: 10, status: statusFilter, search });
      setTasks(data.tasks);
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newTask.title) return;
    try {
      await createTask(accessToken!, newTask);
      setNewTask({ title: '', description: '' });
      fetchTasks();
    } catch (error) {
      console.error('Failed to create task', error);
    }
  };

  const handleUpdate = async () => {
    if (!editingTask) return;
    try {
      await updateTask(accessToken!, editingTask.id, { title: editingTask.title, description: editingTask.description });
      setEditingTask(null);
      fetchTasks();
    } catch (error) {
      console.error('Failed to update task', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTask(accessToken!, id);
      fetchTasks();
    } catch (error) {
      console.error('Failed to delete task', error);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await toggleTask(accessToken!, id);
      fetchTasks();
    } catch (error) {
      console.error('Failed to toggle task', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Task Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span>Welcome, {user?.email}</span>
              <button onClick={logout} className="bg-red-600 text-white px-4 py-2 rounded">Logout</button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Filters */}
          <div className="mb-6 flex space-x-4">
            <input
              type="text"
              placeholder="Search tasks"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 border rounded"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 border rounded">
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Add Task */}
          <div className="mb-6 bg-white p-4 rounded shadow">
            <h2 className="text-xl font-semibold mb-4">Add New Task</h2>
            <div className="flex space-x-4">
              <input
                type="text"
                placeholder="Title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="flex-1 px-4 py-2 border rounded"
              />
              <input
                type="text"
                placeholder="Description"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                className="flex-1 px-4 py-2 border rounded"
              />
              <button onClick={handleCreate} className="bg-blue-600 text-white px-4 py-2 rounded">Add</button>
            </div>
          </div>

          {/* Task List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {tasks.map((task) => (
                <li key={task.id} className="px-6 py-4">
                  {editingTask?.id === task.id ? (
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        value={editingTask.title}
                        onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                        className="flex-1 px-4 py-2 border rounded"
                      />
                      <input
                        type="text"
                        value={editingTask.description || ''}
                        onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                        className="flex-1 px-4 py-2 border rounded"
                      />
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-4 py-2 rounded">Save</button>
                      <button onClick={() => setEditingTask(null)} className="bg-gray-600 text-white px-4 py-2 rounded">Cancel</button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{task.title}</h3>
                        <p className="text-gray-500">{task.description}</p>
                        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${task.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {task.status}
                        </span>
                      </div>
                      <div className="flex space-x-2">
                        <button onClick={() => handleToggle(task.id)} className="bg-yellow-600 text-white px-3 py-1 rounded text-sm">
                          Toggle
                        </button>
                        <button onClick={() => setEditingTask(task)} className="bg-blue-600 text-white px-3 py-1 rounded text-sm">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(task.id)} className="bg-red-600 text-white px-3 py-1 rounded text-sm">
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}