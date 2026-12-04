# ES Chat Pro Bot API — عربي / English

واجهة البوتات الخاصة بـ ES Chat Pro أصبحت تدعم إدارة شبيهة بفكرة BotFather، مع بقاء التصميم والهوية والخصوصية خاصة بـ ES Chat Pro.

## المصادقة / Authentication

- إدارة البوت من المالك: `Authorization: Bearer FIREBASE_ID_TOKEN`
- استدعاءات البوت: `X-ES-Bot-Token: esb_live_...`
- رمز البوت يظهر مرة واحدة فقط، ويجب حفظه خارج الواجهة والمستودع العام.
- الخادم يخزن SHA-256 فقط، وليس الرمز الخام.

## إنشاء بوت / Create a bot

```http
POST /api/bot
Authorization: Bearer FIREBASE_ID_TOKEN
Content-Type: application/json

{"action":"create","name":"Support Bot","nameAr":"بوت الدعم","nameEn":"Support Bot"}
```

## إدارة شبيهة بـ BotFather / Bot management

كل العمليات التالية تحتاج Firebase ID Token للمالك، مع `botId`:

| العملية | الغرض |
|---|---|
| `token` | إصدار رمز جديد وإلغاء الرمز القديم |
| `setname` | تغيير الاسم العربي والإنجليزي |
| `setdescription` | ضبط الوصف العربي والإنجليزي |
| `setabouttext` | ضبط نبذة البوت بالعربي والإنجليزي |
| `setcommands` | حفظ قائمة الأوامر بلغتين |
| `setinline` | تشغيل أو إيقاف الوضع المضمّن |
| `setinlinegeo` | تشغيل أو إيقاف الموقع في الوضع المضمّن |
| `setjoingroups` | السماح أو منع إضافة البوت للمجموعات |
| `setprivacy` | تشغيل وضع الخصوصية داخل المجموعات |
| `setsettings` | تحديث الإعدادات الأربعة معًا |
| `disable` / `enable` | إيقاف أو تشغيل البوت |
| `deletebot` | تعطيل البوت نهائيًا منطقيًا |

مثال الأوامر:

```json
{
  "action":"setcommands",
  "botId":"BOT_ID",
  "commands":[
    {"command":"start","ar":"ابدأ","en":"Start"},
    {"command":"help","ar":"المساعدة","en":"Help"}
  ]
}
```

## إضافة البوت وإرسال الرسائل / Groups and messages

```json
{"action":"addToGroup","groupId":"GROUP_ID","admin":true}
```

النشر في القنوات أو المجموعات التي تمنع النشر العام يحتاج `admin:true` عند إضافة البوت.

```json
{
  "action":"sendMessage",
  "groupId":"GROUP_ID",
  "text":"مرحبًا / Hello",
  "textAr":"مرحبًا بك في ES Chat Pro",
  "textEn":"Welcome to ES Chat Pro",
  "buttons":[
    {"ar":"الموقع الرسمي","en":"Official website","url":"https://example.com"},
    {"ar":"الدعم","en":"Support","url":"https://example.com/support"}
  ]
}
```

الواجهة تختار `textAr` أو `textEn` حسب لغة الحساب، والأزرار تظهر بالعربية أو الإنجليزية. الأزرار الحالية روابط HTTPS فقط، وتفتح في تبويب آمن؛ لم يتم السماح بـ JavaScript أو روابط `javascript:` أو HTML خام.

## Webhook updates and signature / تحديثات Webhook والتوقيع

كل تحديث يرسل من الخادم يحتوي `event_id` فريدًا و`api_version: 1` و`created_at`. توجد الترويسات `X-ES-Event-Id` و`X-ES-Timestamp` و`X-ES-Signature`، والتوقيع بالشكل `sha256=<hex>` محسوب باستخدام HMAC-SHA256 على النص `timestamp + "." + rawRequestBody` باستخدام السر الذي يظهر مرة واحدة عند إعداد Webhook. يجب على المستقبل التحقق من التوقيع على الجسم الخام، ورفض الطوابع الزمنية القديمة (مثلًا أقدم من 5 دقائق)، وتخزين `event_id` لمنع تنفيذ الحدث مرتين.

