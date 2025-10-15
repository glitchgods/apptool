export interface APKData {
  id: string;
  name: string;
  packageName: string;
  version: string;
  versionCode: number;
  size: number;
  uploadDate: Date;
  downloadUrl: string;
  iconUrl?: string;
  description?: string;
  category: string;
  downloads: number;
  rating: number;
  screenshots?: string[];
  developer: string;
  minAndroidVersion: string;
  permissions: string[];
  whatIsNew?: string;
}

export interface APKUploadForm {
  name: string;
  packageName: string;
  version: string;
  versionCode: number;
  description: string;
  category: string;
  developer: string;
  minAndroidVersion: string;
  whatIsNew: string;
  apkFile: File;
  iconFile?: File;
  screenshots: File[];
}