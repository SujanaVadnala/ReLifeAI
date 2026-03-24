import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Bell, CheckCircle } from 'lucide-react';

interface Item {
  id: string;
  name: string;
  expiry_date: string;
  requested: boolean;
  user_id: string;
}

interface ItemCardProps {
  item: Item;
  onRequest: (id: string) => void;
}

interface Priority {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
}

export default function ItemCard({ item, onRequest }: ItemCardProps) {
  const [showQR, setShowQR] = useState(false);

  const calculatePriority = (expiryDate: string): Priority => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) {
      return {
        label: 'High Priority',
        color: 'text-red-700',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-300',
        icon: '🔴',
      };
    } else if (diffDays <= 3) {
      return {
        label: 'Medium Priority',
        color: 'text-amber-700',
        bgColor: 'bg-amber-50',
        borderColor: 'border-amber-300',
        icon: '🟡',
      };
    } else {
      return {
        label: 'Low Priority',
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-300',
        icon: '🟢',
      };
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysRemaining = (expiryDate: string): string => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Expires today';
    if (diffDays === 1) return 'Expires tomorrow';
    if (diffDays < 0) return 'Expired';
    return `${diffDays} days left`;
  };

  const priority = calculatePriority(item.expiry_date);

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 overflow-hidden border border-white/20 animate-slide-up">
      <div className={`h-2 ${priority.bgColor.replace('50', '400')}`}></div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-gray-800 flex-1">{item.name}</h3>
          <span className={`text-2xl ${priority.icon}`}>{priority.icon}</span>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">{formatDate(item.expiry_date)}</span>
          </div>

          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">
              {getDaysRemaining(item.expiry_date)}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${priority.bgColor} ${priority.color} border ${priority.borderColor}`}
          >
            {priority.label}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onRequest(item.id)}
            disabled={item.requested}
            className={`flex-1 py-2.5 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              item.requested
                ? 'bg-green-100 text-green-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:shadow-lg hover:scale-105'
            }`}
          >
            {item.requested ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Requested
              </>
            ) : (
              'Request Item'
            )}
          </button>

          <button
            onClick={() => setShowQR(!showQR)}
            className="px-4 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-all duration-300"
          >
            QR
          </button>
        </div>

        {showQR && (
          <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200 flex justify-center animate-slide-down">
            <QRCodeSVG
              value={JSON.stringify({
                id: item.id,
                name: item.name,
                expiryDate: item.expiry_date,
              })}
              size={150}
              level="H"
              includeMargin={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}
