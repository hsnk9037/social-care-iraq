import { getAccessToken } from './googleAuth';

let cachedSpreadsheetId: string | null = null;
let cachedFolderId: string | null = null;

// Helper to make Google API requests
async function googleFetch(url: string, options: RequestInit = {}) {
  const token = getAccessToken();
  if (!token) {
    throw new Error('Google access token is not available. Please sign in with Google first.');
  }

  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`Google API Error: ${response.status} - ${url}`, errText);
    throw new Error(`Google API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Find or Create the Google Spreadsheet Database
export async function getOrCreateSpreadsheet(): Promise<string> {
  if (cachedSpreadsheetId) return cachedSpreadsheetId;

  try {
    // 1. Search for existing spreadsheet
    const query = encodeURIComponent("name = 'social_care_database' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false");
    const searchRes = await googleFetch(`https://www.googleapis.com/drive/v3/files?q=${query}`);

    if (searchRes.files && searchRes.files.length > 0) {
      cachedSpreadsheetId = searchRes.files[0].id;
      console.log('Found existing spreadsheet with ID:', cachedSpreadsheetId);
      
      // Ensure all 9 sheets exist in this existing spreadsheet
      const spreadsheetMeta = await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${cachedSpreadsheetId}`);
      const existingSheetTitles = spreadsheetMeta.sheets?.map((s: any) => s.properties.title) || [];
      const requiredSheets = ['Managers', 'Applications', 'News', 'Logs', 'Pages', 'Settings', 'Users', 'Images', 'ActivityLog'];
      const missingSheets = requiredSheets.filter(title => !existingSheetTitles.includes(title));
      
      if (missingSheets.length > 0) {
        console.log('Creating missing sheets:', missingSheets);
        const requests = missingSheets.map(title => ({
          addSheet: { properties: { title } }
        }));
        await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${cachedSpreadsheetId}:batchUpdate`, {
          method: 'POST',
          body: JSON.stringify({ requests })
        });
        
        const headerData = [];
        if (missingSheets.includes('Managers')) headerData.push({ range: 'Managers!A1:D1', values: [['Username', 'Password', 'Name', 'Role']] });
        if (missingSheets.includes('Applications')) headerData.push({ range: 'Applications!A1:K1', values: [['ID', 'Name', 'HusbandName', 'WifeName', 'ChildrenCount', 'Province', 'Date', 'Status', 'StatusKey', 'Notes', 'Attachments']] });
        if (missingSheets.includes('News')) headerData.push({ range: 'News!A1:G1', values: [['ID', 'Title', 'Date', 'Summary', 'Badge', 'BadgeColor', 'Image']] });
        if (missingSheets.includes('Logs')) headerData.push({ range: 'Logs!A1:C1', values: [['Timestamp', 'Action', 'User']] });
        if (missingSheets.includes('Pages')) headerData.push({ range: 'Pages!A1:B1', values: [['Key', 'Content']] });
        if (missingSheets.includes('Settings')) headerData.push({ range: 'Settings!A1:B1', values: [['Key', 'Value']] });
        if (missingSheets.includes('Users')) headerData.push({ range: 'Users!A1:D1', values: [['ID', 'Email', 'Name', 'Role']] });
        if (missingSheets.includes('Images')) headerData.push({ range: 'Images!A1:D1', values: [['ID', 'URL', 'FileName', 'Date']] });
        if (missingSheets.includes('ActivityLog')) headerData.push({ range: 'ActivityLog!A1:D1', values: [['Timestamp', 'Action', 'User', 'Details']] });
        
        await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${cachedSpreadsheetId}/values:batchUpdate`, {
          method: 'POST',
          body: JSON.stringify({
            valueInputOption: 'USER_ENTERED',
            data: headerData
          })
        });
        console.log('Successfully created missing sheets and added headers.');
      } else {
        console.log('All 9 required sheets exist in the spreadsheet.');
      }

      return cachedSpreadsheetId!;
    }

    // 2. Create a new spreadsheet with all 9 required sheets
    console.log('Creating a brand new social_care_database spreadsheet...');
    const createBody = {
      properties: {
        title: 'social_care_database'
      },
      sheets: [
        { properties: { title: 'Managers' } },
        { properties: { title: 'Applications' } },
        { properties: { title: 'News' } },
        { properties: { title: 'Logs' } },
        { properties: { title: 'Pages' } },
        { properties: { title: 'Settings' } },
        { properties: { title: 'Users' } },
        { properties: { title: 'Images' } },
        { properties: { title: 'ActivityLog' } }
      ]
    };

    const sheetRes = await googleFetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      body: JSON.stringify(createBody)
    });

    const spreadsheetId = sheetRes.spreadsheetId;
    cachedSpreadsheetId = spreadsheetId;

    // 3. Initialize Headers for all sheets
    await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          { range: 'Managers!A1:D1', values: [['Username', 'Password', 'Name', 'Role']] },
          { range: 'Applications!A1:K1', values: [['ID', 'Name', 'HusbandName', 'WifeName', 'ChildrenCount', 'Province', 'Date', 'Status', 'StatusKey', 'Notes', 'Attachments']] },
          { range: 'News!A1:G1', values: [['ID', 'Title', 'Date', 'Summary', 'Badge', 'BadgeColor', 'Image']] },
          { range: 'Logs!A1:C1', values: [['Timestamp', 'Action', 'User']] },
          { range: 'Pages!A1:B1', values: [['Key', 'Content']] },
          { range: 'Settings!A1:B1', values: [['Key', 'Value']] },
          { range: 'Users!A1:D1', values: [['ID', 'Email', 'Name', 'Role']] },
          { range: 'Images!A1:D1', values: [['ID', 'URL', 'FileName', 'Date']] },
          { range: 'ActivityLog!A1:D1', values: [['Timestamp', 'Action', 'User', 'Details']] }
        ]
      })
    });

    // 4. Populate default pages/settings
    const defaultPages = [
      ['site_title', 'منصة التقديم الإلكترونية للرعاية الاجتماعية'],
      ['agency_name', 'جمهورية العراق • وزارة العمل والشؤون الاجتماعية'],
      ['primary_color', '#059669'],
      ['secondary_color', '#047857'],
      ['site_logo', ''],
      ['site_favicon', ''],
      ['about_content', 'منصة حكومية رسمية تابعة لوزارة العمل والشؤون الاجتماعية تهدف إلى تسهيل عملية تقديم ومعالجة طلبات الحماية الاجتماعية للمواطنين المستحقين بكل شفافية وموثوقية.'],
      ['contact_content', 'للاستفسار والدعم الفني، يرجى التواصل معنا عبر البريد الإلكتروني الرسمي أو الاتصال على الرقم الساخن المجاني للوزارة.']
    ];

    await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Pages!A2:B8?valueInputOption=USER_ENTERED`, {
      method: 'PUT',
      body: JSON.stringify({
        values: defaultPages
      })
    });

    // Log the database initialization
    await logAction('تثبيت وتهيئة قاعدة البيانات لأول مرة', 'نظام رعاية');

    return spreadsheetId;
  } catch (error) {
    console.error('Failed to get/create spreadsheet:', error);
    throw error;
  }
}

