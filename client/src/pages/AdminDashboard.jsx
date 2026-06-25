import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminStats, getAdminUsers, deleteAdminUser, makeAdminUser, getAdminTransactions, deleteAdminTransaction } from '../services/api';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
    fetchStats();
    fetchUsers();
    fetchTransactions();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await getAdminStats();
      setStats(data.stats);
    } catch (error) {
      console.log(error);
    }
    setLoading(false);
  };

  const fetchUsers = async () => {
    try {
      const { data } = await getAdminUsers();
      setUsers(data.users);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data } = await getAdminTransactions();
      setTransactions(data.transactions);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteAdminUser(id);
        setMessage('User deleted successfully!');
        fetchUsers();
      } catch (error) {
        console.log(error);
      }
    }
  };

  const handleMakeAdmin = async (id) => {
    try {
      await makeAdminUser(id);
      setMessage('User is now an admin!');
      fetchUsers();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await deleteAdminTransaction(id);
        setMessage('Transaction deleted successfully!');
        fetchTransactions();
      } catch (error) {
        console.log(error);
      }
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-green-600 text-xl">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-green-800 text-white px-6 py-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">👑 Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span>Hi, {user?.name}!</span>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
            >
              View App
            </button>
            <button
              onClick={handleLogout}
              className="bg-white text-green-800 px-4 py-1 rounded hover:bg-green-100"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {message && (
          <div className="bg-green-100 text-green-600 p-3 rounded mb-4">
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-6 py-2 rounded-lg font-semibold ${activeTab === 'stats' ? 'bg-green-600 text-white' : 'bg-white text-gray-600'}`}
          >
            📊 Stats
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-2 rounded-lg font-semibold ${activeTab === 'users' ? 'bg-green-600 text-white' : 'bg-white text-gray-600'}`}
          >
            👥 Users
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-6 py-2 rounded-lg font-semibold ${activeTab === 'transactions' ? 'bg-green-600 text-white' : 'bg-white text-gray-600'}`}
          >
            💰 Transactions
          </button>
        </div>

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <p className="text-gray-500 mb-2">Total Users</p>
              <p className="text-4xl font-bold text-green-600">{stats.totalUsers}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <p className="text-gray-500 mb-2">Total Transactions</p>
              <p className="text-4xl font-bold text-blue-600">{stats.totalTransactions}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <p className="text-gray-500 mb-2">Total Income</p>
              <p className="text-4xl font-bold text-green-600">₹{stats.totalIncome}</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <p className="text-gray-500 mb-2">Total Expense</p>
              <p className="text-4xl font-bold text-red-600">₹{stats.totalExpense}</p>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-green-600 text-white">
                <tr>
                  <th className="p-4 text-left">Name</th>
                  <th className="p-4 text-left">Email</th>
                  <th className="p-4 text-left">Role</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b hover:bg-gray-50">
                    <td className="p-4">{u.name}</td>
                    <td className="p-4">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-sm ${u.role === 'admin' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 flex gap-2">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleMakeAdmin(u._id)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          Make Admin
                        </button>
                      )}
                      {u._id !== user.id && (
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-green-600 text-white">
                <tr>
                  <th className="p-4 text-left">Description</th>
                  <th className="p-4 text-left">User</th>
                  <th className="p-4 text-left">Amount</th>
                  <th className="p-4 text-left">Type</th>
                  <th className="p-4 text-left">Category</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t._id} className="border-b hover:bg-gray-50">
                    <td className="p-4">{t.description}</td>
                    <td className="p-4">{t.user?.name}</td>
                    <td className={`p-4 font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'income' ? '+' : '-'}₹{t.amount}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-sm ${t.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {t.type}
                      </span>
                    </td>
                    <td className="p-4">{t.category}</td>
                    <td className="p-4">
                      <button
                        onClick={() => handleDeleteTransaction(t._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;