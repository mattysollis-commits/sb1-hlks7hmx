import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Eye, EyeOff } from 'lucide-react';

interface UserStatus {
  id: string;
  username: string;
  role: string;
  revealed: boolean;
  created_at: string;
}

export function AdminDashboard() {
  const [users, setUsers] = useState<UserStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const { signOut } = useAuth();

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchUsers = async () => {
    const { data } = await supabase
      .from('user_roles')
      .select('*')
      .order('created_at', { ascending: true });

    if (data) {
      setUsers(data.filter(u => u.role !== 'admin'));
      setLoading(false);
    }
  };

  const revealedCount = users.filter(u => u.revealed).length;
  const totalCount = users.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">
              Track scratchcard reveals
            </p>
          </div>
          <button
            onClick={signOut}
            className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <LogOut className="w-5 h-5 inline mr-2" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 font-medium mb-1">Total Members</div>
            <div className="text-4xl font-bold text-gray-900">{totalCount}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 font-medium mb-1">Revealed</div>
            <div className="text-4xl font-bold text-green-600">{revealedCount}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 font-medium mb-1">Pending</div>
            <div className="text-4xl font-bold text-amber-600">{totalCount - revealedCount}</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Wedding Party Members</h2>
          </div>

          {loading ? (
            <div className="px-6 py-8 text-center text-gray-600">Loading...</div>
          ) : users.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-600">No members found</div>
          ) : (
            <div className="divide-y">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{user.username}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {user.role === 'bestman' ? 'Best Man' : 'Groomsman'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {user.revealed ? (
                      <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full">
                        <Eye className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-700">Revealed</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 bg-amber-50 px-3 py-1 rounded-full">
                        <EyeOff className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-medium text-amber-700">Pending</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Reveal Progress:</strong> {revealedCount} of {totalCount} members have revealed their roles
          </p>
        </div>
      </div>
    </div>
  );
}
