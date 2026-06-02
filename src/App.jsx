import { useState, useCallback } from 'react';
import rawData from './data.json';

const CATS = [
  { label: 'عام', key: 'عام' },
  { label: 'الحرائق والسلامة', key: 'حرائق' },
  { label: 'التصميم الإنشائي', key: 'إنشائي' },
  { label: 'المواد', key: 'مواد' },
  { label: 'الخدمات والأنظمة', key: 'خدمات' },
  { label: 'ملاحق استرشادية', key: 'ملاحق' },
];

function esc(s) {
  if (!s) return '';
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function App() {
  const [data] = useState(rawData);
  const [view, setView] = useState('welcome');
  const [activeCh, setActiveCh] = useState(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('');
  const [navFilter, setNavFilter] = useState('');

  const terms = data?.chapters?.find((c) => c.num === '2')?.terms || [];

  const openChapter = (num) => {
    const ch = data.chapters.find((c) => c.num === String(num));
    if (ch) { setActiveCh(ch); setView('chapter'); }
  };

  const doSearch = () => {
    const q = query.trim();
    if (!q) { setView('welcome'); return; }
    const lower = q.toLowerCase();
    const res = [];
    for (const ch of data.chapters) {
      if (!ch.content) continue;
      for (const line of ch.content.split('\n')) {
        if (line.toLowerCase().includes(lower)) {
          res.push({ ch: `الباب ${ch.num}: ${ch.title}`, text: line.trim(), num: ch.num });
          if (res.length >= 200) break;
        }
      }
      if (res.length >= 200) break;
    }
    setResults(res); setView('search');
  };

  const filterCat = (cat) => {
    if (!cat) { setView('welcome'); return; }
    const chs = data.chapters.filter((c) => c.cat === cat);
    setResults(chs.map((c) => ({ ch: `الباب ${c.num}`, text: c.title, num: c.num, isCat: true })));
    setQuery(`تصنيف: ${cat}`); setView('search');
  };

  const hl = (text) => {
    const q = query;
    if (!q || q.startsWith('تصنيف:')) return esc(text);
    const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.split(re).map((p, i) =>
      p.toLowerCase() === q.toLowerCase() ? `<mark>${esc(p)}</mark>` : esc(p)
    ).join('');
  };

  const title = (() => {
    if (view === 'chapter' && activeCh) return `الباب ${activeCh.num}: ${activeCh.title}`;
    if (view === 'search') return `🔍 ${query}`;
    if (view === 'terms') return '📖 التعاريف';
    return 'دليل البناء العُماني OBC 2025';
  })();

  if (!data) return <div className="p-4">Loading...</div>;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, Tahoma, Arial, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: 280, background: '#1a3a5c', color: '#fff', position: 'fixed', top: 0, right: 0, height: '100vh', overflowY: 'auto' }}>
        <div style={{ padding: 20, borderBottom: '3px solid #c8a13b', background: 'linear-gradient(135deg,#1a3a5c,#2c5f8a)' }}>
          <h1 style={{ fontSize: 16, margin: 0, color: '#fff' }}>دليل البناء العُماني</h1>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>OBC 2025</div>
        </div>
        <div style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.15)' }}>
          <input style={{ width: '100%', padding: '8px 12px', border: 'none', borderRadius: 6, background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 13, outline: 'none' }} placeholder="ابحث في الأبواب..." value={navFilter} onChange={(e) => setNavFilter(e.target.value)} />
        </div>
        {CATS.map((cat) => {
          const chs = data.chapters.filter((c) => c.cat === cat.key && (!navFilter || c.title.includes(navFilter)));
          if (!chs.length) return null;
          return (
            <div key={cat.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ padding: '10px 16px', fontSize: 12, fontWeight: 600, color: '#c8a13b' }}>{cat.label}</div>
              {chs.map((c) => (
                <div key={c.num} onClick={() => openChapter(c.num)} style={{ padding: '7px 16px 7px 24px', fontSize: 12.5, color: activeCh?.num === c.num ? '#fff' : 'rgba(255,255,255,0.75)', cursor: 'pointer', borderRight: activeCh?.num === c.num ? '3px solid #c8a13b' : '3px solid transparent', background: activeCh?.num === c.num ? 'rgba(255,255,255,0.08)' : 'transparent' }}>
                  {c.num}. {c.title}
                </div>
              ))}
            </div>
          );
        })}
      </aside>

      {/* Main */}
      <div style={{ marginRight: 280, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', position: 'sticky', top: 0, zIndex: 50 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a3a5c', flex: 1, minWidth: 150 }}>{title}</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', background: '#f7f6f3', borderRadius: 6, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
              <input style={{ padding: '7px 12px', border: 'none', background: 'transparent', fontSize: 13, outline: 'none', width: 200, fontFamily: 'inherit' }} placeholder="بحث..." value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && doSearch()} />
              <button style={{ padding: '7px 10px', border: 'none', background: 'transparent', cursor: 'pointer' }} onClick={doSearch}>🔍</button>
            </div>
            <select style={{ padding: '7px 10px', border: '1px solid #e5e7eb', borderRadius: 6, background: '#f7f6f3', fontSize: 12, fontFamily: 'inherit', outline: 'none' }} onChange={(e) => filterCat(e.target.value)} defaultValue="">
              <option value="">كل الأبواب</option>
              <option value="عام">عام</option>
              <option value="حرائق">حرائق</option>
              <option value="إنشائي">إنشائي</option>
              <option value="مواد">مواد</option>
              <option value="خدمات">خدمات</option>
              <option value="ملاحق">ملاحق</option>
            </select>
            <button style={{ padding: '7px 10px', border: '1px solid #c8a13b', borderRadius: 6, background: '#c8a13b', color: '#fff', fontSize: 12, cursor: 'pointer' }} onClick={() => setView('terms')}>📖 التعاريف</button>
          </div>
        </div>

        <div style={{ flex: 1, padding: 24, maxWidth: 1100, margin: '0 auto', width: '100%' }}>

          {view === 'welcome' && (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <h2 style={{ fontSize: 24, color: '#1a3a5c', marginBottom: 8 }}>مرحباً بك في دليل البناء العُماني</h2>
              <p style={{ color: '#6b7280', fontSize: 14 }}>دليل اشتراطات ومتطلبات البناء في سلطنة عمان OBC 2025 — الإصدار الأول، ديسمبر 2024</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, maxWidth: 600, margin: '24px auto 0' }}>
                <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#c8a13b' }}>{data.chapters.length}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>باب</div>
                </div>
                <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#c8a13b' }}>{terms.length}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>مصطلح</div>
                </div>
                <div style={{ background: '#fff', padding: 20, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#c8a13b' }}>{Math.round(data.total_chars / 1000)}K</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>حرف</div>
                </div>
              </div>
            </div>
          )}

          {view === 'chapter' && activeCh && (
            <>
              <div style={{ background: '#fff', padding: '20px 24px', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 16 }}>
                <h2 style={{ fontSize: 20, color: '#1a3a5c', margin: 0 }}>الباب {activeCh.num}: {activeCh.title}</h2>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>تصنيف: {activeCh.cat}</div>
              </div>
              <div style={{ background: '#fff', padding: 24, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', fontSize: 14, lineHeight: 1.9, whiteSpace: 'pre-wrap', direction: 'rtl' }}>
                {esc(activeCh.content || '(غير متوفر)')}
              </div>
            </>
          )}

          {view === 'search' && (
            <>
              <h3 style={{ fontSize: 16, marginBottom: 12, color: '#1a3a5c' }}>🔍 "{query}" ({results.length})</h3>
              {results.map((r, i) => (
                <div key={i} onClick={() => openChapter(r.num)} style={{ background: '#fff', padding: '14px 18px', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 8, cursor: 'pointer' }}>
                  <div style={{ fontSize: 11, color: '#c8a13b', fontWeight: 600, marginBottom: 2 }}>{r.ch}</div>
                  <div style={{ fontSize: 13, lineHeight: 1.7, fontWeight: r.isCat ? 600 : 400 }} dangerouslySetInnerHTML={{ __html: hl(r.text) }} />
                </div>
              ))}
            </>
          )}

          {view === 'terms' && (
            <>
              <div style={{ background: '#fff', padding: '20px 24px', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 16 }}>
                <h2 style={{ fontSize: 20, color: '#1a3a5c', margin: 0 }}>📖 التعاريف</h2>
                <p style={{ color: '#6b7280', fontSize: 13, marginTop: 4 }}>الباب 2 — {terms.length} مصطلح</p>
                <div style={{ marginTop: 12 }}>
                  <input style={{ width: '100%', padding: '9px 14px', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: 13, fontFamily: 'inherit', outline: 'none' }} placeholder="ابحث عن مصطلح..." value={filter} onChange={(e) => setFilter(e.target.value)} />
                </div>
              </div>
              <div style={{ background: '#fff', padding: '16px 24px', borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                {terms.filter((t) => !filter || t.word.includes(filter) || t.def.includes(filter)).map((t, i) => (
                  <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1a3a5c', marginBottom: 2 }}>{esc(t.word)}</div>
                    <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.8 }}>{esc(t.def)}</div>
                  </div>
                ))}
                {terms.filter((t) => !filter || t.word.includes(filter) || t.def.includes(filter)).length === 0 && (
                  <p style={{ color: '#6b7280', padding: 12 }}>لا توجد نتائج</p>
                )}
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
