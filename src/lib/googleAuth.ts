/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import firebaseConfig from '../../firebase-applet-config.json';

const CLIENT_ID = firebaseConfig.oAuthClientId;

let cachedAccessToken: string | null = null;
let isSigningIn = false;

// Attempt to load token from localStorage on startup
try {
  if (typeof window !== 'undefined') {
    cachedAccessToken = localStorage.getItem('temp_oauth_access_token');
  }
} catch (e) {
  console.warn('localStorage is not accessible', e);
}

// Function to load the Google script dynamically if not loaded
const loadGsiScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return resolve();
    if ((window as any).google?.accounts?.oauth2) {
      return resolve();
    }
    
    // Check if script already exists
    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      // Wait for it to load
      let interval = setInterval(() => {
        if ((window as any).google?.accounts?.oauth2) {
          clearInterval(interval);
          resolve();
        }
      }, 100);
      setTimeout(() => {
        clearInterval(interval);
        if ((window as any).google?.accounts?.oauth2) {
          resolve();
        } else {
          reject(new Error('Timeout loading Google Identity Services.'));
        }
      }, 10000);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      resolve();
    };
    script.onerror = () => {
      reject(new Error('فشل تحميل مكتبة Google Identity Services.'));
    };
    document.head.appendChild(script);
  });
};

export const googleSignIn = async (): Promise<{ user: any; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    await loadGsiScript();
    
    return new Promise((resolve, reject) => {
      try {
        if (!(window as any).google?.accounts?.oauth2) {
          throw new Error('مكتبة Google Identity Services غير جاهزة.');
        }

        const client = (window as any).google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
          callback: (response: any) => {
            if (response.error) {
              console.error('GIS Error response:', response);
              let msg = 'تم إلغاء عملية تسجيل الدخول أو حدث خطأ.';
              if (response.error === 'popup_closed_by_user') {
                msg = 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية. يرجى المحاولة مرة أخرى وعدم إغلاق النافذة.';
              } else if (response.error === 'access_denied') {
                msg = 'تم رفض منح الصلاحيات المطلوبة. يرجى الموافقة على الصلاحيات لتتمكن من استخدام التطبيق.';
              }
              reject(new Error(msg));
              return;
            }
            
            if (response.access_token) {
              cachedAccessToken = response.access_token;
              try {
                localStorage.setItem('temp_oauth_access_token', response.access_token);
              } catch (e) {
                console.warn('localStorage is not accessible', e);
              }
              
              resolve({
                user: { uid: 'google-user', email: 'user@gmail.com' },
                accessToken: response.access_token
              });
            } else {
              reject(new Error('لم يتم استلام رمز الوصول (Access Token) من Google.'));
            }
          },
          error_callback: (err: any) => {
            console.error('GIS error_callback:', err);
            let msg = 'حدث خطأ أثناء الاتصال بـ Google Identity Services.';
            if (err && err.type === 'popup_blocked') {
              msg = 'يرجى السماح بالنوافذ المنبثقة لهذا الموقع ثم المحاولة مرة أخرى.';
            }
            reject(new Error(msg));
          }
        });
        
        // Request the access token
        client.requestAccessToken({ prompt: 'consent' });
      } catch (err: any) {
        console.error('Error during initTokenClient or request:', err);
        reject(err);
      }
    });
  } catch (error: any) {
    console.error('Outer sign-in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => {
  if (!cachedAccessToken) {
    try {
      if (typeof window !== 'undefined') {
        cachedAccessToken = localStorage.getItem('temp_oauth_access_token');
      }
    } catch (e) {
      console.warn('localStorage reading failed', e);
    }
  }
  return cachedAccessToken;
};

export const setAccessToken = (token: string) => {
  cachedAccessToken = token;
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem('temp_oauth_access_token', token);
    }
  } catch (e) {
    console.warn('localStorage writing failed', e);
  }
};

export const logout = async () => {
  cachedAccessToken = null;
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('temp_oauth_access_token');
    }
  } catch (e) {
    console.warn('localStorage clearing failed', e);
  }
};