// Global initialization function to verify and initialize sheets & folders on demand
export async function initializeDatabase(): Promise<string> {
  console.log('Explicitly initializing database sheets and folder...');
  const spreadsheetId = await getOrCreateSpreadsheet();
  await getOrCreateFolder();
  await syncSheetsToLocal();
  return spreadsheetId;
}

// Find or Create Google Drive Folder for Attachments
export async function getOrCreateFolder(): Promise<string> {
  if (cachedFolderId) return cachedFolderId;

  try {
    const query = encodeURIComponent("name = 'social_care_attachments' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
    const searchRes = await googleFetch(`https://www.googleapis.com/drive/v3/files?q=${query}`);

    if (searchRes.files && searchRes.files.length > 0) {
      cachedFolderId = searchRes.files[0].id;
      return cachedFolderId!;
    }

    const createBody = {
      name: 'social_care_attachments',
      mimeType: 'application/vnd.google-apps.folder'
    };

    const folderRes = await googleFetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      body: JSON.stringify(createBody)
    });

    cachedFolderId = folderRes.id;
    return cachedFolderId!;
  } catch (error) {
    console.error('Failed to get/create attachments folder:', error);
    throw error;
  }
}

// Create a folder in Google Drive and return its id and webViewLink
export async function createApplicationFolder(folderName: string): Promise<{ id: string; webViewLink: string }> {
  const parentFolderId = await getOrCreateFolder();
  const token = getAccessToken();

  const metadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [parentFolderId]
  };

  const response = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,webViewLink', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Folder Creation Error: ${response.status} - ${errText}`);
  }

  const result = await response.json();

  // Make the folder publicly readable so it can be viewed
  try {
    await fetch(`https://www.googleapis.com/drive/v3/files/${result.id}/permissions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone'
      })
    });
  } catch (e) {
    console.warn('Could not set public permission on folder', e);
  }

  return {
    id: result.id,
    webViewLink: result.webViewLink || `https://drive.google.com/drive/folders/${result.id}`
  };
}

