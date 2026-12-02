import { supabase, isSupabaseConfigured } from './supabase';

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

export const isCloudinaryConfigured = Boolean(cloudName && uploadPreset);

export interface UploadResult {
  previewUrl: string;
  downloadUrl: string;
  provider: 'cloudinary' | 'supabase' | 'local';
}

/**
 * Uploads an image or receipt using the best available $0 provider:
 * 1. Cloudinary (unsigned free preset) -> returns optimized preview + original download URL
 * 2. Supabase Storage (1GB free bucket)
 * 3. Local Data URL fallback in Interactive Demo Mode
 */
export async function uploadChapterAsset(file: File, folder = 'cs-pusbc'): Promise<UploadResult> {
  if (isCloudinaryConfigured) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset!);
    formData.append('folder', folder);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) throw new Error('Cloudinary upload failed');
    const data = (await res.json()) as { secure_url: string };
    const originalUrl = data.secure_url;
    const previewUrl = originalUrl.includes('/upload/')
      ? originalUrl.replace('/upload/', '/upload/f_auto,q_auto,w_900/')
      : originalUrl;
    const downloadUrl = originalUrl.includes('/upload/')
      ? originalUrl.replace('/upload/', '/upload/fl_attachment/')
      : originalUrl;
    return { previewUrl, downloadUrl, provider: 'cloudinary' };
  }

  if (isSupabaseConfigured && supabase) {
    const safeName = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await supabase.storage.from('chapter-files').upload(safeName, file, {
      upsert: true,
    });
    if (!error) {
      const { data } = supabase.storage.from('chapter-files').getPublicUrl(safeName);
      return {
        previewUrl: data.publicUrl,
        downloadUrl: data.publicUrl,
        provider: 'supabase',
      };
    }
  }

  // Local Demo Mode fallback (data URL stored client-side)
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

  return {
    previewUrl: dataUrl,
    downloadUrl: dataUrl,
    provider: 'local',
  };
}
