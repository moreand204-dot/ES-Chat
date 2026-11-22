// قواعد نموذج الدخول بالإيميل (منطق صافي من غير DOM عشان يتختبر).
// ملحوظة: دي حماية للتجربة بس. الحماية الحقيقية على سيرفر Firebase (تشفير كلمة السر + حد المحاولات + سياسة كلمة السر).
export const COMMON_PASSWORDS = new Set([
  "12345678", "123456789", "1234567890", "11111111", "00000000", "12341234", "87654321",
  "password", "password1", "password123", "qwertyui", "qwerty123", "abcd1234", "abc12345",
  "iloveyou", "admin123", "welcome1", "letmein1", "asdfghjk", "a1b2c3d4"
]);

export const isEmail = v => typeof v === "string" && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

// بيرجّع نص الخطأ بالعربي، أو "" لو كلمة السر مقبولة.
export function passwordProblem(pass, email = "") {
  const p = String(pass || "");
  if (p.length < 8) return "كلمة السر لازم تكون 8 حروف على الأقل.";
  if (p.length > 128) return "كلمة السر طويلة قوي (الحد 128 حرف).";
  if (COMMON_PASSWORDS.has(p.toLowerCase())) return "كلمة السر دي شائعة وسهل تتخمّن. اختار غيرها.";
  const local = String(email).split("@")[0].toLowerCase();
  if (local.length >= 3 && p.toLowerCase().includes(local)) return "كلمة السر ماينفعش تحتوي على جزء من إيميلك.";
  if (/^(.)\1+$/.test(p)) return "كلمة السر ماينفعش تكون حرف واحد متكرر.";
  const classes = [/\p{L}/u.test(p), /\d/.test(p), /[^\p{L}\d]/u.test(p)].filter(Boolean).length;
  if (classes < 2) return "استخدم خليط من حروف وأرقام (أو رموز).";
  return "";
}

// رسايل الأخطاء. الدخول الغلط دايمًا برسالة واحدة (إيميل غلط = كلمة سر غلط) عشان محدش يعرف مين مسجّل.
export function authMessage(e) {
  const c = (e && e.code) || "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-login-credentials"].includes(c))
    return "الإيميل أو كلمة السر غلط. لو حسابك اتعمل بجوجل استخدم زرار «الدخول بحساب جوجل».";
  const m = {
    "auth/invalid-email": "الإيميل شكله غلط.",
    "auth/email-already-in-use": "الإيميل ده عليه حساب بالفعل. سجّل دخول، أو استخدم «نسيت كلمة السر»، أو زرار جوجل لو سجّلت بيه قبل كده.",
    "auth/weak-password": "كلمة السر ضعيفة. اختار كلمة أطول وأصعب.",
    "auth/password-does-not-meet-requirements": "كلمة السر مش مطابقة لسياسة الموقع (طول وحروف وأرقام).",
    "auth/too-many-requests": "محاولات كتير. استنى شوية وجرّب تاني.",
    "auth/user-disabled": "الحساب ده موقوف.",
    "auth/network-request-failed": "مشكلة في الاتصال بالإنترنت.",
    "auth/operation-not-allowed": "التسجيل بالإيميل مش مفعّل في Firebase Authentication (Sign-in method ← Email/Password).",
    "auth/unauthorized-domain": "الدومين ده مش مضاف في Authorized domains جوه Firebase Authentication."
  }[c];
  return m || "حصل خطأ في تسجيل الدخول. جرّب تاني. (" + (c || "unknown") + ")";
}
