import { useState } from 'react';
import { X, Trash2, MessageSquare, CheckSquare, Square } from 'lucide-react';
import type { ChatSession } from '../../../core/types/chat';
import ConfirmationModal from './ConfirmationModal';

interface ChatHistoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  onDeleteSessions: (ids: string[]) => void;
}

export default function ChatHistoryManagerModal({
  isOpen,
  onClose,
  sessions,
  onDeleteSessions
}: ChatHistoryManagerModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isConfirming, setIsConfirming] = useState(false);

  const displayedSessions = sessions.filter(session => !session.id.startsWith('temp_'));

  if (!isOpen) return null;

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === displayedSessions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(displayedSessions.map(s => s.id));
    }
  };

  const confirmDelete = () => {
    onDeleteSessions(selectedIds);
    setSelectedIds([]);
    setIsConfirming(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
        
        <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl flex flex-col max-h-[85vh] overflow-hidden transform transition-all">
          {/* Header */}
          <div className="flex justify-between items-center p-5 border-b border-slate-200">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Manajemen Obrolan</h3>
              <p className="text-sm text-slate-500 mt-1">Kelola atau hapus riwayat percakapan Anda.</p>
            </div>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {displayedSessions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                <MessageSquare className="w-10 h-10 mb-3 opacity-20" />
                <p>Belum ada riwayat obrolan.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {displayedSessions.map(session => {
                  const isSelected = selectedIds.includes(session.id);
                  return (
                    <div 
                      key={session.id} 
                      onClick={() => handleToggleSelect(session.id)}
                      className={`flex items-center justify-between p-4 rounded-xl border transition-colors cursor-pointer group ${isSelected ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}
                    >
                      <div className="flex items-center gap-4 overflow-hidden">
                        <button className={`text-slate-400 transition-colors ${isSelected ? 'text-blue-600' : 'group-hover:text-blue-400'}`}>
                          {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                        </button>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-500'}`}>
                          <MessageSquare className="w-5 h-5" />
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-medium text-slate-800 truncate">{session.title}</h4>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          {/* Footer */}
          {displayedSessions.length > 0 && (
            <div className="p-5 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
              <button 
                onClick={handleSelectAll}
                className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
              >
                {selectedIds.length === displayedSessions.length ? (
                  <><CheckSquare className="w-4 h-4" /> Batal Pilih Semua</>
                ) : (
                  <><Square className="w-4 h-4" /> Pilih Semua</>
                )}
              </button>

              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-500 font-medium">
                  {selectedIds.length > 0 ? `${selectedIds.length} dipilih` : 'Tidak ada yang dipilih'}
                </span>
                <button 
                  onClick={() => setIsConfirming(true)}
                  disabled={selectedIds.length === 0}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                  <Trash2 className="w-4 h-4" /> Hapus Terpilih
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={isConfirming}
        title="Hapus Obrolan"
        message={`Apakah Anda yakin ingin menghapus ${selectedIds.length} obrolan yang dipilih? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus"
        cancelText="Batal"
        type="danger"
        onConfirm={confirmDelete}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  );
}
