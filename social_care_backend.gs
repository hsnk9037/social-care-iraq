/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * =========================================================================
 *              قاعدة بيانات ونظام إدارة الرعاية الاجتماعية في العراق
 *                    Google Apps Script - Backend Web API
 * =========================================================================
 * 
 * هذا الملف يمثل الكود البرمجي الكامل لخلفية النظام (Backend) التي تعمل على خوادم Google.
 * يقوم هذا النص البرمجي بتحويل جدول بيانات Google Sheets ومجلد Google Drive إلى واجهة برمجة تطبيقات (REST API) كاملة.
 * 
 * -------------------------------------------------------------------------
 * ⚙️ طريقة التثبيت والتشغيل (Deployment Guide):
 * -------------------------------------------------------------------------
 * 1. افتح جدول البيانات (Google Spreadsheet) المخصص للنظام.
 * 2. من القائمة العلوية، اختر: Extensions (الامتدادات) -> Apps Script.
 * 3. قم بحذف أي كود افتراضي في المحرر، والصق هذا الملف بالكامل.
 * 4. قم بتشغيل الدالة "setupDatabase" بالضغط على زر "Run" في شريط الأدوات لإنشاء كل الجداول الافتراضية وهيكل المجلدات وتثبيت الإعدادات الأساسية.
 * 5. لحفظ ونشر الكود كـ Web App:
 *    أ. اضغط على "Deploy" (نشر) -> "New deployment" (تثبيت جديد).
 *    ب. اختر نوع التثبيت: "Web app" (تطبيق ويب).
 *    ج. اضغط على الإعدادات:
 *       - "Execute as": Me (حسابك الشخصي لتوفير صلاحية الكتابة).
 *       - "Who has access": Anyone (أي شخص - لتمكين الـ React App من الوصول).
 *    د. اضغط على "Deploy" وامنح الأذونات اللازمة (Authorize Access).
 *    هـ. انسخ رابط تطبيق الويب المستخرج (Web App URL) لربطه بالتطبيق الأمامي.
 * 
 * -------------------------------------------------------------------------
 * 📊 هيكل الجداول المدعومة (Database Schema):
 * -------------------------------------------------------------------------
 * 1. Applications (طلبات المشمولين): ID, Name, HusbandName, WifeName, ChildrenCount, Province, Date, Status, StatusKey, Notes, Attachments
 * 2. Managers (الحسابات الإدارية): Username, Password, Name, Role
 * 3. News (الأخبار والتعميمات): ID, Title, Date, Summary, Badge, BadgeColor, Image
 * 4. Logs (سجل العمليات): Timestamp, Action, User
 * 5. Pages (الصفحات والهوية البصرية): Key, Content
 */

