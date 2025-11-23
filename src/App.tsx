import React, { useState, useEffect } from 'react';
import { CheckCircle, Send, PenTool, Home, AlertCircle, FileText, Users, Clock, Phone, Mail, MessageSquare } from 'lucide-react';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

// إعدادات Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBWH9d0OhEcUcTMYxTYIXpw_URi_7Dt51U",
  authDomain: "survey-app999.firebaseapp.com",
  projectId: "survey-app999",
  storageBucket: "survey-app999.firebasestorage.app",
  messagingSenderId: "240042826536",
  appId: "1:240042826536:web:8380f5cd360f40557f8e1d",
  measurementId: "G-T3MCQP57NY"
};

// تهيئة التطبيق
let app, db, auth;
try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
} catch (error) {
  console.error("Firebase Error:", error);
}

const App = () => {
  const [user, setUser] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    tenantName: '', phoneNumber: '', unitNumber: '', buildingName: '',
    maintenanceRating: 0, cleanlinessRating: 0, safetyRating: 0,
    communicationRating: 0, renewalRating: 0, staffRating: 0,
    responseSpeedRating: 0, feedback: ''
  });

  useEffect(() => {
    if (!auth) return;
    signInAnonymously(auth).catch((err) => console.error("Auth failed:", err));
    return onAuthStateChanged(auth, setUser);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRating = (category, value) => {
    setFormData(prev => ({ ...prev, [category]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!auth?.currentUser) {
      try { await signInAnonymously(auth); } 
      catch(e) { setError('فشل الاتصال. تأكد من الإنترنت.'); setLoading(false); return; }
    }

    try {
      await addDoc(collection(db, 'surveys'), {
        ...formData,
        submittedAt: serverTimestamp(),
        userId: auth.currentUser?.uid || 'anonymous',
        status: 'new'
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء الإرسال.');
    } finally {
      setLoading(false);
    }
  };

  // أيقونة النجمة (SVG مباشر لضمان اللون)
  const StarIcon = ({ filled, onClick }) => (
    <svg onClick={onClick} width="34" height="34" viewBox="0 0 24 24" 
      fill={filled ? "#FFD700" : "none"} stroke={filled ? "#FFD700" : "#9CA3AF"} 
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" 
      className="cursor-pointer transition-transform active:scale-90"
      style={{ minWidth: '34px', minHeight: '34px' }}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );

  const StarRating = ({ category, value, label, icon: Icon }) => (
    <div className="mb-5 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-3 text-gray-700 font-bold text-sm">
        <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600"><Icon size={18} /></div>
        <span>{label}</span>
      </div>
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon key={star} filled={star <= value} onClick={() => handleRating(category, star)} />
        ))}
      </div>
    </div>
  );

  if (submitted) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl text-center">
          <CheckCircle size={40} className="text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">شكراً لك!</h2>
          <p className="text-gray-600 mb-6">تم استلام تقييمك بنجاح.</p>
          <button onClick={() => window.location.reload()} className="w-full bg-blue-600 text-white py-3 rounded-xl">تقييم جديد</button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 py-6 px-4 font-sans pb-12">
      <div className="max-w-xl mx-auto">
        <div className="bg-gradient-to-r from-blue-800 to-blue-600 rounded-t-2xl p-6 text-white shadow-lg text-center">
          <h2 className="text-base font-bold opacity-90 mb-2">الهلال الأحمر الإماراتي - شركة ذا اتش العقارية</h2>
          <h1 className="text-2xl font-bold">استبيان رضا المستأجرين</h1>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-b-2xl shadow-lg p-5">
          {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm flex gap-2"><AlertCircle size={18}/>{error}</div>}
          
          <div className="mb-6 space-y-3">
            <h3 className="text-lg font-bold text-gray-800 border-r-4 border-blue-600 pr-2">بيانات المستأجر</h3>
            <input type="text" name="tenantName" onChange={handleInputChange} className="w-full p-3 rounded-lg border border-gray-300 bg-gray-50" placeholder="اسم المستأجر" />
            <input type="tel" name="phoneNumber" onChange={handleInputChange} className="w-full p-3 rounded-lg border border-gray-300 bg-gray-50 text-right dir-ltr" placeholder="رقم الهاتف" />
            <div className="flex gap-2">
              <input type="text" name="buildingName" onChange={handleInputChange} className="w-1/2 p-3 rounded-lg border border-gray-300 bg-gray-50" placeholder="المبنى" />
              <input type="text" name="unitNumber" onChange={handleInputChange} className="w-1/2 p-3 rounded-lg border border-gray-300 bg-gray-50" placeholder="الشقة" />
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-3 border-r-4 border-blue-600 pr-2">التقييم</h3>
            <StarRating category="renewalRating" value={formData.renewalRating} label="سهولة تجديد العقد" icon={FileText} />
            <StarRating category="staffRating" value={formData.staffRating} label="تعامل الموظفين" icon={Users} />
            <StarRating category="responseSpeedRating" value={formData.responseSpeedRating} label="سرعة الاستجابة" icon={Clock} />
            <StarRating category="maintenanceRating" value={formData.maintenanceRating} label="الصيانة" icon={PenTool} />
            <StarRating category="cleanlinessRating" value={formData.cleanlinessRating} label="النظافة" icon={CheckCircle} />
            <StarRating category="safetyRating" value={formData.safetyRating} label="الأمن والسلامة" icon={Home} />
          </div>

          <div className="mb-6 relative">
            <MessageSquare className="absolute top-3 right-3 text-gray-400" size={18} />
            <textarea name="feedback" onChange={handleInputChange} rows="3" className="w-full pr-10 p-3 rounded-xl border border-gray-300 bg-gray-50" placeholder="ملاحظات..."></textarea>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg flex justify-center gap-2">
            {loading ? 'جاري الإرسال...' : <><span>إرسال</span><Send size={20} className="rotate-180" /></>}
          </button>
          
          <div className="mt-6 pt-4 border-t text-center text-xs text-gray-500">
            <div className="flex justify-center gap-4 mb-2">
              <a href="tel:026996619" className="text-green-600 font-bold dir-ltr">02 699 6619</a>
              <a href="mailto:realestate@rcuae.ae" className="text-blue-600 font-bold">realestate@rcuae.ae</a>
            </div>
            &copy; {new Date().getFullYear()} شركة ذا اتش العقارية
          </div>
        </form>
      </div>
    </div>
  );
};
export default App;


