import React, { useState, useEffect } from 'react';
import { getAllResults } from './services/sheetsService';
import { ExperimentResults } from './types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';

const ResultsPage: React.FC = () => {
  const [results, setResults] = useState<Array<ExperimentResults & { timestamp: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    setLoading(true);
    const data = await getAllResults();
    setResults(data);
    setLoading(false);
  };

  const calculateStats = () => {
    if (results.length === 0) return null;

    const totalUsers = results.length;
    
    // Average perceptions
    const avgPerceivedA = results.reduce((sum, r) => sum + r.perceivedA, 0) / totalUsers;
    const avgPerceivedB = results.reduce((sum, r) => sum + r.perceivedB, 0) / totalUsers;
    
    // Average ratings
    const avgRatingA = results.reduce((sum, r) => sum + r.ratingA, 0) / totalUsers;
    const avgRatingB = results.reduce((sum, r) => sum + r.ratingB, 0) / totalUsers;
    
    // Count how many show illusory correlation (overestimate negative behaviors in minority group)
    const showingBias = results.filter(r => r.perceivedB > 33).length; // 33% is actual ratio
    const biasPercentage = (showingBias / totalUsers) * 100;

    return {
      totalUsers,
      avgPerceivedA,
      avgPerceivedB,
      avgRatingA,
      avgRatingB,
      biasPercentage
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600 font-semibold">טוען נתונים...</p>
        </div>
      </div>
    );
  }

  if (!stats || results.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-800 mb-4">אין נתונים עדיין</h1>
          <p className="text-slate-600">אף משתמש עדיין לא השלים את הניסוי</p>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const perceptionData = [
    { name: 'קבוצה א\' (רוב)', value: stats.avgPerceivedA, actual: 67 },
    { name: 'קבוצה ב\' (מיעוט)', value: stats.avgPerceivedB, actual: 33 }
  ];

  const ratingsData = [
    { name: 'קבוצה א\'', value: stats.avgRatingA },
    { name: 'קבוצה ב\'', value: stats.avgRatingB }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-slate-900 mb-4">תוצאות מצטברות - מתאם אשלייתי</h1>
          <p className="text-xl text-slate-600">ניתוח נתוני כל המשתתפים בניסוי</p>
          <div className="mt-6 flex justify-center gap-8">
            <div className="bg-white px-8 py-4 rounded-2xl shadow-lg">
              <div className="text-4xl font-black text-indigo-600">{stats.totalUsers}</div>
              <div className="text-sm font-semibold text-slate-500">משתתפים</div>
            </div>
            <div className="bg-white px-8 py-4 rounded-2xl shadow-lg">
              <div className="text-4xl font-black text-indigo-600">{stats.biasPercentage.toFixed(0)}%</div>
              <div className="text-sm font-semibold text-slate-500">הפגינו הטיה</div>
            </div>
          </div>
        </div>

        {/* Explanation */}
        <div className="bg-indigo-50 p-8 rounded-3xl shadow-xl mb-8 border-2 border-indigo-200">
          <h2 className="text-2xl font-bold text-indigo-900 mb-4">🧠 הסבר: מתאם אשלייתי</h2>
          <p className="text-indigo-800 leading-relaxed text-lg mb-4">
            בניסוי זה, המשתתפים צפו בהתנהגויות של שתי קבוצות:
          </p>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div className="bg-white p-4 rounded-xl">
              <h3 className="font-bold text-slate-800 mb-2">קבוצה א' (רוב - 67%)</h3>
              <p className="text-sm text-slate-600">18 התנהגויות חיוביות + 8 שליליות = 26 סה"כ</p>
              <p className="text-sm text-slate-600 mt-1">יחס חיובי-שלילי: 69% חיובי</p>
            </div>
            <div className="bg-white p-4 rounded-xl">
              <h3 className="font-bold text-slate-800 mb-2">קבוצה ב' (מיעוט - 33%)</h3>
              <p className="text-sm text-slate-600">9 התנהגויות חיוביות + 4 שליליות = 13 סה"כ</p>
              <p className="text-sm text-slate-600 mt-1">יחס חיובי-שלילי: 69% חיובי</p>
            </div>
          </div>
          <p className="text-indigo-800 leading-relaxed">
            <strong>שימו לב:</strong> שתי הקבוצות בעלות אותו יחס של התנהגויות חיוביות לשליליות (69% חיובי)! 
            למרות זאת, אנשים נוטים להעריך יתר על המידה את כמות ההתנהגויות השליליות בקבוצת המיעוט.
          </p>
        </div>

        {/* Charts Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Perception Chart */}
          <div className="bg-white p-8 rounded-3xl shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">תפיסת גודל הקבוצות</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={perceptionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{fontSize: 12, fontWeight: 600}} />
                <YAxis domain={[0, 100]} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" fill="#4f46e5" name="תפיסה ממוצעת" radius={[8, 8, 0, 0]} />
                <Bar dataKey="actual" fill="#94a3b8" name="ערך אמיתי" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-center text-sm text-slate-500 mt-4">
              כחול = תפיסה ממוצעת | אפור = ערך אמיתי
            </p>
          </div>

          {/* Ratings Chart */}
          <div className="bg-white p-8 rounded-3xl shadow-xl">
            <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">דירוג חיבוב ממוצע</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ratingsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{fontSize: 12, fontWeight: 600}} />
                <YAxis domain={[1, 10]} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Individual Results Scatter */}
        <div className="bg-white p-8 rounded-3xl shadow-xl">
          <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">תפיסה אינדיבידואלית של קבוצה ב' (מיעוט)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" dataKey="index" name="משתתף" tick={{fontSize: 10}} />
              <YAxis type="number" domain={[0, 100]} name="תפיסה %" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{borderRadius: '12px', border: 'none'}} />
              <Scatter 
                data={results.map((r, i) => ({ index: i + 1, perceived: r.perceivedB }))} 
                fill="#0ea5e9" 
                dataKey="perceived"
              />
            </ScatterChart>
          </ResponsiveContainer>
          <p className="text-center text-sm text-slate-500 mt-4">
            קו אדום בדמיון = 33% (הערך האמיתי). נקודות מעל 33% מצביעות על הערכת יתר.
          </p>
        </div>

        {/* Refresh Button */}
        <div className="text-center mt-12">
          <button
            onClick={loadResults}
            className="bg-indigo-600 text-white px-8 py-4 rounded-xl hover:bg-indigo-700 transition-all shadow-lg font-bold"
          >
            רענן נתונים
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