// -------------------------------------------------------------------------
// 🚀 الإعداد التلقائي لقاعدة البيانات (Database & Drive Setup)
// -------------------------------------------------------------------------
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. إنشاء أوراق العمل (Sheets) وتعيين ترويسات الأعمدة (Headers)
  const requiredSheets = [
    { name: 'Managers', headers: ['Username', 'Password', 'Name', 'Role'] },
    { name: 'Applications', headers: ['ID', 'Name', 'HusbandName', 'WifeName', 'ChildrenCount', 'Province', 'Date', 'Status', 'StatusKey', 'Notes', 'Attachments'] },
    { name: 'News', headers: ['ID', 'Title', 'Date', 'Summary', 'Badge', 'BadgeColor', 'Image'] },
    { name: 'Logs', headers: ['Timestamp', 'Action', 'User'] },
    { name: 'Pages', headers: ['Key', 'Content'] }
  ];
  
  requiredSheets.forEach(function(sheetConfig) {
    let sheet = ss.getSheetByName(sheetConfig.name);
    if (!sheet) {
      sheet = ss.insertSheet(sheetConfig.name);
    }
    // مسح وتثبيت الهيدر للتأكيد
    sheet.getRange(1, 1, 1, sheetConfig.headers.length).setValues([sheetConfig.headers]);
    sheet.getRange(1, 1, 1, sheetConfig.headers.length).setFontWeight("bold").setBackground("#f1f5f9");
    sheet.setFrozenRows(1);
  });
  
  // 2. تعيين إعدادات الهوية البصرية الافتراضية للنظام في جدول Pages
  const pagesSheet = ss.getSheetByName('Pages');
  const existingKeys = pagesSheet.getRange(2, 1, Math.max(1, pagesSheet.getLastRow() - 1), 1).getValues().map(r => r[0]);
  
  const defaultPages = [
    ['site_title', 'منصة التقديم الإلكترونية للرعاية الاجتماعية'],
    ['agency_name', 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية'],
    ['agency_subtitle', 'هيئة الحماية الاجتماعية • قسم نظم المعلومات'],
    ['site_description', 'منصة حكومية رسمية تابعة لوزارة العمل والشؤون الاجتماعية تهدف إلى تسهيل عملية تقديم ومعالجة طلبات الحماية الاجتماعية للمواطنين المستحقين بكل شفافية وموثوقية.'],
    ['primary_color', '#059669'],
    ['secondary_color', '#047857'],
    ['site_logo', ''],
    ['site_favicon', ''],
    ['hero_image', ''],
    ['about_content', 'تقدم هيئة الحماية الاجتماعية خدماتها المتكاملة للأسر العراقية ذات الدخل المحدود وغير القادرة على العمل لضمان حياة كريمة ولائقة للجميع.'],
    ['contact_content', 'للاستفسار والدعم الفني، يرجى التواصل معنا عبر البريد الإلكتروني الرسمي أو الاتصال على الرقم الساخن المجاني للوزارة (1007).']
  ];
  
  defaultPages.forEach(function(pair) {
    if (existingKeys.indexOf(pair[0]) === -1) {
      pagesSheet.appendRow(pair);
    }
  });

  // 3. إضافة حساب مسؤول افتراضي إذا كان جدول الحسابات فارغاً
  const managersSheet = ss.getSheetByName('Managers');
  if (managersSheet.getLastRow() <= 1) {
    managersSheet.appendRow(['admin', 'admin123', 'المشرف العام للهيئة', 'SuperAdmin']);
  }
  
  // 4. إنشاء مجلد Google Drive لتخزين المرفقات والوثائق
  const folderName = 'social_care_attachments';
  const folders = DriveApp.getFoldersByName(folderName);
  let attachmentsFolder;
  if (folders.hasNext()) {
    attachmentsFolder = folders.next();
  } else {
    attachmentsFolder = DriveApp.createFolder(folderName);
  }
  
  // جعل المجلد قابلاً للقراءة للجميع لكي تظهر الصور المرفوعة للمدراء
  attachmentsFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  Logger.log('✅ تم إعداد قاعدة البيانات ومجلد المرفقات بنجاح!');
  Logger.log('اسم الملف الفعال: ' + ss.getName());
  Logger.log('معرّف مجلد المرفقات: ' + attachmentsFolder.getId());
  
  return {
    status: 'success',
    message: 'Database structure initiated successfully',
    spreadsheetId: ss.getId(),
    folderId: attachmentsFolder.getId()
  };
}

