import React, { useEffect, useRef, useState } from 'react';
import './App.css';

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('standalone-theme') || 'light');
  const toastRef = useRef(null);
  const preloaderRef = useRef(null);

  useEffect(() => {
    const preloader = preloaderRef.current;
    if (!preloader) return;

    if (!sessionStorage.getItem('preloaderShown')) {
      sessionStorage.setItem('preloaderShown', 'true');
      preloader.classList.add('e');
      
      const handleTransitionEnd = (e) => {
        if (e.propertyName === 'opacity' && getComputedStyle(preloader).opacity === '0') {
          preloader.remove();
        }
      };
      
      preloader.addEventListener('transitionend', handleTransitionEnd);
      setTimeout(() => preloader.classList.add('h'), 1500);

      return () => {
        preloader.removeEventListener('transitionend', handleTransitionEnd);
      };
    } else {
      preloader.style.display = 'none';
      preloader.remove();
    }
  }, []);

  const notify = (message) => {
    const toast = toastRef.current;
    if (toast) {
      toast.innerText = message;
      toast.classList.add('active');
      setTimeout(() => toast.classList.remove('active'), 3000);
    }
  };

  const getUserInfo = async (accessToken) => {
    try {
      notify("جارٍ تسجيل الدخول، يرجى الانتظار...");
      const response = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: "Bearer " + accessToken }
      });
      if (!response.ok) throw new Error("Failed to fetch user info");
      const userData = await response.json();
      const user = { name: userData.name, email: userData.email, image: userData.picture };

      localStorage.setItem("userLoggedIn", "true");
      localStorage.setItem("userName", userData.name);
      localStorage.setItem("userEmail", userData.email);
      localStorage.setItem("userPicture", userData.picture);
      if (!localStorage.getItem("userJoinDate")) {
        localStorage.setItem("userJoinDate", new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }));
      }

      if (window.opener && !window.opener.closed) {
        const origin = window.location.origin;
        window.opener.postMessage({ type: "loginSuccess", user }, origin);
        window.opener.postMessage({ type: "storageUpdate" }, origin);
        notify("تم تسجيل الدخول بنجاح!");
        setTimeout(() => window.close(), 1500);
      } else {
        const cbu = new URLSearchParams(window.location.search).get("cbu") || "/";
        notify("تم تسجيل الدخول بنجاح!");
        setTimeout(() => { window.location.href = cbu; }, 1000);
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
      notify("فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.");
    }
  };

  useEffect(() => {
    const initGSI = () => {
      if (typeof window.google !== "undefined" && window.google.accounts) {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: "36053852280-iqmfrcu1m2vd8ai6sc4e10r6afaiiln0.apps.googleusercontent.com",
          scope: "openid profile email",
          callback: (response) => {
            if (response && response.access_token) {
              getUserInfo(response.access_token);
            } else {
              notify("لم يتم العثور على رمز الوصول. يرجى المحاولة مرة أخرى.");
            }
          }
        });

        const btn = document.getElementById("custom-google-btn");
        if (btn) {
          btn.addEventListener("click", () => client.requestAccessToken());
        }

        if (window.opener) {
          try { window.resizeTo(500, 600); } catch(e) {}
        }
      } else {
        notify("فشل تحميل مكتبة جوجل للمصادقة. يرجى التحقق من اتصالك بالإنترنت.");
      }
    };

    if (typeof window.google !== "undefined" && window.google.accounts) {
      initGSI();
    } else {
      window.onload = function() {
        if (typeof window.google !== "undefined" && window.google.accounts) {
          initGSI();
        } else {
          console.error("Google GSI library failed to load");
        }
      };
    }
  }, []);

  useEffect(() => {
    const container = document.querySelector('.login-fullpage');
    if (!container) return;

    const applyDarkModeStyles = (isDark) => {
      const root = document.documentElement.style;
      if (isDark) {
        root.setProperty('--bodyB', '#1a1a1a');
        root.setProperty('--bodyC', '#e5e5e5');
        root.setProperty('--contentB', '#2d2d2d');
        root.setProperty('--contentL', '#404040');
        root.setProperty('--headC', '#ffffff');
        root.setProperty('--white', '#ffffff');
        root.setProperty('--notifB', '#1f2937');
        root.setProperty('--notifC', '#e5e5e5');
      } else {
        root.setProperty('--bodyB', '#f9fafb');
        root.setProperty('--bodyC', '#1f2937');
        root.setProperty('--contentB', '#ffffff');
        root.setProperty('--contentL', '#e5e7eb');
        root.setProperty('--headC', '#111827');
        root.setProperty('--white', '#ffffff');
        root.setProperty('--notifB', '#1f2937');
        root.setProperty('--notifC', '#ffffff');
      }
    };

    const isDark = theme === 'dark';
    container.classList.toggle('dark-mode', isDark);
    applyDarkModeStyles(isDark);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('standalone-theme', newTheme);
  };

  return (
    <div className="login-fullpage">
      <div className="pldW e" id="preloader" ref={preloaderRef}>
        <div className="svg-loader">
          <svg viewBox="0 0 514 514">
            <path className="part1" d="M195 167.9c-3.4 1.7-8 7.3-28 33.2l-8.8 11.5 14 18.2 14 18.2 3.8-3.4c6.6-6 14.2-7 21.3-2.8 2.5 1.5 19 22.2 68 85.9 6.5 8.4 13 16 14.5 17.1 6.5 4.5 15.5 5.5 20.2 2.2 2.7-1.9 43-53 43-54.5a301 301 0 0 0-24.2-30.3c-.5.2-5.5 6.4-11.1 13.7-9.5 12.4-13 16.2-14 15L273 247c-58.8-76.2-59.3-76.8-63.1-79a15.7 15.7 0 0 0-15-.1" />
            <path className="part2" d="M104 180.4c-2 1.3-4.8 4.6-6.3 7.4-5.7 10.6-4.6 20.3 3.7 31C182 322.5 204.4 351 206.1 352c7 3.7 12.7 2.8 18-2.8a948 948 0 0 0 29.2-37c.6-.8-3-6-11.3-16.8L230 280l-4.5 3.2c-8.6 6.1-19.4 4.8-27-3.4-1.7-1.8-19.4-24.3-39.3-50a1327.4 1327.4 0 0 0-39.2-49.2c-4.1-3.5-11-3.6-16-.2" />
            <path className="part3" d="M312 173.6c-2 1.2-35.7 43.5-42.7 53.4-1 1.5.4 3.8 10.3 16.6l12.4 15.7a87 87 0 0 0 13-15c6.7-8.7 12.8-15.8 13.5-15.8 1.3 0 39 47.6 44.2 56a950 950 0 0 0 35.7 45.4c3 2.4 10.8 2.6 15.2.3 10-5.1 16.2-17.1 13.4-25.6-.6-1.9-9.5-14.3-19.8-27.5L362.5 220a1046 1046 0 0 1-29-38.4c-4.1-6.6-8.5-9.5-14.4-9.5-2.5 0-5.7.8-7.1 1.6" />
            <path className="part4" d="M106.8 282.6c-24.2 31.2-24.8 32-26.3 36.4a26.2 26.2 0 0 0 4.1 24.5c4.7 6.2 12 8.2 18.3 5a830 830 0 0 0 43.3-54c.6-1.1-21.2-30.7-23.2-31.4a191 191 0 0 0-16.2 19.5m298.8-118c-3 .8-8.8 4.8-12.2 8.4a446.8 446.8 0 0 0-26.1 38c-.3 1.1 4 7.6 11.4 17.3 11 14.7 11.9 15.5 13.3 13.7l14-20a4025 4025 0 0 1 16.2-23.3c8.5-12 7-28.6-2.9-33.3a26 26 0 0 0-13.7-.8" />
          </svg>
        </div>
      </div>

      <header className="sticky top-0 z-50 w-full relative">
        <div className="flex items-center justify-between gap-4 px-5 py-2 max-w-5xl mx-auto">
          <a className="flex items-center justify-center shrink-0 gap-3" href="/" style={{color: 'var(--headC)'}}>
            <div className="logo-box" style={{background: 'var(--contentB)', border: '1px solid var(--contentL)', borderRadius: '8px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0', flexShrink: '0'}}>
              <svg viewBox="0 0 514 514" style={{width: '100%', height: '100%', display: 'block', transform: 'scale(1.1)'}}>
                <path className="logo-part1" d="M195 167.9c-3.4 1.7-8 7.3-28 33.2l-8.8 11.5 14 18.2 14 18.2 3.8-3.4c6.6-6 14.2-7 21.3-2.8 2.5 1.5 19 22.2 68 85.9 6.5 8.4 13 16 14.5 17.1 6.5 4.5 15.5 5.5 20.2 2.2 2.7-1.9 43-53 43-54.5a301 301 0 0 0-24.2-30.3c-.5.2-5.5 6.4-11.1 13.7-9.5 12.4-13 16.2-14 15L273 247c-58.8-76.2-59.3-76.8-63.1-79a15.7 15.7 0 0 0-15-.1" fill="rgba(225,20,98,0.9)"/>
                <path className="logo-part2" d="M104 180.4c-2 1.3-4.8 4.6-6.3 7.4-5.7 10.6-4.6 20.3 3.7 31C182 322.5 204.4 351 206.1 352c7 3.7 12.7 2.8 18-2.8a948 948 0 0 0 29.2-37c.6-.8-3-6-11.3-16.8L230 280l-4.5 3.2c-8.6 6.1-19.4 4.8-27-3.4-1.7-1.8-19.4-24.3-39.3-50a1327.4 1327.4 0 0 0-39.2-49.2c-4.1-3.5-11-3.6-16-.2" fill="rgba(111,202,220,0.9)"/>
                <path className="logo-part3" d="M312 173.6c-2 1.2-35.7 43.5-42.7 53.4-1 1.5.4 3.8 10.3 16.6l12.4 15.7a87 87 0 0 0 13-15c6.7-8.7 12.8-15.8 13.5-15.8 1.3 0 39 47.6 44.2 56a950 950 0 0 0 35.7 45.4c3 2.4 10.8 2.6 15.2.3 10-5.1 16.2-17.1 13.4-25.6-.6-1.9-9.5-14.3-19.8-27.5L362.5 220a1046 1046 0 0 1-29-38.4c-4.1-6.6-8.5-9.5-14.4-9.5-2.5 0-5.7.8-7.1 1.6" fill="rgba(61,184,143,0.9)"/>
                <path className="logo-part4" d="M106.8 282.6c-24.2 31.2-24.8 32-26.3 36.4a26.2 26.2 0 0 0 4.1 24.5c4.7 6.2 12 8.2 18.3 5a830 830 0 0 0 43.3-54c.6-1.1-21.2-30.7-23.2-31.4a191 191 0 0 0-16.2 19.5m298.8-118c-3 .8-8.8 4.8-12.2 8.4a446.8 446.8 0 0 0-26.1 38c-.3 1.1 4 7.6 11.4 17.3 11 14.7 11.9 15.5 13.3 13.7l14-20a4025 4025 0 0 1 16.2-23.3c8.5-12 7-28.6-2.9-33.3a26 26 0 0 0-13.7-.8" fill="rgba(233,169,32,0.9)"/>
              </svg>
            </div>
            <span className="text-lg font-medium" style={{color: 'var(--headC)'}}>By Modweeb</span>
          </a>
          <div>
            <button id="theme-toggle-btn" className="theme-toggle" aria-label="تبديل الوضع الليلي" onClick={toggleTheme} style={{background: 'none', border: '1px solid var(--contentL)', borderRadius: '50%', width: '28px', height: '28px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s'}}>
              {theme === 'dark' ? (
                <svg id="moon-icon" viewBox="0 0 24 24" style={{width: '14px', height: '14px', fill: 'none', stroke: 'var(--bodyC)', strokeWidth: '2', display: 'block'}}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              ) : (
                <svg id="sun-icon" viewBox="0 0 24 24" style={{width: '14px', height: '14px', fill: 'none', stroke: 'var(--bodyC)', strokeWidth: '2', display: 'block'}}>
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/>
                  <line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/>
                  <line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="content-wrapper">
        <div className="login-container w-full">
          <div className="mx-auto w-full max-w-md space-y-5 text-center">
            
            <div className="flex items-center justify-center gap-3 text-sm font-semibold -mt-4 mb-2" style={{color: 'var(--headC)'}}>
              <div className="logo-box" style={{background: 'var(--contentB)', border: '1px solid var(--contentL)', borderRadius: '8px', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0', flexShrink: '0'}}>
                <svg viewBox="0 0 514 514" style={{width: '100%', height: '100%', display: 'block', transform: 'scale(1.1)'}}>
                  <path d="M195 167.9c-3.4 1.7-8 7.3-28 33.2l-8.8 11.5 14 18.2 14 18.2 3.8-3.4c6.6-6 14.2-7 21.3-2.8 2.5 1.5 19 22.2 68 85.9 6.5 8.4 13 16 14.5 17.1 6.5 4.5 15.5 5.5 20.2 2.2 2.7-1.9 43-53 43-54.5a301 301 0 0 0-24.2-30.3c-.5.2-5.5 6.4-11.1 13.7-9.5 12.4-13 16.2-14 15L273 247c-58.8-76.2-59.3-76.8-63.1-79a15.7 15.7 0 0 0-15-.1" fill="rgba(225,20,98,0.9)"/>
                  <path d="M104 180.4c-2 1.3-4.8 4.6-6.3 7.4-5.7 10.6-4.6 20.3 3.7 31C182 322.5 204.4 351 206.1 352c7 3.7 12.7 2.8 18-2.8a948 948 0 0 0 29.2-37c.6-.8-3-6-11.3-16.8L230 280l-4.5 3.2c-8.6 6.1-19.4 4.8-27-3.4-1.7-1.8-19.4-24.3-39.3-50a1327.4 1327.4 0 0 0-39.2-49.2c-4.1-3.5-11-3.6-16-.2" fill="rgba(111,202,220,0.9)"/>
                  <path d="M312 173.6c-2 1.2-35.7 43.5-42.7 53.4-1 1.5.4 3.8 10.3 16.6l12.4 15.7a87 87 0 0 0 13-15c6.7-8.7 12.8-15.8 13.5-15.8 1.3 0 39 47.6 44.2 56a950 950 0 0 0 35.7 45.4c3 2.4 10.8 2.6 15.2.3 10-5.1 16.2-17.1 13.4-25.6-.6-1.9-9.5-14.3-19.8-27.5L362.5 220a1046 1046 0 0 1-29-38.4c-4.1-6.6-8.5-9.5-14.4-9.5-2.5 0-5.7.8-7.1 1.6" fill="rgba(61,184,143,0.9)"/>
                  <path d="M106.8 282.6c-24.2 31.2-24.8 32-26.3 36.4a26.2 26.2 0 0 0 4.1 24.5c4.7 6.2 12 8.2 18.3 5a830 830 0 0 0 43.3-54c.6-1.1-21.2-30.7-23.2-31.4a191 191 0 0 0-16.2 19.5m298.8-118c-3 .8-8.8 4.8-12.2 8.4a446.8 446.8 0 0 0-26.1 38c-.3 1.1 4 7.6 11.4 17.3 11 14.7 11.9 15.5 13.3 13.7l14-20a4025 4025 0 0 1 16.2-23.3c8.5-12 7-28.6-2.9-33.3a26 26 0 0 0-13.7-.8" fill="rgba(233,169,32,0.9)"/>
                </svg>
              </div>
              <span className="text-lg font-medium">Modweeb Design</span>
            </div>

            <div className="card mx-auto">
              <div className="space-y-0.2 text-center p-4 pb-0">
                <b className="text-lg font-bold mb-1" style={{color: 'var(--headC)'}}>مرحباً بعودتك</b>
                <p className="text-xs" style={{color: 'var(--bodyC)'}}>تسجيل الدخول باستخدام حسابك الاجتماعي</p>
              </div>
              <div className="p-4 pt-2">
                <div className="grid gap-4">
                  <button id="custom-google-btn" className="button button-outline w-full" style={{borderRadius: '15px'}}>
                    <svg className="w-4 h-4 ml-2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    تسجيل الدخول باستخدام Google
                  </button>
                </div>
              </div>
            </div>

            <p className="px-6 text-center text-xs mt-2" style={{color: 'var(--bodyC)', fontSize: '12px'}}>
              بالنقر على متابعة، فإنك توافق على
              <a href="/p/terms.html" className="link">شروط الخدمة</a> و<br/>
              <a href="/p/privacy-policy.html" className="link">سياسة الخصوصية</a>.
            </p>
          </div>
        </div>
      </div>

      <footer className="w-full" style={{marginTop: '0', padding: '0'}}>
        <div className="flex items-center flex-col justify-between gap-1 px-5 py-1 max-w-5xl mx-auto sm:flex-row" style={{gap: '2px', paddingTop: '4px', paddingBottom: '4px'}}>
          <div className="flex items-center gap-1" style={{gap: '4px'}}>
            <span className="text-sm" style={{fontSize: '12px'}}>&copy; 2026 جميع الحقوق محفوظة.</span>
            <span className="text-sm" style={{fontSize: '12px'}}>صنع بـ 🤍 بواسطة مود ويب!</span>
          </div>
          <ul className="footer-links" style={{display: 'flex', gap: '4px', listStyle: 'none', margin: '0', padding: '0'}}>
            <li><a href="https://github.com/modweeb" target="_blank" rel="noopener noreferrer" aria-label="Github" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', border: '1px solid var(--contentL)', borderRadius: '6px', transition: 'all .2s'}}><svg viewBox="0 0 24 24" style={{width: '12px', height: '12px', fill: 'none', stroke: 'var(--bodyC)', strokeWidth: '2'}}><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg></a></li>
            <li><a href="mailto:modweeb3@gmail.com" aria-label="Email" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px', border: '1px solid var(--contentL)', borderRadius: '6px', transition: 'all .2s'}}><svg viewBox="0 0 24 24" style={{width: '12px', height: '12px', fill: 'none', stroke: 'var(--bodyC)', strokeWidth: '2'}}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></a></li>
          </ul>
        </div>
      </footer>

      <div id="toastMessage" className="toast" ref={toastRef}></div>
    </div>
  );
}

export default App;