// Upload file to Google Drive (with optional targetFolderId) and return webViewLink
export async function uploadFileToDrive(file: File | Blob, fileName: string, targetFolderId?: string): Promise<string> {
  const folderId = targetFolderId || await getOrCreateFolder();
  const token = getAccessToken();

  const metadata = {
    name: fileName,
    parents: [folderId]
  };

  const formData = new FormData();
  formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  formData.append('file', file);

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Drive Upload Error: ${response.status} - ${errText}`);
  }

  const result = await response.json();

  // Make the file publicly visible or readable so links can be viewed/accessed easily
  try {
    await fetch(`https://www.googleapis.com/drive/v3/files/${result.id}/permissions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone'
      })
    });
  } catch (e) {
    console.warn('Could not set public permission on uploaded file', e);
  }

  // Generate web content link or embed link
  return result.webViewLink || `https://drive.google.com/file/d/${result.id}/view`;
}

// Read and parse sheets rows into JSON objects
export async function readSheet(sheetName: string): Promise<any[]> {
  const spreadsheetId = await getOrCreateSpreadsheet();
  const data = await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:Z`);
  
  if (!data.values || data.values.length === 0) return [];
  const headers = data.values[0];
  return data.values.slice(1).map((row: string[], index: number) => {
    const obj: any = { rowIndex: index + 2 }; // Row index in Spreadsheet is 1-based, first data is 2
    headers.forEach((header: string, colIndex: number) => {
      obj[header] = row[colIndex] || '';
    });
    return obj;
  }).filter((row: any) => {
    // Row is considered empty if all values (except rowIndex) are empty/falsy
    return Object.keys(row).some(key => key !== 'rowIndex' && String(row[key]).trim() !== '');
  });
}

// Append a row to a sheet
export async function appendRow(sheetName: string, rowValues: any[]): Promise<void> {
  const spreadsheetId = await getOrCreateSpreadsheet();
  await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:A:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    body: JSON.stringify({
      values: [rowValues]
    })
  });
}

// Update an entire row in a sheet by its rowIndex
export async function updateRow(sheetName: string, rowIndex: number, rowValues: any[]): Promise<void> {
  const spreadsheetId = await getOrCreateSpreadsheet();
  await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A${rowIndex}?valueInputOption=USER_ENTERED`, {
    method: 'PUT',
    body: JSON.stringify({
      values: [rowValues]
    })
  });
}

// Delete a row content by clearing its values
export async function deleteRow(sheetName: string, rowIndex: number): Promise<void> {
  const spreadsheetId = await getOrCreateSpreadsheet();
  await googleFetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A${rowIndex}:Z${rowIndex}:clear`, {
    method: 'POST'
  });
}

// Helper to log administrative and citizen actions
export async function logAction(action: string, user: string): Promise<void> {
  try {
    const timestamp = new Date().toLocaleString('ar-IQ');
    await appendRow('Logs', [timestamp, action, user]);
  } catch (error) {
    console.error('Failed to write action log:', error);
  }
}

// Backup database in Google Drive
export async function backupDatabase(): Promise<string> {
  const spreadsheetId = await getOrCreateSpreadsheet();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupName = `social_care_database_backup_${timestamp}`;

  const copyRes = await googleFetch(`https://www.googleapis.com/drive/v3/files/${spreadsheetId}/copy`, {
    method: 'POST',
    body: JSON.stringify({
      name: backupName
    })
  });

  await logAction(`تم إنشاء نسخة احتياطية من قاعدة البيانات باسم: ${backupName}`, 'النسخ الاحتياطي');
  return copyRes.name;
}