// -------------------------------------------------------------------------
// 🌐 معالجة طلبات الـ HTTP GET (إرجاع وقراءة البيانات)
// -------------------------------------------------------------------------
function doGet(e) {
  try {
    const action = e.parameter.action;
    let data;
    
    if (!action) {
      return jsonResponse({ success: false, error: "Action parameter is missing. Use action=readAll, getApplications, getNews, getPages, etc." });
    }
    
    switch (action) {
      case 'readAll':
        data = {
          applications: getApplicationsData(),
          news: getNewsData(),
          pages: getPagesData(),
          managers: getManagersData(),
          logs: getLogsData()
        };
        break;
      case 'getApplications':
        data = getApplicationsData();
        break;
      case 'getNews':
        data = getNewsData();
        break;
      case 'getPages':
        data = getPagesData();
        break;
      case 'getManagers':
        data = getManagersData();
        break;
      case 'getLogs':
        data = getLogsData();
        break;
      case 'getApplication':
        data = getApplicationById(e.parameter.id);
        break;
      default:
        return jsonResponse({ success: false, error: "Unknown action: " + action });
    }
    
    return jsonResponse({ success: true, data: data });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

// -------------------------------------------------------------------------
// 🌐 معالجة طلبات الـ HTTP POST (حفظ، تحديث، حذف، رفع ملفات)
// -------------------------------------------------------------------------
function doPost(e) {
  try {
    let postData;
    
    // محاولة تحليل محتوى الطلب (JSON Payload)
    if (e.postData && e.postData.contents) {
      try {
        postData = JSON.parse(e.postData.contents);
      } catch (ex) {
        postData = e.parameter;
      }
    } else {
      postData = e.parameter;
    }
    
    const action = postData.action;
    if (!action) {
      return jsonResponse({ success: false, error: "Action parameter is missing in POST request" });
    }
    
    let result;
    switch (action) {
      case 'addApplication':
        result = addApplication(postData.data);
        break;
      case 'updateApplication':
        result = updateApplication(postData.id, postData.data);
        break;
      case 'deleteApplication':
        result = deleteApplication(postData.id);
        break;
      case 'saveNewsItem':
        result = saveNewsItem(postData.id, postData.data);
        break;
      case 'deleteNewsItem':
        result = deleteNewsItem(postData.id);
        break;
      case 'savePageKey':
        result = savePageKey(postData.key, postData.value);
        break;
      case 'saveMultiplePages':
        result = saveMultiplePages(postData.configs); // { key1: val1, key2: val2 }
        break;
      case 'addManager':
        result = addManager(postData.data);
        break;
      case 'logAction':
        result = logActionToSheet(postData.logAction, postData.user);
        break;
      case 'uploadImage':
        result = uploadImageFile(postData.base64Data, postData.fileName, postData.mimeType, postData.subFolderName);
        break;
      default:
        return jsonResponse({ success: false, error: "Unknown POST action: " + action });
    }
    
    return jsonResponse({ success: true, result: result });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

// -------------------------------------------------------------------------
// 📁 دوال القراءة المباشرة من الجداول (Read Logic)
// -------------------------------------------------------------------------

function getApplicationsData() {
  return readSheetAsJson('Applications');
}

function getNewsData() {
  return readSheetAsJson('News');
}

function getPagesData() {
  const raw = readSheetAsJson('Pages');
  const pagesObj = {};
  raw.forEach(function(row) {
    if (row.Key) {
      pagesObj[row.Key] = row.Content;
    }
  });
  return pagesObj;
}

function getManagersData() {
  const managers = readSheetAsJson('Managers');
  // لتوفير الأمان، نقوم بمسح كلمات المرور قبل إرسالها للواجهة الأمامية
  return managers.map(function(m) {
    return { Username: m.Username, Name: m.Name, Role: m.Role };
  });
}

function getLogsData() {
  return readSheetAsJson('Logs');
}

function getApplicationById(id) {
  if (!id) return null;
  const apps = readSheetAsJson('Applications');
  const found = apps.find(function(app) {
    return String(app.ID) === String(id);
  });
  return found || null;
}

// -------------------------------------------------------------------------
// ✍️ دوال الكتابة والتحديث والحذف (CRUD Operations)
// -------------------------------------------------------------------------

// إضافة معاملة جديدة
function addApplication(data) {
  if (!data || !data.husbandName) {
    throw new Error('Husband Name is required');
  }
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Applications');
  
  const id = data.id || 'APP-' + Date.now();
  const date = data.date || new Date().toLocaleString('ar-IQ');
  const attachments = typeof data.attachments === 'string' ? data.attachments : JSON.stringify(data.attachments || {});
  
  // Row data alignment: ['ID', 'Name', 'HusbandName', 'WifeName', 'ChildrenCount', 'Province', 'Date', 'Status', 'StatusKey', 'Notes', 'Attachments']
  const rowValues = [
    id,
    data.husbandName, // Name column is fallback for general display
    data.husbandName,
    data.wifeName || '',
    String(data.childrenCount || 0),
    data.province || '',
    date,
    data.status || 'تم استلام الطلب',
    data.statusKey || 'RECEIVED',
    data.notes || '',
    attachments
  ];
  
  sheet.appendRow(rowValues);
  
  logActionToSheet('تقديم معاملة رعاية اجتماعية جديدة باسم: ' + data.husbandName + ' برقم تتبع ' + id, 'المواطن');
  
  return { id: id, rowIndex: sheet.getLastRow() };
}

// تحديث معاملة حالية
function updateApplication(id, data) {
  if (!id) throw new Error('Application ID is required for updating');
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Applications');
  const rows = sheet.getDataRange().getValues();
  
  let targetRowIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      targetRowIndex = i + 1; // 1-based index plus headers
      break;
    }
  }
  
  if (targetRowIndex === -1) {
    throw new Error('Application with ID ' + id + ' not found');
  }
  
  const attachments = typeof data.attachments === 'string' ? data.attachments : JSON.stringify(data.attachments || {});
  
  const updatedRowValues = [
    id,
    data.husbandName || rows[targetRowIndex - 1][1],
    data.husbandName || rows[targetRowIndex - 1][2],
    data.wifeName || rows[targetRowIndex - 1][3],
    String(data.childrenCount !== undefined ? data.childrenCount : rows[targetRowIndex - 1][4]),
    data.province || rows[targetRowIndex - 1][5],
    data.date || rows[targetRowIndex - 1][6],
    data.status || rows[targetRowIndex - 1][7],
    data.statusKey || rows[targetRowIndex - 1][8],
    data.notes !== undefined ? data.notes : rows[targetRowIndex - 1][9],
    attachments
  ];
  
  // كتابة الصف المعدل
  const range = sheet.getRange(targetRowIndex, 1, 1, updatedRowValues.length);
  range.setValues([updatedRowValues]);
  
  return { success: true, id: id, rowIndex: targetRowIndex };
}

// حذف معاملة نهائياً
function deleteApplication(id) {
  if (!id) throw new Error('Application ID is required for deleting');
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Applications');
  const rows = sheet.getDataRange().getValues();
  
  let targetRowIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      targetRowIndex = i + 1;
      break;
    }
  }
  
  if (targetRowIndex === -1) {
    throw new Error('Application not found');
  }
  
  // مسح السطر أو حذفه
  sheet.deleteRow(targetRowIndex);
  
  return { success: true, id: id, message: "Application deleted successfully" };
}

