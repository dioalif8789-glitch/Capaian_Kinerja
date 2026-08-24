import React from 'react';
import { useApp } from '../context/AppContext';
import { History, X, Trash2, ShieldCheck, Clock, User } from 'lucide-react';

export const AuditLogModal: React.FC = () => {
  const { isAuditModalOpen, setIsAuditModalOpen, auditLogs, clearAuditLogs } = useApp();

  if (!isAuditModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="bg-slate-900 border-b-2 border-amber-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-slate-800 border border-slate-700 flex items-center justify-center">
              <History className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-tight">Riwayat Audit Perubahan Data</h3>
              <p className="text-xs text-slate-400">
                Log Transparansi Perubahan Anggaran &amp; Realisasi Output Kejaksaan Negeri Tarakan
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAuditModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-3 text-xs">
          {auditLogs.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              Belum ada riwayat perubahan yang tercatat.
            </div>
          ) : (
            <div className="space-y-2.5">
              {auditLogs.map((log) => {
                let badgeColor = 'bg-slate-100 text-slate-700 border-slate-300';
                if (log.action === 'CREATE') badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                if (log.action === 'UPDATE') badgeColor = 'bg-blue-100 text-blue-800 border-blue-300';
                if (log.action === 'DELETE') badgeColor = 'bg-rose-100 text-rose-800 border-rose-300';
                if (log.action === 'SYNC_SHEET') badgeColor = 'bg-amber-100 text-amber-800 border-amber-300';
                if (log.action === 'REVISION') badgeColor = 'bg-purple-100 text-purple-800 border-purple-300';

                return (
                  <div
                    key={log.id}
                    className="p-3.5 rounded border border-slate-200 hover:border-slate-300 transition bg-slate-50/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase font-mono ${badgeColor}`}
                        >
                          {log.action}
                        </span>
                        <span className="font-semibold text-slate-900 flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          {log.actor}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {log.timestamp}
                      </div>
                    </div>

                    <p className="text-slate-700 text-[11px] leading-relaxed">
                      {log.details}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <button
            onClick={() => {
              if (confirm('Apakah Anda yakin ingin mengosongkan riwayat audit?')) {
                clearAuditLogs();
              }
            }}
            className="flex items-center gap-1 text-rose-600 hover:text-rose-800 font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan Log</span>
          </button>

          <button
            onClick={() => setIsAuditModalOpen(false)}
            className="px-4 py-1.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold cursor-pointer uppercase tracking-tight text-xs"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
