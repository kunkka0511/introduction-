type StudioRecord = Record<string, unknown>;
type StudioData = {
  projects: StudioRecord[];
  galleries: StudioRecord[];
  media: StudioRecord[];
  settings: StudioRecord[];
};

const root = document.querySelector<HTMLElement>('[data-studio-root]');
const dataNode = document.querySelector<HTMLScriptElement>('#studio-data');

if (root && dataNode) {
  const data = JSON.parse(dataNode.textContent || '{}') as StudioData;
  const preview = document.querySelector<HTMLIFrameElement>('[data-live-preview]');

  const refreshPreview = () => {
    if (preview?.contentWindow) preview.contentWindow.location.reload();
  };

  const request = async (url: string, method: string, body: unknown) => {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await response.json() as { data?: unknown; error?: string };
    if (!response.ok) throw new Error(result.error || 'The request failed.');
    return result.data;
  };

  const serialize = (form: HTMLFormElement) => {
    const output: Record<string, unknown> = {};
    [...form.elements].forEach((element) => {
      if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) return;
      if (!element.name || element.name === 'id') return;

      if (element instanceof HTMLInputElement && element.type === 'checkbox') {
        output[element.name] = element.checked;
      } else if (element.dataset.array !== undefined) {
        output[element.name] = element.value.split(',').map((item) => item.trim()).filter(Boolean);
      } else if (element.dataset.number !== undefined) {
        output[element.name] = element.value === '' ? null : Number(element.value);
      } else if (element.dataset.json !== undefined) {
        output[element.name] = element.value ? JSON.parse(element.value) : [];
      } else {
        output[element.name] = element.value || null;
      }
    });
    return output;
  };

  const fillForm = (form: HTMLFormElement, record?: StudioRecord) => {
    form.reset();
    [...form.elements].forEach((element) => {
      if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) return;
      if (!element.name) return;
      const value = record?.[element.name];
      if (element instanceof HTMLInputElement && element.type === 'checkbox') {
        element.checked = Boolean(value);
      } else if (element.dataset.array !== undefined && Array.isArray(value)) {
        element.value = value.join(', ');
      } else if (element.dataset.json !== undefined) {
        element.value = JSON.stringify(value ?? [], null, 2);
      } else {
        element.value = value == null ? '' : String(value);
      }
    });
    const idInput = form.elements.namedItem('id');
    if (idInput instanceof HTMLInputElement) idInput.value = String(record?.id ?? '');
    form.querySelector<HTMLElement>('[data-delete-record]')?.toggleAttribute('hidden', !record?.id);
  };

  document.querySelectorAll<HTMLSelectElement>('[data-record-picker]').forEach((picker) => {
    const resource = picker.dataset.recordPicker as 'projects' | 'galleries';
    const form = document.querySelector<HTMLFormElement>(`[data-resource-form="${resource}"]`);
    if (!form) return;
    picker.addEventListener('change', () => {
      const record = data[resource].find((item) => String(item.id) === picker.value);
      fillForm(form, record);
    });
  });

  document.querySelectorAll<HTMLFormElement>('[data-resource-form]').forEach((form) => {
    const resource = form.dataset.resourceForm;
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!resource) return;
      try {
        status?.replaceChildren('Saving…');
        const id = (form.elements.namedItem('id') as HTMLInputElement | null)?.value;
        const payload = serialize(form);
        await request(
          `/api/studio/${resource}`,
          id ? 'PATCH' : 'POST',
          id ? { id, data: payload } : payload,
        ) as StudioRecord;
        status?.replaceChildren('Saved.');
        refreshPreview();
        window.setTimeout(() => location.reload(), 500);
      } catch (error) {
        status?.replaceChildren(error instanceof Error ? error.message : 'Save failed.');
      }
    });

    form.querySelector('[data-form-reset]')?.addEventListener('click', () => fillForm(form));
    form.querySelector<HTMLButtonElement>('[data-delete-record]')?.addEventListener('click', async (event) => {
      const id = (form.elements.namedItem('id') as HTMLInputElement | null)?.value;
      if (!resource || !id) return;
      const label = resource === 'projects' ? 'project' : 'gallery';
      if (!window.confirm(`Permanently delete this ${label}? Associated media files will remain in the library.`)) return;
      try {
        (event.currentTarget as HTMLButtonElement).disabled = true;
        await request(`/api/studio/${resource}`, 'DELETE', { id, confirm: true });
        location.reload();
      } catch (error) {
        status?.replaceChildren(error instanceof Error ? error.message : 'Delete failed.');
      }
    });

    const source = form.querySelector<HTMLInputElement>('[data-slug-source]');
    const target = form.querySelector<HTMLInputElement>('[data-slug-target]');
    source?.addEventListener('input', () => {
      if (!target || target.dataset.touched === 'true') return;
      target.value = source.value.toLowerCase().trim()
        .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    });
    target?.addEventListener('input', () => { target.dataset.touched = 'true'; });
  });

  const saveSetting = async (key: string, value: unknown, published: boolean, status?: HTMLElement | null) => {
    const exists = data.settings.some((item) => item.key === key);
    status?.replaceChildren('Saving…');
    await request('/api/studio/site_settings', exists ? 'PATCH' : 'POST',
      exists ? { id: key, data: { value, published } } : { key, value, published });
    status?.replaceChildren('Saved.');
    refreshPreview();
  };

  document.querySelector<HTMLFormElement>('[data-setting-form="identity"]')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const status = form.querySelector<HTMLElement>('[data-form-status]');
    try {
      const value = serialize(form);
      const published = Boolean(value.published);
      delete value.published;
      ['availability', 'email', 'linkedin', 'github', 'resumeUrl'].forEach((key) => {
        if (!value[key]) value[key] = null;
      });
      await saveSetting('identity', value, published, status);
    } catch (error) {
      status?.replaceChildren(error instanceof Error ? error.message : 'Save failed.');
    }
  });

  document.querySelectorAll<HTMLFormElement>('[data-json-setting-form]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const key = form.dataset.jsonSettingForm;
      const textarea = form.elements.namedItem('value');
      const checkbox = form.elements.namedItem('published');
      const status = form.querySelector<HTMLElement>('[data-form-status]');
      if (!key || !(textarea instanceof HTMLTextAreaElement) || !(checkbox instanceof HTMLInputElement)) return;
      try {
        await saveSetting(key, JSON.parse(textarea.value), checkbox.checked, status);
      } catch (error) {
        status?.replaceChildren(error instanceof Error ? error.message : 'Invalid JSON or save failed.');
      }
    });
  });

  const uploadForm = document.querySelector<HTMLFormElement>('[data-upload-form]');
  const fileInput = document.querySelector<HTMLInputElement>('[data-file-input]');
  const dropzone = document.querySelector<HTMLElement>('[data-dropzone]');
  const queue = document.querySelector<HTMLElement>('[data-upload-queue]');
  const uploadAll = document.querySelector<HTMLButtonElement>('[data-upload-all]');
  const queued = new Map<string, File>();

  const imageInfo = async (file: File) => {
    if (!file.type.startsWith('image/')) return { width: 1, height: 1, thumbnail: null as Blob | null, preview: '' };
    const bitmap = await createImageBitmap(file);
    const width = bitmap.width;
    const height = bitmap.height;
    const scale = Math.min(1, 640 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const thumbnail = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82));
    return { width, height, thumbnail, preview: URL.createObjectURL(file) };
  };

  const addFiles = async (files: FileList | File[]) => {
    if (!queue || !uploadAll) return;
    for (const file of [...files]) {
      const key = crypto.randomUUID();
      queued.set(key, file);
      const info = await imageInfo(file);
      const row = document.createElement('div');
      row.className = 'upload-row';
      row.dataset.queueId = key;
      row.dataset.width = String(info.width);
      row.dataset.height = String(info.height);
      if (info.thumbnail) row.dataset.thumbnailUrl = URL.createObjectURL(info.thumbnail);
      row.innerHTML = `
        ${info.preview ? `<img class="upload-row__thumb" src="${info.preview}" alt="" />` : '<span class="upload-row__thumb"></span>'}
        <label><span>Title</span><input name="queueTitle" value="${file.name.replace(/\.[^.]+$/, '')}" required /></label>
        <label><span>Accurate alt text *</span><input name="queueAlt" required /></label>
        <div><progress max="100" value="0"></progress><small>Queued</small></div>
      `;
      queue.append(row);
    }
    uploadAll.disabled = queued.size === 0;
  };

  fileInput?.addEventListener('change', () => fileInput.files && void addFiles(fileInput.files));
  ['dragenter', 'dragover'].forEach((eventName) => dropzone?.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add('is-dragging');
  }));
  ['dragleave', 'drop'].forEach((eventName) => dropzone?.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove('is-dragging');
  }));
  dropzone?.addEventListener('drop', (event) => {
    const files = (event as DragEvent).dataTransfer?.files;
    if (files) void addFiles(files);
  });

  const focal = document.querySelector<HTMLElement>('[data-focal-picker]');
  focal?.addEventListener('click', (event) => {
    if (!uploadForm) return;
    const rect = focal.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, ((event as MouseEvent).clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, ((event as MouseEvent).clientY - rect.top) / rect.height));
    const xInput = uploadForm.elements.namedItem('focalX');
    const yInput = uploadForm.elements.namedItem('focalY');
    if (xInput instanceof HTMLInputElement) xInput.value = x.toFixed(3);
    if (yInput instanceof HTMLInputElement) yInput.value = y.toFixed(3);
    const marker = focal.querySelector<HTMLElement>('[data-focal-marker]');
    if (marker) {
      marker.style.left = `${x * 100}%`;
      marker.style.top = `${y * 100}%`;
    }
  });

  const uploadObject = (
    bucket: string,
    path: string,
    blob: Blob,
    token: string,
    progress?: HTMLProgressElement | null,
  ) => new Promise<void>((resolve, reject) => {
    if (!supabaseUrl || !supabaseAnonKey) return reject(new Error('Supabase is not configured.'));
    const encodedPath = path.split('/').map(encodeURIComponent).join('/');
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${supabaseUrl}/storage/v1/object/${bucket}/${encodedPath}`);
    xhr.setRequestHeader('apikey', supabaseAnonKey);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('Content-Type', blob.type || 'application/octet-stream');
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && progress) progress.value = (event.loaded / event.total) * 90;
    });
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error((JSON.parse(xhr.responseText || '{}') as { message?: string }).message || 'Storage upload failed.'));
    });
    xhr.addEventListener('error', () => reject(new Error('Network error while uploading.')));
    xhr.send(blob);
  });

  const uploadFile = async (file: File, row: HTMLElement, replaceId?: string) => {
    if (!uploadForm) throw new Error('Upload form unavailable.');
    const titleInput = row.querySelector<HTMLInputElement>('[name="queueTitle"]');
    const altInput = row.querySelector<HTMLInputElement>('[name="queueAlt"]');
    if (!titleInput?.value || !altInput?.value) throw new Error('Title and alt text are required.');

    const { data: sessionData } = await getSupabaseBrowser().auth.getSession();
    const token = sessionData.session?.access_token;
    const userId = sessionData.session?.user.id;
    if (!token || !userId) throw new Error('Your session expired. Sign in again.');
    const formData = new FormData(uploadForm);
    const bucket = String(formData.get('bucket') || 'projects');
    const extension = file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin';
    const folder = `${userId}/${new Date().toISOString().slice(0, 10)}`;
    const storagePath = `${folder}/${crypto.randomUUID()}.${extension}`;
    const thumbnailUrl = row.dataset.thumbnailUrl;
    const progress = row.querySelector<HTMLProgressElement>('progress');
    const state = row.querySelector<HTMLElement>('small');
    state?.replaceChildren('Uploading…');
    await uploadObject(bucket, storagePath, file, token, progress);

    let thumbnailPath: string | null = null;
    if (thumbnailUrl) {
      const thumbnail = await (await fetch(thumbnailUrl)).blob();
      thumbnailPath = `${folder}/${crypto.randomUUID()}.webp`;
      await uploadObject('thumbnails', thumbnailPath, thumbnail, token);
    }
    const payload = {
      storageBucket: bucket,
      storagePath,
      thumbnailPath,
      mimeType: file.type,
      fileSize: file.size,
      width: Number(row.dataset.width ?? 1),
      height: Number(row.dataset.height ?? 1),
      title: titleInput.value,
      altText: altInput.value,
      caption: null,
      tags: String(formData.get('tags') || '').split(',').map((item) => item.trim()).filter(Boolean),
      category: String(formData.get('category') || 'uncategorized'),
      focalX: Number(formData.get('focalX') ?? 0.5),
      focalY: Number(formData.get('focalY') ?? 0.5),
      dominantColor: String(formData.get('dominantColor') || '#242424'),
      featured: (uploadForm.elements.namedItem('featured') as HTMLInputElement).checked,
      published: (uploadForm.elements.namedItem('published') as HTMLInputElement).checked,
      projectId: formData.get('projectId') || null,
      galleryId: formData.get('galleryId') || null,
      replaceId: replaceId ?? null,
    };
    await request('/api/studio/media-register', 'POST', payload);
    if (progress) progress.value = 100;
    state?.replaceChildren('Complete');
  };

  uploadForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const rows = [...document.querySelectorAll<HTMLElement>('[data-queue-id]')];
    uploadAll?.setAttribute('disabled', '');
    const results = await Promise.allSettled(rows.map((row) => {
      const file = queued.get(row.dataset.queueId ?? '');
      return file ? uploadFile(file, row) : Promise.reject(new Error('File missing.'));
    }));
    if (results.some((result) => result.status === 'rejected')) {
      if (uploadAll) uploadAll.disabled = false;
    } else {
      refreshPreview();
      window.setTimeout(() => location.reload(), 700);
    }
  });

  const mediaGrid = document.querySelector<HTMLElement>('[data-media-grid]');
  let dragged: HTMLElement | null = null;
  mediaGrid?.addEventListener('dragstart', (event) => {
    dragged = (event.target as HTMLElement).closest<HTMLElement>('[data-media-card]');
    dragged?.classList.add('is-dragging');
  });
  mediaGrid?.addEventListener('dragend', async () => {
    dragged?.classList.remove('is-dragging');
    dragged = null;
    const cards = [...mediaGrid.querySelectorAll<HTMLElement>('[data-media-card]')];
    const status = document.querySelector<HTMLElement>('[data-reorder-status]');
    try {
      status?.replaceChildren('Saving order…');
      await request('/api/studio/media', 'PATCH', {
        items: cards.map((card, index) => ({ id: card.dataset.mediaId, display_order: index })),
      });
      status?.replaceChildren('Order saved.');
      refreshPreview();
    } catch (error) {
      status?.replaceChildren(error instanceof Error ? error.message : 'Reorder failed.');
    }
  });
  mediaGrid?.addEventListener('dragover', (event) => {
    event.preventDefault();
    if (!dragged) return;
    const over = (event.target as HTMLElement).closest<HTMLElement>('[data-media-card]');
    if (over && over !== dragged) {
      const rect = over.getBoundingClientRect();
      mediaGrid.insertBefore(dragged, (event as DragEvent).clientY < rect.top + rect.height / 2 ? over : over.nextSibling);
    }
  });

  document.querySelectorAll<HTMLElement>('[data-media-card]').forEach((card) => {
    card.querySelectorAll<HTMLButtonElement>('[data-media-toggle]').forEach((button) => {
      button.addEventListener('click', async () => {
        const field = button.dataset.mediaToggle as 'published' | 'featured';
        const current = card.dataset[field] === 'true';
        button.disabled = true;
        try {
          await request('/api/studio/media', 'PATCH', { id: card.dataset.mediaId, data: { [field]: !current } });
          location.reload();
        } catch {
          button.disabled = false;
        }
      });
    });
    card.querySelector<HTMLButtonElement>('[data-delete-media]')?.addEventListener('click', async () => {
      if (!window.confirm('Permanently delete this media record and its stored files? This cannot be undone.')) return;
      await request('/api/studio/media', 'DELETE', { id: card.dataset.mediaId, confirm: true });
      card.remove();
      refreshPreview();
    });
    card.querySelector<HTMLInputElement>('[data-replace-input]')?.addEventListener('change', async (event) => {
      const input = event.currentTarget as HTMLInputElement;
      const file = input.files?.[0];
      if (!file || !uploadForm) return;
      const info = await imageInfo(file);
      const row = document.createElement('div');
      row.dataset.width = String(info.width);
      row.dataset.height = String(info.height);
      if (info.thumbnail) row.dataset.thumbnailUrl = URL.createObjectURL(info.thumbnail);
      row.innerHTML = `<input name="queueTitle" value="${card.dataset.title ?? ''}"><input name="queueAlt" value="${card.dataset.alt ?? ''}"><progress max="100" value="0"></progress><small>Replacing…</small>`;
      const bucket = uploadForm.elements.namedItem('bucket');
      if (bucket instanceof HTMLSelectElement) bucket.value = card.dataset.bucket ?? 'projects';
      await uploadFile(file, row, card.dataset.mediaId);
      location.reload();
    });
  });
}
import { getSupabaseBrowser } from '../lib/supabase/browser';
import { supabaseAnonKey, supabaseUrl } from '../lib/supabase/config';