// Synchronize all Sheets data into localStorage so existing components can work seamlessly
export async function syncSheetsToLocal(): Promise<void> {
  try {
    // 1. Sync Pages (identity/settings)
    const pages = await readSheet('Pages');
    pages.forEach((row: any) => {
      if (row.Key && row.Content) {
        localStorage.setItem(row.Key, row.Content);
      }
    });

    // 2. Sync News list
    const newsRows = await readSheet('News');
    const mappedNews = newsRows.map((row: any, idx: number) => {
      let summary = row.Summary || '';
      let content = row.Summary || '';
      let publisher = 'هيئة الحماية الاجتماعية';
      let status = 'published';
      let orderIndex = idx;

      try {
        const parsed = JSON.parse(row.Summary);
        summary = parsed.summary || '';
        content = parsed.content || '';
        publisher = parsed.publisher || 'هيئة الحماية الاجتماعية';
        status = parsed.status || 'published';
        orderIndex = parsed.orderIndex !== undefined ? parsed.orderIndex : idx;
      } catch (e) {
        // Not JSON
      }

      return {
        id: row.ID,
        rowIndex: row.rowIndex,
        title: row.Title,
        summary: summary,
        content: content,
        category: row.Badge,
        image: row.Image,
        date: row.Date,
        publisher,
        status,
        orderIndex
      };
    });
    localStorage.setItem('gov_news_list', JSON.stringify(mappedNews));

    // 3. Sync Applications list
    const appRows = await readSheet('Applications');
    const mappedApps = appRows.map((row: any) => {
      let imageUrls = {};
      let logs = [] as any[];
      let address = 'غير محدد';
      let phone = 'غير محدد';
      let assignedOfficer = 'غير معين';
      let folderLink = '';

      if (row.Attachments) {
        try {
          const parsed = JSON.parse(row.Attachments);
          imageUrls = parsed.imageUrls || {};
          logs = parsed.logs || [];
          address = parsed.address || row.Address || 'غير محدد';
          phone = parsed.phone || row.Phone || 'غير محدد';
          assignedOfficer = parsed.assignedOfficer || row.AssignedOfficer || 'غير معين';
          folderLink = parsed.folderLink || '';
        } catch (e) {
          // Ignore
        }
      }

      return {
        id: row.ID,
        rowIndex: row.rowIndex,
        date: row.Date,
        timestamp: row.Date,
        husbandName: row.HusbandName || row.Name || 'غير متوفر',
        wifeName: row.WifeName || 'غير متوفر',
        childrenCount: row.ChildrenCount || '0',
        province: row.Province || 'غير متوفر',
        address,
        phone,
        status: row.Status || 'تم استلام الطلب',
        statusKey: row.StatusKey || 'RECEIVED',
        assignedOfficer,
        lastUpdate: row.Date,
        logs,
        images: imageUrls,
        notes: row.Notes || '',
        folderLink
      };
    });
    localStorage.setItem('social_care_applications', JSON.stringify(mappedApps));

    // Dispatch reload events to UI components
    window.dispatchEvent(new Event('admin_config_updated'));
    window.dispatchEvent(new Event('storage'));
  } catch (error) {
    console.error('Failed to sync Sheets to localStorage:', error);
  }
}

// Save single news item to Sheets News
export async function saveNewsItemToSheets(item: any): Promise<number> {
  try {
    const summaryJSON = JSON.stringify({
      summary: item.summary,
      content: item.content,
      publisher: item.publisher,
      status: item.status,
      orderIndex: item.orderIndex
    });

    const rowValues = [
      item.id,
      item.title,
      item.date,
      item.category,
      summaryJSON,
      item.image || ''
    ];

    if (item.rowIndex) {
      await updateRow('News', item.rowIndex, rowValues);
      return item.rowIndex;
    } else {
      await appendRow('News', rowValues);
      // Retrieve the newly appended row to find its index
      const newsRows = await readSheet('News');
      const found = newsRows.find(r => r.ID === item.id);
      return found ? found.rowIndex : newsRows.length + 1;
    }
  } catch (err) {
    console.error('Failed to save news item to Google Sheets:', err);
    throw err;
  }
}

