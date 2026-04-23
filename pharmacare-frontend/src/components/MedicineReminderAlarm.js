import { useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const pad = (n) => String(n).padStart(2, '0');

const getTimeKey = (date) => {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const getDayKey = (date) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const isActiveToday = (medicine, now) => {
  return new Date(medicine.startDate) <= now && new Date(medicine.endDate) >= now;
};

const playReminderTone = () => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return () => {};
  }

  const ctx = new AudioCtx();
  let beepIntervalId = null;
  let timeoutId = null;

  const beep = (durationMs, freq) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = freq;

    // Keep gain high for a louder alert pattern.
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.95, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + durationMs / 1000);
  };

  // Alternate between two frequencies for a clear alarm pattern.
  let tick = 0;
  const triggerBeepPattern = () => {
    beep(350, tick % 2 === 0 ? 1200 : 900);
    tick += 1;
  };

  triggerBeepPattern();
  beepIntervalId = setInterval(triggerBeepPattern, 800);

  timeoutId = setTimeout(() => {
    if (beepIntervalId) {
      clearInterval(beepIntervalId);
      beepIntervalId = null;
    }
    ctx.close().catch(() => {});
  }, 60000);

  return () => {
    if (beepIntervalId) {
      clearInterval(beepIntervalId);
      beepIntervalId = null;
    }
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    ctx.close().catch(() => {});
  };
};

export default function MedicineReminderAlarm() {
  const { user } = useAuth();
  const [dueMedicines, setDueMedicines] = useState([]);
  const [enabled, setEnabled] = useState(false);
  const timerRef = useRef(null);
  const stopToneRef = useRef(null);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    setEnabled(Boolean(user?.notifications?.medicineReminders));
  }, [user]);

  useEffect(() => {
    if (!user || !enabled) {
      return undefined;
    }

    const checkDueMedicines = async () => {
      try {
        const res = await api.get('/medicines');
        const medicines = res.data || [];
        const now = new Date();
        const timeKey = getTimeKey(now);
        const dayKey = getDayKey(now);

        const due = medicines.filter((m) => {
          if (!isActiveToday(m, now)) {
            return false;
          }
          return m.specificTime === timeKey;
        });

        if (due.length === 0) {
          return;
        }

        const freshDue = due.filter((m) => {
          const storageKey = `medicine-reminded-${dayKey}-${m._id}-${timeKey}`;
          if (localStorage.getItem(storageKey)) {
            return false;
          }
          localStorage.setItem(storageKey, '1');
          return true;
        });

        if (freshDue.length === 0) {
          return;
        }

        setDueMedicines(freshDue);

        if (stopToneRef.current) {
          stopToneRef.current();
        }
        stopToneRef.current = playReminderTone();

        if ('Notification' in window && Notification.permission === 'granted') {
          const medicineNames = freshDue.map((m) => m.name).join(', ');
          new Notification('Medicine Reminder', {
            body: `Time to take: ${medicineNames}`,
          });
        }
      } catch (error) {
        // Silent fail for reminder polling.
      }
    };

    checkDueMedicines();
    timerRef.current = setInterval(checkDueMedicines, 30000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (stopToneRef.current) {
        stopToneRef.current();
        stopToneRef.current = null;
      }
    };
  }, [user, enabled]);

  if (!dueMedicines.length) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 2000,
        width: 320,
        background: 'white',
        border: '1px solid #fecaca',
        borderRadius: 12,
        boxShadow: '0 10px 24px rgba(0,0,0,0.16)',
        padding: '0.9rem',
      }}
    >
      <div style={{ fontWeight: 700, color: '#b91c1c', marginBottom: 6 }}>Medicine Reminder</div>
      <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 10 }}>
        It is time to take:
      </div>
      <ul style={{ margin: 0, paddingLeft: 18, color: '#1e293b', fontSize: '0.85rem' }}>
        {dueMedicines.map((m) => (
          <li key={m._id} style={{ marginBottom: 4 }}>
            {m.name} ({m.specificTime})
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="btn btn-primary"
        style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
        onClick={async () => {
          await Promise.allSettled(
            dueMedicines.map((m) => api.post(`/medicines/${m._id}/taken`))
          );
          if (stopToneRef.current) {
            stopToneRef.current();
            stopToneRef.current = null;
          }
          setDueMedicines([]);
        }}
      >
        Mark Taken and Dismiss
      </button>
    </div>
  );
}