// حفظ أو تعديل خبر
function saveNewsItem(id, data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('News');
  const rows = sheet.getDataRange().getValues();
  
  const finalId = id || 'news-' + Date.now();
  const date = data.date || new Date().toLocaleDateString('ar-IQ');
  const summary = typeof data.summary === 'string' ? data.summary : JSON.stringify(data.summary || {});
  
  const rowValues = [
    finalId,
    data.title || 'بدون عنوان',
    date,
    summary,
    data.badge || 'تنبيه',
    data.badgeColor || '#10b981',
    data.image || ''
  ];
  
  let targetRowIndex = -1;
  if (id) {
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(id)) {
        targetRowIndex = i + 1;
        break;
      }
    }
  }
  
  if (targetRowIndex !== -1) {
    sheet.getRange(targetRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
  } else {
    sheet.appendRow(rowValues);
  }
  
  return { success: true, id: finalId, rowIndex: targetRowIndex !== -1 ? targetRowIndex : sheet.getLastRow() };
}

// حذف خبر
function deleteNewsItem(id) {
  if (!id) throw new Error('News ID is required for deleting');
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('News');
  const rows = sheet.getDataRange().getValues();
  
  let targetRowIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      targetRowIndex = i + 1;
      break;
    }
  }
  
  if (targetRowIndex !== -1) {
    sheet.deleteRow(targetRowIndex);
    return { success: true, id: id, message: "News item deleted successfully" };
  }
  
  throw new Error('News item not found');
}

// حفظ مفتاح واحد في الإعدادات والصفحات
function savePageKey(key, value) {
  if (!key) throw new Error('Key is required');
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Pages');
  const rows = sheet.getDataRange().getValues();
  
  let targetRowIndex = -1;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(key)) {
      targetRowIndex = i + 1;
      break;
    }
  }
  
  if (targetRowIndex !== -1) {
    sheet.getRange(targetRowIndex, 2).setValue(value || '');
  } else {
    sheet.appendRow([key, value || '']);
  }
  
  return { success: true, key: key, value: value };
}

