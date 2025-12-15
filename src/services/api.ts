// API service for connecting to PHP backend
// Uses /api path which gets rewritten to /new/api by .htaccess on cPanel
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

class ApiService {
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Public endpoints
  async getSiteContent() {
    return this.request('/site-content');
  }

  async getPublishedPackages(page = 1, limit = 12) {
    return this.request(`/packages?published=true&page=${page}&limit=${limit}`);
  }

  async getPackageBySlug(slug: string) {
    return this.request(`/packages/${slug}`);
  }

  async createBooking(data: any) {
    return this.request('/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async submitContact(data: any) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getGalleryImages() {
    return this.request('/gallery');
  }

  // Admin auth endpoints
  async adminLogin(pin: string) {
    return this.request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });
  }

  async adminLoginWithPassword(username: string, password: string) {
    return this.request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async adminLogout() {
    return this.request('/admin/logout', {
      method: 'POST',
    });
  }

  async getAdminMe() {
    return this.request('/admin/me');
  }

  // Admin package endpoints
  async getAdminPackages() {
    return this.request('/admin/packages');
  }

  async createPackage(data: any) {
    return this.request('/admin/packages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePackage(id: number, data: any) {
    return this.request(`/admin/packages?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePackage(id: number) {
    return this.request(`/admin/packages?id=${id}`, {
      method: 'DELETE',
    });
  }

  async publishPackage(id: number) {
    return this.request(`/admin/packages?id=${id}&action=publish`, {
      method: 'POST',
    });
  }

  // Admin booking endpoints
  async getAdminBookings() {
    return this.request('/admin/bookings');
  }

  async getAdminBooking(id: number) {
    return this.request(`/admin/bookings/${id}`);
  }

  async updateBookingStatus(id: number, status: string) {
    return this.request(`/admin/bookings/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    });
  }

  async exportBookings(format = 'csv') {
    const url = `${API_BASE_URL}/admin/bookings/export?format=${format}`;
    const response = await fetch(url, {
      credentials: 'include',
    });
    
    if (!response.ok) throw new Error('Export failed');
    
    return response.blob();
  }

  // Admin media endpoints
  async uploadMedia(file: File, category = 'general') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    const url = `${API_BASE_URL}/admin/media`;
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(errorData.error || errorData.message || 'Upload failed');
    }

    const data = await response.json();
    // Return normalized response with url at top level
    return {
      url: data.url || data.media?.url,
      absolute_url: data.absolute_url,
      media: data.media
    };
  }

  async deleteMedia(id: number) {
    return this.request(`/admin/media/${id}`, {
      method: 'DELETE',
    });
  }

  // Admin gallery endpoints
  async getAdminGallery(category?: string) {
    const query = category ? `?category=${category}` : '';
    return this.request(`/admin/gallery${query}`);
  }

  async uploadGalleryImage(file: File, altText: string, category: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt_text', altText);
    formData.append('category', category);

    const url = `${API_BASE_URL}/admin/gallery`;
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return response.json();
  }

  async updateGalleryImage(id: number, data: any) {
    return this.request(`/admin/gallery?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteGalleryImage(id: number) {
    return this.request(`/admin/gallery?id=${id}`, {
      method: 'DELETE',
    });
  }

  // Admin contacts endpoints
  async getAdminContacts(status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.request(`/admin/contacts${query}`);
  }

  async updateContactStatus(id: number, status: string) {
    return this.request(`/admin/contacts?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async deleteContact(id: number) {
    return this.request(`/admin/contacts?id=${id}`, {
      method: 'DELETE',
    });
  }

  // Admin users endpoints
  async getAdminUsers() {
    return this.request('/admin/users');
  }

  async getAdminRoles() {
    return this.request('/admin/users?type=roles');
  }

  async createAdminUser(data: any) {
    return this.request('/admin/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAdminUser(id: number, data: any) {
    return this.request(`/admin/users?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAdminUser(id: number) {
    return this.request(`/admin/users?id=${id}`, {
      method: 'DELETE',
    });
  }

  // Admin site settings
  async getSiteSettings() {
    return this.request('/admin/settings');
  }

  async updateSiteSettings(data: any) {
    return this.request('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Admin user settings
  async changePassword(currentPassword: string, newPassword: string) {
    return this.request('/admin/settings?action=change-password', {
      method: 'POST',
      body: JSON.stringify({ 
        current: currentPassword, 
        new: newPassword 
      }),
    });
  }

  // Admin audit logs
  async getAuditLogs() {
    return this.request('/admin/audit-logs');
  }
}

export const api = new ApiService();
