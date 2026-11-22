// اختبارات نموذج الدخول بالإيميل (v84): منطق كلمة السر + فحوص ثابتة على الواجهة والكود.
import fs from "node:fs";
import { isEmail, passwordProblem, authMessage, COMMON_PASSWORDS } from "../login-policy.js";
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log("PASS - " + name); } else { fail++; console.log("FAIL - " + name); } };
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../style.css", import.meta.url), "utf8");

// --- سياسة كلمة السر ---
ok("قصيرة (7) مرفوضة", passwordProblem("abc1234", "a@b.co") !== "");
ok("8 حروف وأرقام مقبولة", passwordProblem("blue7Tiger", "a@b.co") === "");
ok("شائعة مرفوضة (حتى بحروف كبيرة)", passwordProblem("PassWord123", "a@b.co") !== "");
ok("12345678 مرفوضة", passwordProblem("12345678") !== "");
ok("حروف بس من غير أرقام مرفوضة", passwordProblem("onlyletters") !== "");
ok("أرقام بس مرفوضة", passwordProblem("73918264") !== "");
ok("حرف واحد متكرر مرفوضة", passwordProblem("aaaaaaaaaa") !== "");
ok("فيها جزء من الإيميل مرفوضة", passwordProblem("ibrahim2026x", "ibrahim@mail.com") !== "");
ok("أكتر من 128 مرفوضة", passwordProblem("a1".repeat(70)) !== "");
ok("عربي + حروف وأرقام مقبولة", passwordProblem("كلمةسر٢٠٢٦abc9") === "");
ok("رموز + حروف مقبولة", passwordProblem("Hello!World") === "");
ok("null/undefined ما بتكسرش", typeof passwordProblem(undefined) === "string" && typeof passwordProblem(null) === "string");

// --- الإيميل ---
ok("إيميل صحيح", isEmail("me@mysite.com"));
ok("إيميل من غير @ مرفوض", !isEmail("mysite.com"));
ok("إيميل فيه مسافة مرفوض", !isEmail("me @mysite.com"));
ok("إيميل أطول من 254 مرفوض", !isEmail("a".repeat(250) + "@b.com"));
ok("مش نص مرفوض", !isEmail(null) && !isEmail(123));

// --- رسايل الأخطاء (مفيش تسريب لوجود الحساب) ---
const a1 = authMessage({ code: "auth/user-not-found" }), a2 = authMessage({ code: "auth/wrong-password" }), a3 = authMessage({ code: "auth/invalid-credential" });
ok("إيميل غلط = كلمة سر غلط (نفس الرسالة)", a1 === a2 && a2 === a3);
ok("too-many-requests له رسالة", authMessage({ code: "auth/too-many-requests" }).includes("محاولات كتير"));
ok("كود مجهول ما بيكسرش", typeof authMessage({}) === "string" && typeof authMessage(null) === "string");

// --- الواجهة والكود ---
for (const id of ["loginForm", "lfEmail", "lfPass", "lfName", "lfSubmit", "lfForgot", "lfTabIn", "lfTabUp", "lfEye", "googleBtn", "loginMsg"])
  ok("العنصر #" + id + " موجود", html.includes('id="' + id + '"'));
ok("حقل الباسورد type=password", /id="lfPass" type="password"/.test(html));
ok("autocomplete للإيميل والباسورد", /id="lfEmail"[^>]*autocomplete="email"/.test(html) && /id="lfPass"[^>]*autocomplete="current-password"/.test(html));
ok("الفورم من غير action (مفيش إرسال خارجي)", !/<form[^>]*action=/.test(html));
ok("زرار جوجل لسه موجود", /id="googleBtn"/.test(html));
ok("الرسايل بتتكتب بـ textContent مش innerHTML", /m\.textContent = t \|\| ""/.test(app) && !/loginMsg[^;]*innerHTML/.test(app));
ok("استيراد دوال Firebase للإيميل", ["createUserWithEmailAndPassword", "signInWithEmailAndPassword", "sendPasswordResetEmail", "sendEmailVerification", "updateProfile"].every(f => new RegExp("import \\{[\\s\\S]*" + f + "[\\s\\S]*\\} *\\n? *from \"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js\"").test(app)));
ok("تأكيد الإيميل بيتبعت بعد التسجيل", /sendEmailVerification\(cred\.user\)/.test(app));
ok("إعادة تعيين كلمة السر برسالة محايدة", /لو الإيميل ده مسجّل عندنا/.test(app));
ok("قفل مؤقت بعد 5 محاولات غلط", /\+\+LF\.fails >= 5/.test(app) && /lockUntil = Date\.now\(\) \+ 30000/.test(app));
ok("الباسورد بيتمسح بعد النجاح وبعد الخروج", /\$\("#lfPass"\)\.value = ""/.test(app) && /\["#lfEmail", "#lfPass", "#lfName"\]/.test(app));
ok("الباسورد مش بيتخزّن في localStorage/sessionStorage/Firestore", !/(localStorage|sessionStorage)[^;\n]*lfPass/.test(app) && !/lfPass[^;\n]*(setDoc|addDoc|localStorage|sessionStorage)/.test(app));
ok("الاسم بيتاخد من pendingName قبل updateProfile (race)", (app.match(/user\.displayName \|\| LF\.pendingName/g) || []).length === 2);
ok("auth.languageCode جوه فرع التهيئة", /auth = getAuth\(fb\); auth\.languageCode = "ar";/.test(app));
ok("المالك لسه محتاج email_verified", /u\.emailVerified/.test(app) && /request\.auth\.token\.email_verified == true/.test(fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8")));
ok("CSS: حقول بحجم 16px (من غير zoom على الموبايل)", /\.lf-field input\{[^}]*font-size:16px/.test(css));
ok("CSS: عناصر hidden جوه شاشة الدخول فعلًا بتختفي (display:block كان بيلغيها)", /#login \[hidden\]\{display:none!important\}/.test(css));
ok("CSS: زرار إظهار كلمة السر على اليمين وبادينج الحقل متظبط (ما يركبش على النقط)", /\.lf-pass input\{padding-left:14px;padding-right:64px\}/.test(css) && /\.lf-eye\{position:absolute;right:6px;left:auto/.test(css));
ok("CSP ما اتغيّرتش (script-src فيه 'self')", /script-src 'self'/.test(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8")));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
