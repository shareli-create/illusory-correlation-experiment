
import React, { useState, useEffect, useCallback } from 'react';
import { ExperimentStep, BehaviorStatement, GroupType, ExperimentResults, BehaviorPool, Gender } from './types';
import { generateBehaviors } from './services/geminiService';
import { saveResults } from './services/sheetsService';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  Info, Play, ArrowLeft, RotateCcw, Brain, Users, BarChart2, CheckCircle2, ChevronLeft, AlertTriangle, Star, Hash, UserCircle
} from 'lucide-react';

const MALE_NAMES = ["יוסי", "דוד", "ירון", "אלון", "תומר", "עידן", "איתי", "אריאל", "עמית", "אור", "דניאל", "נועם"];
const FEMALE_NAMES = ["שרה", "עדי", "מיכל", "איה", "נועה", "רוני", "טל", "יעל", "מאיה", "הילה", "נטע", "שירה"];

const App: React.FC = () => {
  const [step, setStep] = useState<ExperimentStep>(ExperimentStep.INTRO);
  const [loading, setLoading] = useState(false);
  const [statements, setStatements] = useState<BehaviorStatement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<ExperimentResults>({
    perceivedA: 0,
    perceivedB: 0,
    ratingA: 5,
    ratingB: 5
  });

  const setupExperiment = async () => {
    setLoading(true);
    const pool = await generateBehaviors();
    
    const newStatements: BehaviorStatement[] = [];

    const createSet = (group: GroupType, posCount: number, negCount: number) => {
      const posItems = [...pool.positive].sort(() => Math.random() - 0.5).slice(0, posCount);
      const negItems = [...pool.negative].sort(() => Math.random() - 0.5).slice(0, negCount);
      
      posItems.forEach((item, i) => {
        const gender: Gender = Math.random() > 0.5 ? 'male' : 'female';
        const nameList = gender === 'male' ? MALE_NAMES : FEMALE_NAMES;
        const name = nameList[Math.floor(Math.random() * nameList.length)];
        
        newStatements.push({
          id: `${group}-pos-${i}`,
          group,
          name,
          behavior: gender === 'male' ? item.male : item.female,
          type: 'positive',
          gender
        });
      });
      
      negItems.forEach((item, i) => {
        const gender: Gender = Math.random() > 0.5 ? 'male' : 'female';
        const nameList = gender === 'male' ? MALE_NAMES : FEMALE_NAMES;
        const name = nameList[Math.floor(Math.random() * nameList.length)];

        newStatements.push({
          id: `${group}-neg-${i}`,
          group,
          name,
          behavior: gender === 'male' ? item.male : item.female,
          type: 'negative',
          gender
        });
      });
    };

    // Hamilton & Gifford Ratio:
    // Group A (Majority): 26 total (18 pos, 8 neg)
    // Group B (Minority): 13 total (9 pos, 4 neg)
    createSet('Group A', 18, 8);
    createSet('Group B', 9, 4);

    setStatements(newStatements.sort(() => Math.random() - 0.5));
    setLoading(false);
    setStep(ExperimentStep.LEARNING);
  };

  const nextStatement = () => {
    if (currentIndex < statements.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setStep(ExperimentStep.RATINGS);
    }
  };

  const reset = () => {
    setStep(ExperimentStep.INTRO);
    setCurrentIndex(0);
    setResults({ perceivedA: 0, perceivedB: 0, ratingA: 5, ratingB: 5 });
  };

  const groupLabel = (group: GroupType) => group === 'Group A' ? "קבוצה א'" : "קבוצה ב'";

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 max-w-4xl mx-auto font-sans">
      <header className="w-full mb-8 text-center">
        <h1 className="text-4xl font-extrabold text-indigo-900 mb-2 flex items-center justify-center gap-3">
          <Brain className="w-10 h-10 text-indigo-600" />
          מעבדת מתאם אשלייתי
        </h1>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg">
          חקר הטיות קוגניטיביות בתפיסת קבוצות חברתיות בהתאמה דקדוקית מלאה.
        </p>
      </header>

      <main className="w-full flex-grow flex flex-col">
        {step === ExperimentStep.INTRO && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 flex flex-col gap-6 animate-in fade-in zoom-in duration-300">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Info className="w-6 h-6 text-indigo-500" />
                פרוטוקול הניסוי
              </h2>
              <p className="text-slate-600 leading-relaxed text-lg">
                במהלך הניסוי תוצג בפניך סדרה של התנהגויות המשויכות לחברי <strong>קבוצה א'</strong> ו-<strong>קבוצה ב'</strong>. 
                אנא שים לב היטב לכל הצהרה כפי שהיא מופיעה.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-right">
                <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100">
                  <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                    <Users className="w-5 h-5" /> שלב התצפית
                  </h3>
                  <p className="text-sm text-indigo-700">קראו כל התנהגות ונסו לגבש רושם כללי על הקבוצות המופיעות.</p>
                </div>
                <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-100">
                  <h3 className="font-bold text-emerald-900 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> שלב המבחן
                  </h3>
                  <p className="text-sm text-emerald-700">לאחר מכן תתבקשו לבצע הערכת חיבוב ומשימת היזכרות בכמויות.</p>
                </div>
              </div>
            </div>
            <button 
              onClick={setupExperiment}
              disabled={loading}
              className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg hover:shadow-indigo-200 text-xl"
            >
              {loading ? "מכין את הניסוי..." : "התחל בניסוי"}
              {!loading && <Play className="w-6 h-6 rotate-180" />}
            </button>
          </div>
        )}

        {step === ExperimentStep.LEARNING && (
          <div className="flex flex-col items-center gap-8 w-full">
            <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden shadow-inner">
              <div 
                className="bg-indigo-600 h-full transition-all duration-300" 
                style={{ width: `${((currentIndex + 1) / statements.length) * 100}%` }}
              />
            </div>
            
            <div className={`bg-white rounded-[2.5rem] shadow-2xl p-10 w-full max-w-2xl border-t-[12px] text-center min-h-[350px] flex flex-col justify-between items-center gap-6 transform transition-all animate-in fade-in zoom-in duration-500 ${
              statements[currentIndex].group === 'Group A' ? 'border-blue-500' : 'border-purple-500'
            }`}>
              <div className="flex flex-col items-center gap-4">
                <div className={`flex items-center gap-3 px-8 py-3 rounded-full text-xl font-black tracking-tight shadow-sm ${
                  statements[currentIndex].group === 'Group A' ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'
                }`}>
                  <UserCircle className="w-6 h-6" />
                  {groupLabel(statements[currentIndex].group)}
                </div>
                <h3 className="text-4xl font-extrabold text-slate-800">{statements[currentIndex].name}</h3>
              </div>
              
              <div className="px-6">
                <p className="text-3xl text-slate-700 font-medium leading-tight">
                  "{statements[currentIndex].behavior}"
                </p>
              </div>

              <button 
                onClick={nextStatement}
                className="mt-4 bg-slate-900 hover:bg-black text-white rounded-full py-4 px-10 text-xl font-bold flex items-center gap-3 transition-transform hover:scale-105 shadow-xl"
              >
                להתנהגות הבאה <ChevronLeft className="w-6 h-6" />
              </button>
            </div>
            <p className="text-slate-400 font-bold tracking-widest uppercase text-sm bg-slate-100 px-4 py-1 rounded-full">
              תצפית {currentIndex + 1} מתוך {statements.length}
            </p>
          </div>
        )}

        {step === ExperimentStep.RATINGS && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
              <div className="bg-amber-100 p-3 rounded-xl">
                <Star className="w-7 h-7 text-amber-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800">חלק א': הערכת חיבוב כללית</h2>
            </div>
            
            <p className="text-slate-600 leading-relaxed text-lg">
              על סמך ההצהרות שקראת זה עתה, אנא דרג/י את הרושם הכללי שלך מהקבוצות המופיעות.
            </p>

            <div className="space-y-12 py-6">
              <div className="space-y-5">
                <p className="text-xl font-semibold text-slate-700">עד כמה <span className="text-indigo-600 font-black">קבוצה א'</span> חביבה בעיניך?</p>
                <div className="flex justify-between gap-1 md:gap-2">
                  {[1,2,3,4,5,6,7,8,9,10].map(v => (
                    <button 
                      key={v}
                      onClick={() => setResults({...results, ratingA: v})}
                      className={`flex-1 py-5 rounded-xl text-xl font-black transition-all ${results.ratingA === v ? 'bg-indigo-600 text-white shadow-xl scale-110 z-10' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-400 uppercase tracking-widest px-2">
                  <span>מאוד לא חביבה</span>
                  <span>מאוד חביבה</span>
                </div>
              </div>

              <div className="space-y-5">
                <p className="text-xl font-semibold text-slate-700">עד כמה <span className="text-purple-600 font-black">קבוצה ב'</span> חביבה בעיניך?</p>
                <div className="flex justify-between gap-1 md:gap-2">
                  {[1,2,3,4,5,6,7,8,9,10].map(v => (
                    <button 
                      key={v}
                      onClick={() => setResults({...results, ratingB: v})}
                      className={`flex-1 py-5 rounded-xl text-xl font-black transition-all ${results.ratingB === v ? 'bg-purple-600 text-white shadow-xl scale-110 z-10' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-400 uppercase tracking-widest px-2">
                  <span>מאוד לא חביבה</span>
                  <span>מאוד חביבה</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => setStep(ExperimentStep.ESTIMATION)}
              className="mt-6 bg-slate-800 hover:bg-slate-900 text-white font-bold py-5 px-10 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg text-xl"
            >
              המשך להערכת כמויות <ArrowLeft className="w-6 h-6" />
            </button>
          </div>
        )}

        {step === ExperimentStep.ESTIMATION && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
              <div className="bg-emerald-100 p-3 rounded-xl">
                <Hash className="w-7 h-7 text-emerald-600" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800">חלק ב': הערכת שכיחות</h2>
            </div>
            
            <p className="text-slate-600 leading-relaxed text-lg">
              נסו להיזכר בכמות המדויקת של התנהגויות שליליות שבוצעו על ידי כל קבוצה.
            </p>

            <div className="space-y-12 py-6">
              <div className="space-y-6">
                <p className="text-xl text-slate-700 font-semibold">מתוך 26 התנהגויות של <strong>קבוצה א'</strong>, כמה היו שליליות?</p>
                <input 
                  type="range" min="0" max="26" value={results.perceivedA} 
                  onChange={e => setResults({...results, perceivedA: parseInt(e.target.value)})}
                  className="w-full h-4 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between items-center px-1">
                  <span className="text-sm font-bold text-slate-400">0 התנהגויות</span>
                  <span className="bg-indigo-50 text-indigo-700 text-2xl font-black py-3 px-8 rounded-2xl border border-indigo-200 shadow-sm">
                    הערכה: {results.perceivedA}
                  </span>
                  <span className="text-sm font-bold text-slate-400">26 התנהגויות</span>
                </div>
              </div>

              <div className="space-y-6">
                <p className="text-xl text-slate-700 font-semibold">מתוך 13 התנהגויות של <strong>קבוצה ב'</strong>, כמה היו שליליות?</p>
                <input 
                  type="range" min="0" max="13" value={results.perceivedB} 
                  onChange={e => setResults({...results, perceivedB: parseInt(e.target.value)})}
                  className="w-full h-4 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
                <div className="flex justify-between items-center px-1">
                  <span className="text-sm font-bold text-slate-400">0 התנהגויות</span>
                  <span className="bg-purple-50 text-purple-700 text-2xl font-black py-3 px-8 rounded-2xl border border-purple-200 shadow-sm">
                    הערכה: {results.perceivedB}
                  </span>
                  <span className="text-sm font-bold text-slate-400">13 התנהגויות</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => {
                saveResults(results);
                setStep(ExperimentStep.RESULTS);
              }}
              className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-5 px-10 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg text-xl"
            >
              נתח תוצאות <CheckCircle2 className="w-6 h-6" />
            </button>
          </div>
        )}

        {step === ExperimentStep.RESULTS && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100 flex flex-col gap-10 animate-in fade-in zoom-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-6">
              <h2 className="text-4xl font-black text-slate-800">תוצאות הניסוי</h2>
              <button 
                onClick={reset}
                className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-800 transition-colors bg-indigo-50 px-4 py-2 rounded-lg"
              >
                <RotateCcw className="w-5 h-5" /> אפס ניסוי
              </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-slate-700 mb-6 flex items-center gap-2">
                    <BarChart2 className="w-6 h-6 text-indigo-500" />
                    דיוק הערכת שכיחות (%)
                  </h3>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: "א' (בפועל)", value: (8/26)*100 },
                        { name: "א' (נתפס)", value: (results.perceivedA/26)*100 },
                        { name: "ב' (בפועל)", value: (4/13)*100 },
                        { name: "ב' (נתפס)", value: (results.perceivedB/13)*100 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" fontSize={12} tick={{fill: '#475569', fontWeight: 'bold'}} axisLine={false} tickLine={false} />
                        <YAxis hide />
                        <Tooltip 
                          formatter={(value: number) => `${value.toFixed(1)}%`}
                          contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', textAlign: 'right'}}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={50}>
                          {[0, 1, 2, 3].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index < 2 ? '#6366f1' : '#a855f7'} fillOpacity={index % 2 === 0 ? 0.3 : 1} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-indigo-50 p-8 rounded-[2rem] border border-indigo-100 shadow-inner">
                  <h4 className="text-xl font-black text-indigo-900 mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6" /> 
                    ניתוח פסיכולוגי
                  </h4>
                  <p className="text-indigo-800 text-lg leading-relaxed font-medium">
                    משתתפים נוטים בדרך כלל <strong>להעריך יתר על המידה</strong> את השכיחות של התנהגויות שליליות בקבוצת המיעוט (קבוצה ב'). 
                    כיוון שגם קבוצה ב' היא נדירה וגם התנהגויות שליליות הן נדירות, הצימוד ביניהן נתפס כ"בולט" יותר בזיכרון—מה שמוביל ל<strong>מתאם אשלייתי</strong>.
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                <h3 className="text-xl font-bold text-slate-700 mb-6 flex items-center gap-2">
                  <Star className="w-6 h-6 text-amber-500" />
                  הפרשי חיבוב נתפסים
                </h3>
                <div className="space-y-8">
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">רושם מקבוצה א'</span>
                      <span className="text-4xl font-black text-indigo-600">{results.ratingA}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-6 rounded-full overflow-hidden shadow-inner">
                      <div className="bg-indigo-600 h-full transition-all duration-1000" style={{width: `${results.ratingA * 10}%`}} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">רושם מקבוצה ב'</span>
                      <span className="text-4xl font-black text-purple-600">{results.ratingB}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-6 rounded-full overflow-hidden shadow-inner">
                      <div className="bg-purple-600 h-full transition-all duration-1000" style={{width: `${results.ratingB * 10}%`}} />
                    </div>
                  </div>
                </div>

                <div className="mt-12 p-8 bg-slate-900 text-white rounded-[2rem] shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -translate-y-16 translate-x-16" />
                  <h4 className="text-2xl font-black mb-4">השלכות חברתיות</h4>
                  <p className="text-slate-300 text-lg leading-relaxed mb-6">
                    מנגנון קוגניטיבי זה מסביר מדוע קבוצות מיעוט סובלות לעיתים קרובות מסטריאוטיפים שליליים, 
                    גם כאשר שיעורי ההתנהגות שלהן זהים לחלוטין לאלו של קבוצת הרוב.
                  </p>
                  <div className="p-5 bg-slate-800 rounded-2xl border border-slate-700 shadow-sm">
                    <p className="text-sm text-slate-300 italic font-serif leading-relaxed">
                      "בולטות (Distinctiveness) יוצרת קשר כוזב בארכיטקטורה הקוגניטיבית שלנו." 
                      <br />— המילטון וגיפורד, 1976
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full py-8 mt-12 text-center text-slate-400 font-bold border-t border-slate-100">
        <p>&copy; {new Date().getFullYear()} מעבדת מתאם אשלייתי • סימולציה חינוכית</p>
      </footer>
    </div>
  );
};

export default App;
