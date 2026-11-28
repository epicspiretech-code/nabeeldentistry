interface ElectronAPI {
  // Folder dialog
  openFolderDialog: () => Promise<any>;
  closeSplash: () => Promise<void>;
  // Printing helpers
  printCurrent: (options?: any) => Promise<any>;
  printHTML: (html: string, options?: any) => Promise<any>;
  printURL: (url: string, options?: any) => Promise<any>;
  printPreviewCurrent: (options?: any) => Promise<any>;
  printPreviewHtml: (html: string, options?: any) => Promise<any>;
  printPreviewPdf: (dataUrlOrBase64: string) => Promise<any>;
  // License management
  getMachineId: () => Promise<string>;
  getCurrentLicenseKey: () => Promise<string | null>;
  validateLicense: (licenseKey: string) => Promise<{ valid: boolean; reason?: string; needsActivation?: boolean; needsReauth?: boolean }>;
  activateLicense: (licenseKey: string) => Promise<{ valid: boolean; reason?: string; license?: any }>;
  getLicenseStatus: () => Promise<{
    total: number;
    activated: number;
    available: number;
    hasValidLicense: boolean;
    licenses: any[];
  }>;
  initializeLicenses: () => Promise<{ ok: boolean; created?: number; error?: string } | null>;
  getPredefinedKeys: () => Promise<string[]>;
  hasValidLicense: () => Promise<boolean>;
  
  // Super Admin Authentication
  checkSuperAdminAuth: () => Promise<{ authenticated: boolean; superAdminData?: any }>;
  validateSuperAdminKey: (key: string, machineId: string) => Promise<{ valid: boolean; reason?: string; superAdminData?: any }>;
  storeSuperAdminSession: (data: any) => Promise<{ ok: boolean; session: any }>;
  proceedFromSuperAdmin: () => Promise<void>;
  skipSuperAdmin: () => Promise<void>;
  logoutSuperAdmin: () => Promise<void>;
  shouldShowSuperAdmin: () => Promise<boolean>;

  // Client Management
  getClients: () => Promise<any[]>;
  generateClientLicense: (client: any) => Promise<any>;
  updateClient: (client: any) => Promise<void>;
  deleteClient: (clientId: string) => Promise<void>;
  suspendClient: (clientId: string) => Promise<void>;
  activateClient: (clientId: string) => Promise<void>;

  // Super Admin Settings
  getSuperAdminSettings: () => Promise<any>;
  updateSuperAdminSettings: (settings: any) => Promise<void>;

  // Per-license configuration
  listLicenseConfigs: () => Promise<any[]>;
  getLicenseConfig: (licenseKey: string) => Promise<any>;
  updateLicenseConfig: (licenseKey: string, updates: any) => Promise<any>;

  // Page Access Control
  checkPageAccess: (pageName: string) => Promise<{ allowed: boolean; reason?: string }>;
  getLicenseInfo: () => Promise<{ expired: boolean; expiresAt: string; allowedPages: string[]; reauthDays?: number }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
