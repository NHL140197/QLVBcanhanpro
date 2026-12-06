import React, { useState, useEffect } from 'react';
import { X, Bell, ArrowRight, ShieldCheck, Volume2 } from 'lucide-react';
import { EnrichedReport } from '../types';
import { playAlertChime } from '../utils/soundUtils';
import { sendSystemPushNotification, type ReminderPreferences } from '../hooks/useNotifications';

const WEEKDAY_OPTIONS = [
  { label: 'CN', fullLabel: 'Chủ nhật', value: 0 },
  { label: 'T2', fullLabel: 'Thứ 2', value: 1 },
  { label: 'T3', fullLabel: 'Thứ 3', value: 2 },
  { label: 'T4', fullLabel: 'Thứ 4', value: 3 },
  { label: 'T5', fullLabel: 'Thứ 5', value: 4 },
  { label: 'T6', fullLabel: 'Thứ 6', value: 5 },
  { label: 'T7', fullLabel: 'Thứ 7', value: 6 },
] as const;

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  alertReports: EnrichedReport[];
  permission: NotificationPermission;
  canScheduleWhenClosed: boolean;
  onRequestPermission: () => Promise<boolean>;
  onGoToDashboard: () => void;
  onOpenReportResult: (reportId: string) => void;
  reminderPreferences: ReminderPreferences;
  onReminderPreferencesChange: (preferences: ReminderPreferences) => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  alertReports,
  permission,
  canScheduleWhenClosed,
  onRequestPermission,
  onGoToDashboard,
  onOpenReportResult,
  reminderPreferences,
  onReminderPreferencesChange,
}) => {
  const [hasRung, setHasRung] = useState(false);
  const [pushError, setPushError] = useState<string | null>(null);
  const [showReminderSettings, setShowReminderSettings] = useState(false);

  useEffect(() => {
    if (isOpen && alertReports.length > 0) {
      playAlertChime();
    }
  }, [isOpen, alertReports.length]);

  const handleRingAndPushNotification = async () => {
    setPushError(null);
    playAlertChime();

    if (permission !== 'granted') {
      const granted = await onRequestPermission();
      if (granted) {
        setHasRung(true);
        setTimeout(() => setHasRung(false), 2500);
      } else {
        setPushError('Chưa cấp quyền thông báo trên điện thoại. Vui lòng bật quyền Thông báo trong Cài đặt ứng dụng.');
      }
      return;
    }

    const ok = await sendSystemPushNotification(
      '🔔 Cảnh báo hạn báo cáo!',
      alertReports.length > 0
        ? `Có ${alertReports.length} kỳ báo cáo quá hạn hoặc đến hạn cần xử lý!`
        : 'Hệ thống QLVB - PA02 hoạt động bình thường, tất cả báo cáo đúng tiến độ.'
    );

    if (ok) {
      setHasRung(true);
      setTimeout(() => setHasRung(false), 2500);
    } else {
      setPushError('Không thể hiển thị trên thanh trạng thái. Hãy kiểm tra quyền Thông báo của ứng dụng.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/65 backdrop-blur-xs">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header matching PC alert style */}
        <div className="bg-gradient-to-r from-red-600 to-rose-700 px-4 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-300 animate-bounce" />
            <div>
              <h3 className="font-black text-sm tracking-tight">
                🔔 {alertReports.length} KỲ BÁO CÁO CẦN CHÚ Ý !!
              </h3>
              <p className="text-[11px] text-red-100 font-medium">
                Các kỳ quá hạn và sắp đến hạn trong 30 ngày
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-red-200 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Permission Banner if not yet granted */}
        {permission !== 'granted' ? (
          <div className="bg-amber-50 px-3.5 py-2.5 border-b border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-900">
            <span className="text-[11px] font-medium">
              Bật hiển thị thông báo trên thanh trạng thái (Status Bar) điện thoại?
            </span>
            <button
              onClick={onRequestPermission}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] shrink-0 active:scale-95 transition"
            >
              Bật thông báo
            </button>
          </div>
        ) : (
          <div className="bg-emerald-50/80 px-3.5 py-1.5 border-b border-emerald-200 flex items-center justify-between text-[11px] text-emerald-800 font-medium">
            <span>✓ Đã bật thông báo nhắc hạn báo cáo</span>
          </div>
        )}

        <div className="border-b border-slate-200 bg-white px-3.5 py-2.5">
          <button type="button" aria-expanded={showReminderSettings} onClick={() => setShowReminderSettings((open) => !open)} className="flex min-h-9 w-full items-center justify-between text-left text-xs font-bold text-blue-900">
            <span>⚙️ Cài đặt ngày, giờ nhắc</span>
            <span>{showReminderSettings ? 'Ẩn' : 'Chỉnh sửa'}</span>
          </button>
          {showReminderSettings && (
            <div className="space-y-3 pt-2">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-600">Ngày nhắc hạn báo cáo</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chọn ngày nhắc">
                  {WEEKDAY_OPTIONS.map(({ label, fullLabel, value: weekday }) => {
                    const selected = reminderPreferences.days.includes(weekday);
                    return (
                      <button key={weekday} type="button" aria-pressed={selected} aria-label={fullLabel} disabled={selected && reminderPreferences.days.length === 1}
                        onClick={() => {
                          const days = selected ? reminderPreferences.days.filter((item) => item !== weekday) : [...reminderPreferences.days, weekday];
                          onReminderPreferencesChange({ ...reminderPreferences, days });
                        }}
                        className={selected ? "min-h-8 min-w-9 rounded-lg border border-blue-800 bg-blue-800 px-2 text-[11px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60" : "min-h-8 min-w-9 rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-bold text-slate-600"}
                      >{label}</button>
                    );
                  })}
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-600">Giờ nhắc (24 giờ)</p>
                <div className="grid grid-cols-2 gap-2">
                  {reminderPreferences.times.map((time, index) => (
                    <label key={index} className="text-[10px] font-medium text-slate-500">
                      Lần {index + 1}
                      <input type="time" value={time} aria-label={`Giờ nhắc lần ${index + 1}`}
                        onChange={(event) => {
                          const times = [...reminderPreferences.times] as [string, string];
                          times[index] = event.target.value;
                          onReminderPreferencesChange({ ...reminderPreferences, times });
                        }}
                        className="mt-1 min-h-9 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 text-sm text-slate-800"
                      />
                    </label>
                  ))}
                </div>
                <p className="mt-1.5 text-[10px] leading-4 text-slate-500">Thiết lập chỉ áp dụng cho tài khoản và thiết bị này. Nhắc sao lưu vẫn vào Thứ 2 lúc 10:00 và 15:00.</p>
                {!canScheduleWhenClosed && (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[10px] leading-4 text-amber-900">
                    Trên iPhone/iPad, bản web cần mạng để nhận thông báo nền. Muốn được nhắc ngoại tuyến khi đã đóng ứng dụng, cần bản iOS native có lịch thông báo cục bộ.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
        {pushError && (
          <div className="bg-red-50 px-3.5 py-2 border-b border-red-200 text-[11px] text-red-700 font-medium">
            ⚠️ {pushError}
          </div>
        )}

        {/* Alerts List */}
        <div className="p-3.5 space-y-2 overflow-y-auto flex-1">
          {alertReports.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              <ShieldCheck className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
              <p className="font-semibold text-slate-700">Không có kỳ báo cáo nào quá hạn hoặc cần nhắc nhở.</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Tất cả công việc đều đang đúng tiến độ.</p>
            </div>
          ) : (
            alertReports.map((report) => {
              const isOverdue = report.tag === 'overdue';
              const isUrgent = report.tag === 'urgent';

              return (
                <div
                  key={report.id}
                  onClick={() => {
                    onOpenReportResult(report.id);
                    onClose();
                  }}
                  className={`p-3 rounded-xl border transition cursor-pointer active:scale-98 ${
                    isOverdue
                      ? 'bg-red-50/90 border-red-200 hover:bg-red-100/70'
                      : isUrgent
                      ? 'bg-amber-50/90 border-amber-200 hover:bg-amber-100/70'
                      : 'bg-yellow-50/80 border-yellow-200 hover:bg-yellow-100/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 font-mono">
                      {report.number}/{report.symbol}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isOverdue
                          ? 'bg-red-600 text-white'
                          : isUrgent
                          ? 'bg-amber-500 text-white'
                          : 'bg-yellow-200 text-yellow-900'
                      }`}
                    >
                      {report.countLabel}
                    </span>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                    {report.kind} • Hạn: <span className="font-bold">{report.displayDue}</span>
                  </div>

                  <div className="text-xs text-slate-800 line-clamp-1 mt-1 font-medium">
                    {report.summary}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onGoToDashboard();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs active:scale-95 transition"
            >
              <span>Tổng quan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleRingAndPushNotification}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition active:scale-95 shadow-xs ${
                hasRung
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
              }`}
              title="Bấm chuông để phát âm thanh và đẩy thử thông báo lên thanh trạng thái điện thoại"
            >
              <Volume2 className={`w-3.5 h-3.5 ${hasRung ? 'text-white' : 'text-amber-700'}`} />
              <span>{hasRung ? 'Đã đẩy chuông! ✓' : 'Chuông 🔔'}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

