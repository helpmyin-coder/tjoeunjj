/* =============================================
   Cloudinary Image Upload Utility
   ============================================= */

const CloudinaryUploader = {
  /**
   * Upload an image file to Cloudinary
   * @param {File} file - The image file to upload
   * @param {string} folder - Optional folder name in Cloudinary
   * @returns {Promise<{url: string, publicId: string}>}
   */
  async upload(file, folder = 'ncd_website') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', folder);

    try {
      const response = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        url: data.secure_url,
        publicId: data.public_id,
        width: data.width,
        height: data.height,
        format: data.format,
        bytes: data.bytes,
      };
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw error;
    }
  },

  /**
   * Get an optimized URL for an image
   * @param {string} url - Original Cloudinary URL
   * @param {object} options - Transformation options
   * @returns {string} Transformed URL
   */
  getOptimizedUrl(url, options = {}) {
    if (!url || !url.includes('cloudinary.com')) return url;
    const { width = 400, height, quality = 'auto', format = 'auto', crop = 'fill' } = options;
    const transforms = [`w_${width}`, `q_${quality}`, `f_${format}`];
    if (height) transforms.push(`h_${height}`);
    if (crop) transforms.push(`c_${crop}`);
    return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
  },

  /**
   * Get a thumbnail URL
   * @param {string} url - Original Cloudinary URL
   * @param {number} size - Thumbnail size (square)
   * @returns {string} Thumbnail URL
   */
  getThumbnail(url, size = 150) {
    return this.getOptimizedUrl(url, { width: size, height: size, crop: 'fill' });
  }
};
