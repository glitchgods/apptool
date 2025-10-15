'use client';

import { useState, useEffect } from 'react';
import { APKData, APKUploadForm } from '@/types/apk';
import { APKService } from '@/lib/firebase-utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Search, Upload, Download, Star, Calendar, Package, Smartphone, Trash2, Eye, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = [
  'Games', 'Productivity', 'Social', 'Entertainment', 'Tools', 
  'Education', 'Business', 'Lifestyle', 'Communication', 'Photography'
];

export default function AppTool() {
  const [apks, setApks] = useState<APKData[]>([]);
  const [filteredApks, setFilteredApks] = useState<APKData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedAPK, setSelectedAPK] = useState<APKData | null>(null);
  const [uploadForm, setUploadForm] = useState<APKUploadForm>({
    name: '',
    packageName: '',
    version: '',
    versionCode: 1,
    description: '',
    category: 'Tools',
    developer: '',
    minAndroidVersion: '5.0',
    whatIsNew: '',
    apkFile: null as any,
    iconFile: undefined,
    screenshots: []
  });

  useEffect(() => {
    loadAPKs();
  }, []);

  useEffect(() => {
    filterAPKs();
  }, [apks, searchTerm, selectedCategory]);

  const loadAPKs = async () => {
    try {
      const apkList = await APKService.getAllAPKs();
      setApks(apkList);
    } catch (error) {
      // Don't show error if Firebase is not initialized
      if (!error.message.includes('Firebase is not initialized')) {
        toast.error('Failed to load APKs');
        console.error(error);
      }
    }
  };

  const filterAPKs = () => {
    let filtered = apks;
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(apk => apk.category === selectedCategory);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(apk => 
        apk.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apk.packageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apk.developer.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredApks(filtered);
  };

  const handleUpload = async () => {
    if (!uploadForm.apkFile) {
      toast.error('Please select an APK file');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const docId = await APKService.uploadAPK(uploadForm);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      toast.success('APK uploaded successfully!');
      setUploadDialogOpen(false);
      resetUploadForm();
      loadAPKs();
    } catch (error) {
      toast.error('Failed to upload APK');
      console.error(error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = async (apk: APKData) => {
    try {
      await APKService.incrementDownloads(apk.id);
      window.open(apk.downloadUrl, '_blank');
      loadAPKs(); // Refresh to update download count
    } catch (error) {
      toast.error('Failed to download APK');
      console.error(error);
    }
  };

  const handleDelete = async (apk: APKData) => {
    if (confirm(`Are you sure you want to delete ${apk.name}?`)) {
      try {
        await APKService.deleteAPK(apk.id, apk.packageName, apk.version);
        toast.success('APK deleted successfully');
        loadAPKs();
      } catch (error) {
        toast.error('Failed to delete APK');
        console.error(error);
      }
    }
  };

  const resetUploadForm = () => {
    setUploadForm({
      name: '',
      packageName: '',
      version: '',
      versionCode: 1,
      description: '',
      category: 'Tools',
      developer: '',
      minAndroidVersion: '5.0',
      whatIsNew: '',
      apkFile: null as any,
      iconFile: undefined,
      screenshots: []
    });
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Date(date.seconds * 1000).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">AppTool</h1>
            </div>
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  disabled={!APKService.isFirebaseInitialized()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload APK
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Upload New APK</DialogTitle>
                  <DialogDescription>
                    Fill in the details and upload your APK file
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">App Name *</label>
                      <Input
                        value={uploadForm.name}
                        onChange={(e) => setUploadForm({...uploadForm, name: e.target.value})}
                        placeholder="e.g., WhatsApp"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Package Name *</label>
                      <Input
                        value={uploadForm.packageName}
                        onChange={(e) => setUploadForm({...uploadForm, packageName: e.target.value})}
                        placeholder="e.g., com.whatsapp"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Version *</label>
                      <Input
                        value={uploadForm.version}
                        onChange={(e) => setUploadForm({...uploadForm, version: e.target.value})}
                        placeholder="e.g., 2.24.1.85"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Version Code</label>
                      <Input
                        type="number"
                        value={uploadForm.versionCode}
                        onChange={(e) => setUploadForm({...uploadForm, versionCode: parseInt(e.target.value)})}
                        placeholder="e.g., 12345"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Developer *</label>
                      <Input
                        value={uploadForm.developer}
                        onChange={(e) => setUploadForm({...uploadForm, developer: e.target.value})}
                        placeholder="e.g., WhatsApp LLC"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Category</label>
                      <Select value={uploadForm.category} onValueChange={(value) => setUploadForm({...uploadForm, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={uploadForm.description}
                      onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                      placeholder="Brief description of the app..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">What's New</label>
                    <Textarea
                      value={uploadForm.whatIsNew}
                      onChange={(e) => setUploadForm({...uploadForm, whatIsNew: e.target.value})}
                      placeholder="New features and improvements..."
                      rows={2}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Min Android Version</label>
                    <Input
                      value={uploadForm.minAndroidVersion}
                      onChange={(e) => setUploadForm({...uploadForm, minAndroidVersion: e.target.value})}
                      placeholder="e.g., 5.0"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">APK File *</label>
                    <Input
                      type="file"
                      accept=".apk"
                      onChange={(e) => setUploadForm({...uploadForm, apkFile: e.target.files?.[0] || null as any})}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">App Icon (Optional)</label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setUploadForm({...uploadForm, iconFile: e.target.files?.[0] || undefined})}
                    />
                  </div>

                  {isUploading && (
                    <div>
                      <label className="text-sm font-medium">Upload Progress</label>
                      <Progress value={uploadProgress} className="mt-2" />
                    </div>
                  )}

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setUploadDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleUpload} disabled={isUploading}>
                      {isUploading ? 'Uploading...' : 'Upload APK'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search apps, packages, or developers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* APK Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredApks.map((apk) => (
            <Card key={apk.id} className="hover:shadow-lg transition-shadow duration-200">
              <CardHeader className="pb-3">
                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    {apk.iconUrl ? (
                      <img src={apk.iconUrl} alt={apk.name} className="w-10 h-10 rounded" />
                    ) : (
                      <Smartphone className="w-6 h-6 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg font-semibold truncate">{apk.name}</CardTitle>
                    <CardDescription className="text-sm text-gray-600 truncate">
                      {apk.packageName}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <Badge variant="secondary">{apk.category}</Badge>
                  <span className="text-gray-500">v{apk.version}</span>
                </div>
                
                {apk.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{apk.description}</p>
                )}
                
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{formatFileSize(apk.size)}</span>
                  <span>{apk.downloads} downloads</span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium">{apk.rating.toFixed(1)}</span>
                  <span className="text-xs text-gray-500">({apk.developer})</span>
                </div>
                
                <div className="flex space-x-2 pt-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                    onClick={() => handleDownload(apk)}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedAPK(apk);
                      setDetailsDialogOpen(true);
                    }}
                  >
                    <Eye className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(apk)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredApks.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {APKService.isFirebaseInitialized() ? 'No APKs found' : 'Firebase Not Configured'}
            </h3>
            <p className="text-gray-500 mb-4">
              {!APKService.isFirebaseInitialized() 
                ? 'Please set up your Firebase environment variables to use this app'
                : searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'Upload your first APK to get started'}
            </p>
            {!APKService.isFirebaseInitialized() ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
                <h4 className="font-medium text-blue-900 mb-2">Setup Instructions:</h4>
                <ul className="text-sm text-blue-800 text-left space-y-1">
                  <li>1. Create a Firebase project</li>
                  <li>2. Enable Firestore Database and Storage</li>
                  <li>3. Add environment variables in your hosting platform</li>
                  <li>4. Required vars: NEXT_PUBLIC_FIREBASE_API_KEY, etc.</li>
                </ul>
              </div>
            ) : !searchTerm && selectedCategory === 'all' ? (
              <Button onClick={() => setUploadDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Upload APK
              </Button>
            ) : null}
          </div>
        )}
      </main>

      {/* APK Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-3">
              {selectedAPK?.iconUrl && (
                <img src={selectedAPK.iconUrl} alt={selectedAPK.name} className="w-10 h-10 rounded" />
              )}
              {selectedAPK?.name}
            </DialogTitle>
            <DialogDescription>
              Version {selectedAPK?.version} by {selectedAPK?.developer}
            </DialogDescription>
          </DialogHeader>
          
          {selectedAPK && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{selectedAPK.downloads}</div>
                  <div className="text-sm text-gray-500">Downloads</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{selectedAPK.rating.toFixed(1)}</div>
                  <div className="text-sm text-gray-500">Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{formatFileSize(selectedAPK.size)}</div>
                  <div className="text-sm text-gray-500">Size</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{selectedAPK.minAndroidVersion}+</div>
                  <div className="text-sm text-gray-500">Android</div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-gray-600">{selectedAPK.description || 'No description available.'}</p>
              </div>

              {selectedAPK.whatIsNew && (
                <div>
                  <h3 className="font-semibold mb-2">What's New</h3>
                  <p className="text-gray-600">{selectedAPK.whatIsNew}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">App Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <div><span className="font-medium">Package:</span> {selectedAPK.packageName}</div>
                  <div><span className="font-medium">Version:</span> {selectedAPK.version} ({selectedAPK.versionCode})</div>
                  <div><span className="font-medium">Category:</span> {selectedAPK.category}</div>
                  <div><span className="font-medium">Developer:</span> {selectedAPK.developer}</div>
                  <div><span className="font-medium">Upload Date:</span> {formatDate(selectedAPK.uploadDate)}</div>
                  <div><span className="font-medium">Min Android:</span> {selectedAPK.minAndroidVersion}</div>
                </div>
              </div>

              {selectedAPK.screenshots && selectedAPK.screenshots.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Screenshots</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {selectedAPK.screenshots.map((screenshot, index) => (
                      <img
                        key={index}
                        src={screenshot}
                        alt={`Screenshot ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex space-x-2">
                <Button
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  onClick={() => handleDownload(selectedAPK)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download APK
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleDelete(selectedAPK)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}