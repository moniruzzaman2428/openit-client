import { useState } from 'react';

export const DURATIONS = ['1 Month', '2 Months', '3 Months', '4 Months', '6 Months', '1 Year'];

// "6 Months", "৬ মাস", "1 Year" → মাসের সংখ্যা
const toMonths = (text = '') => {
  const s = String(text).replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  const n = parseInt(s, 10);
  if (!n) return 0;
  return /year|বছর/i.test(s) ? n * 12 : n;
};

// কোর্সের duration ড্রপডাউনের option-এর সাথে মেলানো
export const normalizeDuration = (text) =>
  DURATIONS.find((d) => toMonths(d) === toMonths(text)) || text || '';

// Start Date + Duration থেকে Completion Date বসায়
export const withCompletion = (form) => {
  const months = toMonths(form.duration);
  if (!months || !form.startDate) return form;

  const [y, m, d] = form.startDate.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  const end = new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay)));

  return { ...form, completionDate: end.toISOString().slice(0, 10) };
};

export const StudentPicker = ({ students, takenIds, value, onChange, disabled, className }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const label = (s) => `${s.name} (${s.studentId})`;
  const selected = students.find((s) => s._id === value);
  const q = query.trim().toLowerCase();

  // যাদের সার্টিফিকেট নেই তারা আগে
  const list = students
    .filter((s) =>
      [s.name, s.studentId, s.phone, s.course?.title].some((v) =>
        String(v || '').toLowerCase().includes(q)
      )
    )
    .sort((a, b) => takenIds.has(a._id) - takenIds.has(b._id));

  return (
    <div className="relative">
      <input
        type="text"
        disabled={disabled}
        value={open ? query : selected ? label(selected) : ''}
        placeholder="নাম, ID, ফোন বা কোর্স লিখে খুঁজুন..."
        onFocus={() => { setQuery(''); setOpen(true); }}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.preventDefault();
          if (e.key === 'Escape') setOpen(false);
        }}
        className={className}
      />

      {open && !disabled && (
        <ul className="absolute z-10 mt-1 w-full max-h-60 overflow-y-auto rounded-xl border bg-white shadow-xl">
          {list.map((s) => {
            const taken = takenIds.has(s._id);
            return (
              <li key={s._id}>
                <button
                  type="button"
                  disabled={taken}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => { onChange(s._id); setOpen(false); }}
                  className="w-full px-4 py-2.5 text-left hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="block text-sm font-semibold text-gray-800">{label(s)}</span>
                  <span className="block text-xs text-gray-500">
                    {s.course?.title || 'No course'}
                    {taken && <span className="ml-2 text-green-700">✓ সার্টিফিকেট দেওয়া হয়েছে</span>}
                  </span>
                </button>
              </li>
            );
          })}
          {!list.length && <li className="px-4 py-3 text-sm text-gray-400">কাউকে পাওয়া যায়নি</li>}
        </ul>
      )}
    </div>
  );
};