// حفظ مجموعة مفاتيح دفعة واحدة في الإعدادات
function saveMultiplePages(configs) {
  if (!configs || typeof configs !== 'object') {
    throw new Error('Configs must be an object containing key-value pairs');
  }
  
  const results = [];
  for (let key in configs) {
    if (configs.hasOwnProperty(key)) {
      const res = savePageKey(key, configs[key]);
      results.push(res);
    }
  }
  return { success: true, count: results.length, details: results };
}

// تسجيل مدير جديد
function addManager(data) {
  if (!data || !data.username || !data.password) {
    throw new Error('Username and password are required');
  }
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Managers');
  const rows = sheet.getDataRange().getValues();
  
  // التحقق من تكرار اسم المستخدم
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).toLowerCase() === String(data.username).toLowerCase()) {
      throw new Error('Username already exists');
    }
  }
  
  const rowValues = [
    data.username,
    data.password, // يفضل في بيئة الإنتاج استخدام تشفير الـ Hash
    data.name || 'موظف رعاية',
    data.role || 'Officer'
  ];
  
  sheet.appendRow(rowValues);
  
  return { success: true, username: data.username };
}

// كتابة سطر في سجل العمليات
function logActionToSheet(actionText, user) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('Logs');
    const timestamp = new Date().toLocaleString('ar-IQ');
    sheet.appendRow([timestamp, actionText, user || 'غير معروف']);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.toString() };
  }
}

// -------------------------------------------------------------------------
// 🖼️ رفع الملفات والصور مباشرة لمجلد Google Drive
// -------------------------------------------------------------------------
function uploadImageFile(base64Data, fileName, mimeType, subFolderName) {
  if (!base64Data) throw new Error('Base64 data is required for uploading file');
  
  const parentFolderName = 'social_care_attachments';
  const parentFolders = DriveApp.getFoldersByName(parentFolderName);
  let parentFolder;
  if (parentFolders.hasNext()) {
    parentFolder = parentFolders.next();
  } else {
    parentFolder = DriveApp.createFolder(parentFolderName);
    parentFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  
  let targetFolder = parentFolder;
  if (subFolderName) {
    const subFolders = parentFolder.getFoldersByName(subFolderName);
    if (subFolders.hasNext()) {
      targetFolder = subFolders.next();
    } else {
      targetFolder = parentFolder.createFolder(subFolderName);
      targetFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
  }
  
  // تنظيف الـ base64 string في حال كانت تحتوي على data:image/png;base64,...
  let cleanBase64 = base64Data;
  if (base64Data.indexOf(',') !== -1) {
    cleanBase64 = base64Data.split(',')[1];
  }
  
  const fileBlob = Utilities.newBlob(
    Utilities.base64Decode(cleanBase64), 
    mimeType || 'image/jpeg', 
    fileName || 'upload_' + Date.now() + '.jpg'
  );
  
  const file = targetFolder.createFile(fileBlob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  const webViewUrl = file.getWebViewLink();
  const downloadUrl = file.getDownloadUrl();
  const fileId = file.getId();
  
  return {
    success: true,
    fileId: fileId,
    webViewUrl: webViewUrl,
    downloadUrl: downloadUrl,
    directUrl: 'https://lh3.googleusercontent.com/d/' + fileId, // رابط مباشر مثالي للعرض
    folderLink: targetFolder.getWebViewLink()
  };
}

// -------------------------------------------------------------------------
// ⚙️ دوال مساعدة داخلية (Helper Functions)
// -------------------------------------------------------------------------

// قراءة ورقة عمل بالكامل وتحويلها إلى كائن JSON
function readSheetAsJson(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  const range = sheet.getDataRange();
  const values = range.getValues();
  if (values.length <= 1) return [];
  
  const headers = values[0];
  const list = [];
  
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    // تجاهل الأسطر الفارغة تماماً
    let isEmpty = true;
    for (let c = 0; c < row.length; c++) {
      if (row[c] !== "") {
        isEmpty = false;
        break;
      }
    }
    
    if (!isEmpty) {
      const obj = { rowIndex: r + 1 }; // إضافة معرّف السطر للمساعدة في التعديل المباشر
      for (let c = 0; c < headers.length; c++) {
        const header = headers[c];
        obj[header] = row[c];
      }
      list.push(obj);
    }
  }
  
  return list;
}

// إرجاع مخرجات الـ API كـ JSON مع دعم الـ CORS للـ Web App
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