// Delete single news item from Sheets News
export async function deleteNewsItemFromSheets(rowIndex: number): Promise<void> {
  try {
    await deleteRow('News', rowIndex);
  } catch (err) {
    console.error('Failed to delete news item from Google Sheets:', err);
    throw err;
  }
}

// Save specific key to Sheets Pages
export async function saveLocalToSheets(key: string, value: string): Promise<void> {
  try {
    const pages = await readSheet('Pages');
    const existingRow = pages.find((row: any) => row.Key === key);

    if (existingRow) {
      await updateRow('Pages', existingRow.rowIndex, [key, value]);
    } else {
      await appendRow('Pages', [key, value]);
    }
  } catch (err) {
    console.error(`Failed to save key ${key} to Google Sheets:`, err);
  }
}

// =========================================================================
// 🌐 Public Unauthenticated API Helpers (Google Apps Script Web App Proxy)
// =========================================================================

export function getAppsScriptUrl(): string | null {
  try {
    return localStorage.getItem('gov_apps_script_url') || null;
  } catch {
    return null;
  }
}

// Send POST request to Apps Script Web App
async function executePublicPost(action: string, payload: any = {}): Promise<any> {
  const url = getAppsScriptUrl();
  if (!url) {
    throw new Error('رابط خلفية النظام (Google Apps Script Web App URL) غير مهيأ بعد. يرجى تهيئته من لوحة إعدادات المدير.');
  }

  const response = await fetch(url, {
    method: 'POST',
    body: JSON.stringify({
      action,
      ...payload
    }),
    headers: {
      'Content-Type': 'text/plain' // Using text/plain is optimal to avoid CORS preflight options issues
    }
  });

  if (!response.ok) {
    throw new Error(`فشل الاتصال بخادم وزارة العمل: ${response.status}`);
  }

  const res = await response.json();
  if (!res.success) {
    throw new Error(res.error || 'حدث خطأ في الخادم أثناء معالجة طلبكم.');
  }

  return res.result || res.data;
}

// Send GET request to Apps Script Web App
async function executePublicGet(action: string, params: Record<string, string> = {}): Promise<any> {
  const url = getAppsScriptUrl();
  if (!url) {
    throw new Error('رابط خلفية النظام غير مهيأ.');
  }

  const queryParams = new URLSearchParams({ action, ...params }).toString();
  const response = await fetch(`${url}?${queryParams}`);

  if (!response.ok) {
    throw new Error(`فشل الاتصال بخادم وزارة العمل: ${response.status}`);
  }

  const res = await response.json();
  if (!res.success) {
    throw new Error(res.error || 'حدث خطأ في قراءة البيانات من الخادم.');
  }

  return res.data;
}

// Public: Get all news
export async function publicGetNews(): Promise<any[]> {
  try {
    const data = await executePublicGet('getNews');
    return data || [];
  } catch (e) {
    console.warn('Fallback to local storage news:', e);
    const local = localStorage.getItem('gov_news_list');
    return local ? JSON.parse(local) : [];
  }
}

// Public: Get all pages visual settings
export async function publicGetPages(): Promise<Record<string, string>> {
  try {
    const data = await executePublicGet('getPages');
    return data || {};
  } catch (e) {
    console.warn('Fallback to local pages:', e);
    const pagesObj: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('gov_') || key === 'about_content' || key === 'contact_content')) {
        pagesObj[key] = localStorage.getItem(key) || '';
      }
    }
    return pagesObj;
  }
}

// Public: Get application by tracking ID
export async function publicGetApplication(id: string): Promise<any | null> {
  return executePublicGet('getApplication', { id });
}

// Public: Submit new application
export async function publicAddApplication(appData: any): Promise<{ id: string; rowIndex: number }> {
  return executePublicPost('addApplication', { data: appData });
}

// Public: Upload image to Google Drive via Apps Script
export async function publicUploadImage(
  base64Data: string, 
  fileName: string, 
  mimeType: string,
  subFolderName?: string
): Promise<{ fileId: string; webViewUrl: string; directUrl: string; folderLink?: string }> {
  return executePublicPost('uploadImage', { base64Data, fileName, mimeType, subFolderName });
}



