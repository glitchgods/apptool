import { ref, uploadBytes, getDownloadURL, listAll, deleteObject } from 'firebase/storage';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, limit, where, increment } from 'firebase/firestore';
import { storage, db } from './firebase';
import { APKData, APKUploadForm } from '@/types/apk';

const APK_COLLECTION = 'apks';
const STORAGE_PATH = 'apks';

export class APKService {
  // Check if Firebase is initialized
  static isFirebaseInitialized() {
    return typeof window !== 'undefined' && storage && db;
  }

  // Upload APK file and metadata
  static async uploadAPK(formData: APKUploadForm): Promise<string> {
    if (!this.isFirebaseInitialized()) {
      throw new Error('Firebase is not initialized. Please check your configuration.');
    }

    try {
      // Upload APK file
      const apkRef = ref(storage, `${STORAGE_PATH}/${formData.packageName}/${formData.version}/${formData.apkFile.name}`);
      await uploadBytes(apkRef, formData.apkFile);
      const apkUrl = await getDownloadURL(apkRef);

      // Upload icon if provided
      let iconUrl = '';
      if (formData.iconFile) {
        const iconRef = ref(storage, `${STORAGE_PATH}/${formData.packageName}/${formData.version}/icon.png`);
        await uploadBytes(iconRef, formData.iconFile);
        iconUrl = await getDownloadURL(iconRef);
      }

      // Upload screenshots
      const screenshotUrls: string[] = [];
      for (let i = 0; i < formData.screenshots.length; i++) {
        const screenshotRef = ref(storage, `${STORAGE_PATH}/${formData.packageName}/${formData.version}/screenshot_${i}.png`);
        await uploadBytes(screenshotRef, formData.screenshots[i]);
        const screenshotUrl = await getDownloadURL(screenshotRef);
        screenshotUrls.push(screenshotUrl);
      }

      // Save metadata to Firestore
      const docRef = await addDoc(collection(db, APK_COLLECTION), {
        name: formData.name,
        packageName: formData.packageName,
        version: formData.version,
        versionCode: formData.versionCode,
        size: formData.apkFile.size,
        uploadDate: new Date(),
        downloadUrl: apkUrl,
        iconUrl: iconUrl || undefined,
        description: formData.description,
        category: formData.category,
        downloads: 0,
        rating: 0,
        screenshots: screenshotUrls,
        developer: formData.developer,
        minAndroidVersion: formData.minAndroidVersion,
        permissions: [], // Would be parsed from APK in real implementation
        whatIsNew: formData.whatIsNew
      });

      return docRef.id;
    } catch (error) {
      console.error('Error uploading APK:', error);
      throw error;
    }
  }

  // Get all APKs
  static async getAllAPKs(): Promise<APKData[]> {
    if (!this.isFirebaseInitialized()) {
      return [];
    }

    try {
      const q = query(collection(db, APK_COLLECTION), orderBy('uploadDate', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as APKData));
    } catch (error) {
      console.error('Error fetching APKs:', error);
      throw error;
    }
  }

  // Get APK by ID
  static async getAPKById(id: string): Promise<APKData | null> {
    if (!this.isFirebaseInitialized()) {
      return null;
    }

    try {
      const docRef = doc(db, APK_COLLECTION, id);
      const docSnap = await getDocs(query(collection(db, APK_COLLECTION), where('__name__', '==', id)));
      if (docSnap.empty) return null;
      return {
        id: docSnap.docs[0].id,
        ...docSnap.docs[0].data()
      } as APKData;
    } catch (error) {
      console.error('Error fetching APK:', error);
      throw error;
    }
  }

  // Update download count
  static async incrementDownloads(id: string): Promise<void> {
    if (!this.isFirebaseInitialized()) {
      return;
    }

    try {
      const docRef = doc(db, APK_COLLECTION, id);
      await updateDoc(docRef, {
        downloads: increment(1)
      });
    } catch (error) {
      console.error('Error updating downloads:', error);
      throw error;
    }
  }

  // Delete APK
  static async deleteAPK(id: string, packageName: string, version: string): Promise<void> {
    if (!this.isFirebaseInitialized()) {
      return;
    }

    try {
      // Delete files from storage
      const folderRef = ref(storage, `${STORAGE_PATH}/${packageName}/${version}`);
      const listResult = await listAll(folderRef);
      
      const deletePromises = listResult.items.map(item => deleteObject(item));
      await Promise.all(deletePromises);

      // Delete document from Firestore
      await deleteDoc(doc(db, APK_COLLECTION, id));
    } catch (error) {
      console.error('Error deleting APK:', error);
      throw error;
    }
  }

  // Search APKs
  static async searchAPKs(searchTerm: string): Promise<APKData[]> {
    if (!this.isFirebaseInitialized()) {
      return [];
    }

    try {
      const allAPKs = await this.getAllAPKs();
      return allAPKs.filter(apk => 
        apk.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apk.packageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apk.developer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } catch (error) {
      console.error('Error searching APKs:', error);
      throw error;
    }
  }

  // Get APKs by category
  static async getAPKsByCategory(category: string): Promise<APKData[]> {
    if (!this.isFirebaseInitialized()) {
      return [];
    }

    try {
      const q = query(
        collection(db, APK_COLLECTION), 
        where('category', '==', category),
        orderBy('uploadDate', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as APKData));
    } catch (error) {
      console.error('Error fetching APKs by category:', error);
      throw error;
    }
  }
}