الخادم لا يتبع استجابات Redirect عند التسليم، وتظل مهلة الطلب 4.5 ثانية. لا توجد إعادة محاولة تلقائية حاليًا؛ لذلك على المستقبل أن يكون قادرًا على معالجة التكرار، ويجب عدم اعتبار إرسال ناجح إلا عند استجابة HTTP من 200 إلى 299.

## الخصوصية / Privacy

- الإرسال إلى المحادثات الخاصة مرفوض عمدًا؛ لا يتم تمرير مفاتيح E2EE إلى الخادم.
- البوت ينشر فقط في مجموعة أو قناة هو عضو فيها.
- القناة أو المجموعة المقيدة تتطلب أن يكون البوت مشرفًا.
- بيانات الأسرار في `botSecrets` ممنوعة من Firestore Client Rules.
- طول الرسالة 2000 حرف، وعدد الأزرار 8 كحد أقصى.
- Webhook واستقبال Updates وأزرار Callback داخلية ليست ضمن هذه المرحلة؛ الأزرار الحالية HTTPS آمنة فقط.

## الاختبارات

تم تشغيل فحص JavaScript لكل من `app.js` و`e2ee.js` و`api/notify.js` و`api/bot.js`، واختبارات الأمان الموجودة بالمشروع: **22/22**، بالإضافة إلى فحص Bot API الثابت.


## ES Bot API v1 — مسارات Telegram-style

بعد النشر على نطاق HTTPS، يمكن استدعاء المسارات بالشكل التالي:

```text
POST https://YOUR_DOMAIN/bot<TOKEN>/getMe
POST https://YOUR_DOMAIN/bot<TOKEN>/sendMessage
POST https://YOUR_DOMAIN/bot<TOKEN>/editMessageText
POST https://YOUR_DOMAIN/bot<TOKEN>/deleteMessage
POST https://YOUR_DOMAIN/bot<TOKEN>/setWebhook
POST https://YOUR_DOMAIN/bot<TOKEN>/deleteWebhook
POST https://YOUR_DOMAIN/bot<TOKEN>/getWebhookInfo
POST https://YOUR_DOMAIN/bot<TOKEN>/getUpdates
POST https://YOUR_DOMAIN/bot<TOKEN>/answerCallbackQuery
```

### مثال إرسال رسالة

```json
{
  "chat_id": "GROUP_ID",
  "text": "أهلًا من ES Bot API",
  "reply_markup": {
    "inline_keyboard": [[
      {"text": "مساعدة", "callback_data": "help"},
      {"text": "الموقع", "url": "https://example.com"}
    ]]
  }
}
```

الـ `chat_id` في الإصدار الأول هو معرّف مجموعة أو قناة داخل ES Chat، ويجب أن يكون البوت عضوًا فيها، كما يجب أن يكون مشرفًا إذا كانت القناة أو إعداد المجموعة يتطلبان ذلك.

### Updates

- الرسائل التي تصل إلى البوت والضغطات على أزراره تُحفظ في `botUpdates/{botId}/items`.
- `getUpdates` يدعم `offset` و`limit` حتى 100 حدث.
- عند ضبط Webhook، يُرسل الحدث أيضًا إلى رابط Webhook الموثق بتوقيع HMAC-SHA256 الخاص بـ ES Chat.
- التوكن لا يُحفظ خامًا؛ يتم التحقق منه عبر SHA-256.

### حدود المرحلة الأولى

المرحلة الحالية تدعم النصوص والأزرار وعمليات الرسائل وUpdates وWebhook والوسائط المضمنة، كما تدعم الملفات الأكبر عبر الرفع المجزأ الموضح في المرحلة الرابعة.


## الوسائط — المرحلة الثانية

