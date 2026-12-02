# MyTerminal

محیط اجرای چندزبانه و توسعه‌پذیر در کنار Notepad++ برای ویندوز.

> وضعیت: نسخه آغازین (Foundation). این نسخه زیرساخت رابط و Runnerها را فراهم می‌کند؛ پشتیبانی زبان‌ها در جدول پایین شفاف است.

## امکانات نسخه آغازین
- رابط گرافیکی مبتنی بر Electron
- دریافت مسیر فایل از خط فرمان (مناسب اتصال به Notepad++)
- اجرای Python، JavaScript و PHP
- کامپایل و اجرای C و C++
- کامپایل و اجرای ساده Java (کلاس بدون package)
- نمایش جداگانه خروجی استاندارد، خطاها و کد خروج
- توقف اجرای فرایند
- تشخیص ابزارهای نصب‌شده و نمایش وضعیت اولیه
- رابط فارسی با نمایش کد و ترمینال از چپ به راست

## پیش‌نیازها
- Windows 10 یا جدیدتر
- Node.js و npm
- ابزارهای زبان‌هایی که می‌خواهید اجرا کنید:
  - Python 3
  - Node.js
  - PHP
  - MSYS2 MinGW-w64 GCC/G++
  - JDK (شامل javac و java)

## راه‌اندازی
1. فایل ZIP مخزن را دانلود و استخراج کنید یا مخزن را clone کنید.
2. در پوشه پروژه اجرا کنید:
   ```bat
   install.bat
   ```
3. سپس اجرا کنید:
   ```bat
   start.bat
   ```

## اتصال به Notepad++
از منوی Run در Notepad++ این دستور را تنظیم کنید (مسیر پوشه را با محل واقعی پروژه جایگزین کنید):

```bat
cmd /c start "" "C:\\MyTerminal\\start.bat" "$(FULL_CURRENT_PATH)"
```

یا مستقیماً:
```bat
"C:\\MyTerminal\\node_modules\\.bin\\electron.cmd" "C:\\MyTerminal" "$(FULL_CURRENT_PATH)"
```

## سطح پشتیبانی در این نسخه

| زبان | سطح |
|---|---|
| Python | Executable |
| JavaScript (Node.js) | Executable |
| PHP | Executable |
| C (GCC) | Compile + Run |
| C++ (G++) | Compile + Run |
| Java (بدون package) | Compile + Run |
| TypeScript | شناسایی؛ Runner در نسخه بعد |
| HTML | شناسایی؛ Preview در نسخه بعد |
| CSS / JSON / YAML / Markdown | شناسایی و نمایش؛ بدون اجرای کد |

## نکات
- MyTerminal کدهای شما را به‌صورت خودکار اصلاح نمی‌کند.
- ابزارهای لازم باید روی سیستم نصب و در PATH باشند.
- اجرای کد ناشناس می‌تواند به فایل‌ها و سیستم شما آسیب بزند؛ فقط کدهای مورد اعتماد را اجرا کنید.
- این نسخه هنوز Debugger، مدیریت بسته‌ها، Remote Runner و پشتیبانی کامل Frameworkها را ندارد.

## دریافت ZIP آماده
پس از اجرای موفق Workflow در GitHub:
1. وارد زبانه **Actions** مخزن شو.
2. آخرین اجرای **Build Windows ZIP** را باز کن.
3. از بخش **Artifacts** فایل `MyTerminal-Windows` را دریافت کن.

برای اجرای دستی ساخت نیز از Actions، گزینه **Build Windows ZIP** و سپس **Run workflow** را انتخاب کن.

## ساختار
- `src/main.js`: پنجره و مدیریت فرایندها
- `src/preload.js`: API امن بین رابط و هسته
- `src/runner.js`: اجرای زبان‌ها
- `src/renderer.js`: منطق رابط
- `src/index.html` و `src/styles.css`: رابط کاربری
- `languages/registry.json`: فهرست زبان‌ها و سطح پشتیبانی

## مجوز
MIT
