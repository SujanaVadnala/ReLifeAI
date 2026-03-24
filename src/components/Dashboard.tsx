import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import AddItemForm from './AddItemForm';
import ItemCard from './ItemCard';
import { LogOut, Sparkles, PackageOpen } from 'lucide-react';

interface Item {
  id: string;
  name: string;
  expiry_date: string;
  requested: boolean;
  user_id: string;
  created_at: string;
}

export default function Dashboard() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    fetchItems();

    const subscription = supabase
      .channel('items_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'items' },
        () => {
          fetchItems();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .order('expiry_date', { ascending: true });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('items')
        .update({ requested: true })
        .eq('id', itemId);

      if (error) throw error;

      setToastMessage('Request sent successfully!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      fetchItems();
    } catch (error) {
      console.error('Error requesting item:', error);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-orange-50 to-teal-100 p-4 pb-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 pt-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">ReLife AI</h1>
              <p className="text-sm text-gray-600">Community Expiry Rescue</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-white/80 backdrop-blur-lg text-gray-700 font-semibold rounded-lg hover:bg-white shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>

        <AddItemForm onItemAdded={fetchItems} />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-12 text-center border border-white/20">
            <PackageOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-700 mb-2">No items yet</h3>
            <p className="text-gray-600">
              Be the first to share an item with the community!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} onRequest={handleRequest} />
            ))}
          </div>
        )}
      </div>

      {showToast && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-teal-500 to-orange-500 text-white px-6 py-4 rounded-xl shadow-2xl animate-slide-in-right flex items-center gap-3">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-xl">✓</span>
          </div>
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