لأسباب أمنية وحماية من SSRF، الإصدار الحالي يقبل الوسائط كـ **Data URL base64** فقط، وليس كرابط خارجي:

```json
{
  "chat_id": "GROUP_ID",
  "photo": "data:image/jpeg;base64,/9j/4AAQ...",
  "caption": "صورة من البوت"
}
```

المسارات المدعومة:

```text
POST /bot<TOKEN>/sendPhoto
POST /bot<TOKEN>/sendDocument
POST /bot<TOKEN>/sendAudio
POST /bot<TOKEN>/sendVideo
```

للمستند أو الصوت أو الفيديو:

```json
{
  "chat_id": "GROUP_ID",
  "document": "data:application/pdf;base64,JVBERi0x...",
  "file_name": "manual.pdf",
  "caption": "الدليل"
}
```

الحد الأقصى للطلب المضمن حوالي 700 KB، والملف المضمّن محدود تقريبًا إلى 360 KB بعد فك Base64، والصورة إلى 400 KB داخل مستند الرسالة. الملفات الأكبر تحتاج طبقة تخزين خارجية أو رفعًا مجزأً في مرحلة لاحقة.


## SDKs مبدئية

### JavaScript

```js
import { ESBot } from "./sdk/es-bot.js";
const bot = new ESBot(process.env.ES_BOT_TOKEN, { baseUrl: "https://chat.example.com" });
const me = await bot.getMe();
await bot.sendMessage("GROUP_ID", "أهلًا من JavaScript", {
  reply_markup: { inline_keyboard: [[{ text: "مساعدة", callback_data: "help" }]] }
});
```

### Python

```python
import os
from es_bot import ESBot

bot = ESBot(os.environ["ES_BOT_TOKEN"], "https://chat.example.com")
print(bot.get_me())
bot.send_message("GROUP_ID", "أهلًا من Python")
```

الـ SDKs تغطي حاليًا: `getMe`، الرسائل والوسائط، تعديل وحذف الرسائل، Webhook، Updates، وCallback Queries.


## رفع الملفات الكبيرة على أجزاء — المرحلة الرابعة

لملف أكبر من حدود Base64، قسّم الملف إلى أجزاء Base64 لا يتجاوز الجزء الواحد 400 KB:

```json
{
  "file_name": "manual.pdf",
  "mime_type": "application/pdf",
  "bytes": 1200000,
  "total_parts": 3,
  "part_index": 0,
  "part_bytes": 400000,
  "data": "JVBERi0x..."
}
```

أرسل كل جزء إلى:

```text
POST /bot<TOKEN>/uploadFile
```

الاستجابة الأولى تحتوي `upload_id` و`access_key`. بعد إرسال كل الأجزاء:

```json
{
  "upload_id": "UPLOAD_ID",
  "access_key": "ACCESS_KEY"
}
```

إلى:

```text
POST /bot<TOKEN>/completeFile
```

ستحصل على `file_id` ورابط تنزيل موقّع. استخدمهما في `sendDocument` أو `sendAudio` أو `sendVideo`:

```json
{
  "chat_id": "GROUP_ID",
  "document": "esfile_FILE_ID",
  "access_key": "ACCESS_KEY",
  "caption": "الملف الكامل"
}
```

- الحد الأقصى للملف: 15 MB.
- الأجزاء تخزن منفصلة ولا توضع كلها في مستند Firestore واحد.
- رابط التنزيل لا يظهر إلا بعد اكتمال الرفع، وموقّع بمفتاح عشوائي لا يتم تخزينه خامًا.
- واجهة ES Chat تعرض الملف كرابط تنزيل آمن داخل الرسالة.

> **تحديث:** الملفات الأكبر من حدود Base64 لا تحتاج تخزينًا خارجيًا في هذه المرحلة؛ استخدم `uploadFile` و`completeFile` الموضحين أدناه لرفعها على أجزاء حتى 15 MB.

## ES Bot Engine — المرحلة الخامسة

كل رسالة مجموعة تمر على محرك التشغيل قبل إرسالها للبوت:

- يحلل الأوامر بصيغة `/command arguments`.
- يدعم توجيه الأمر إلى بوت محدد مثل `/help@mybot`.
- يضيف `message.command` إلى الـ Update عند اكتشاف أمر.
- عند تفعيل وضع الخصوصية، لا يرسل الرسائل العادية للبوت؛ يرسل الأوامر والردود الموجهة إليه فقط.
- يطبق حدًا قدره 120 تحديثًا لكل بوت في الدقيقة داخل نسخة الخادم.
- يضيف معلومات المحرك داخل `engine` في الـ Update.

## إحصائيات وسجل التشغيل — المرحلة السادسة

من مدير ESFather اضغط **تحديث الإحصائيات** داخل تفاصيل البوت، أو استخدم إجراء المالك:

```json
{"action":"stats","botId":"BOT_ID"}
```

الاستجابة تعرض عدادات:

- كل التحديثات المستلمة.
- الرسائل والأوامر.
- ضغطات أزرار Callback.
- Webhook الناجح وأخطاء Webhook.
- آخر نشاط ونوع آخر حدث.
- آخر 50 سجلًا تشغيليًا، مع الاحتفاظ بحد أقصى 100 سجل لكل بوت.

تسجيل الإحصائيات Best-effort؛ إذا تعذر التخزين المؤقت للسجل لا يتوقف تسليم الرسائل أو Webhook.

## توافق Telegram-style — المرحلة السابعة

تمت إضافة:

```text
getChat
getChatMember
getChatAdministrators
sendLocation
sendPoll
forwardMessage
copyMessage
```

مثال:

```json
{
  "chat_id": "GROUP_ID",
  "question": "ما رأيك؟",
  "options": ["ممتاز", "جيد", "يحتاج تحسين"]
}
```

يتم التحقق من عضوية البوت في المصدر والوجهة قبل `forwardMessage` أو `copyMessage`، كما يتم التحقق من نطاق خطوط الطول والعرض ومن عدد خيارات الاستفتاء.

## الأجهزة المرتبطة — ربط بوت بحساب مستخدم آخر (المرحلة الثامنة)

على غرار "الأجهزة المرتبطة" في واتساب، يمكن لأي مستخدم ربط بوت (أنشأه هو أو أنشأه شخص آخر) بحسابه، فيكتسب البوت صلاحية الانضمام والإرسال في مجموعاته وقنواته التي هو عضو أو مشرف فيها — من غير ما يحتاج يكون هو صاحب البوت الأصلي، ومن غير ما يحتاج ينادي `addToGroup` بنفسه لكل مجموعة.

**تنبيه خصوصية:** الربط لا يمنح البوت أي وصول للمحادثات الخاصة المشفّرة (E2EE)، ولا يُمرَّر أي مفتاح تشفير للخادم أو للبوت تحت أي ظرف.

### 1) المالك يطلب كود/رابط ربط

```http
POST /api/link-device
Authorization: Bearer FIREBASE_ID_TOKEN
Content-Type: application/json

{"action":"create"}
```

الرد: `{"requestId","code","qrPayload","expiresInSeconds":70}`. الكود صالح لمدة ~70 ثانية وبيتجدد تلقائيًا من واجهة "الأجهزة المرتبطة".

### 2) البوت يأكّد الكود برمزه السري

```http
POST /api/link-device
X-ES-Bot-Token: esb_live_...
Content-Type: application/json

{"action":"confirm","requestId":"REQUEST_ID","code":"CODE_FROM_OWNER"}
```

عند النجاح يتسجل البوت كـ "جهاز مرتبط" بحساب صاحب الكود، ويقدر بعدها ينفّذ `addToGroup` على أي مجموعة هو عضو/مشرف فيها.

### 3) إلغاء الربط

```json
{"action":"revoke","deviceId":"DEVICE_ID"}
```
(يحتاج `Authorization: Bearer FIREBASE_ID_TOKEN` لصاحب الحساب) — بيلغي صلاحية البوت فورًا.
