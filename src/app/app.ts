import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExtractService, ExtractResult } from './extract.service';
import { Product } from './product.model';

interface Picked {
    file: File;
    url: string;
}

type Mode = 'image' | 'flipkart' | 'amazon';

@Component({
    selector: 'app-root',
    imports: [CommonModule, FormsModule],
    templateUrl: './app.html',
    styleUrl: './app.css',
})
export class App {
    private svc = inject(ExtractService);
    // true = AI-refined unified data, false = raw crawler data (Flipkart/Amazon only)
    refine = signal(false);
    apiBase = signal(this.svc.apiBase);
    mode = signal<Mode>('image');

    picked = signal<Picked[]>([]);
    flipkartUrl = signal('');
    amazonUrl = signal('');

    loading = signal(false);
    error = signal<string | null>(null);
    result = signal<ExtractResult | null>(null);

    hasFiles = computed(() => this.picked().length > 0);

    // The card view: only when the result looks like our product schema.
    product = computed<Product | null>(() => {
        const r = this.result() as Product | null;
        if (r && (typeof r.title === 'string' || r.specs || r.price)) return r;
        return null;
    });

    // Only render the key/value spec table when specs is a plain object
    // (image-extraction shape). Crawler shapes (e.g. array of sections) are still
    // fully visible in the raw JSON below.
    specEntries = computed<[string, string][]>(() => {
        const p = this.product();
        const specs = p?.specs as unknown;
        if (specs && typeof specs === 'object' && !Array.isArray(specs)) {
            return Object.entries(specs as Record<string, string>);
        }
        return [];
    });

    rawJson = computed(() => {
        const r = this.result();
        return r ? JSON.stringify(r, null, 2) : '';
    });

    canSubmit = computed(() => {
        if (this.loading()) return false;
        switch (this.mode()) {
            case 'image':
                return this.hasFiles();
            case 'flipkart':
                return this.flipkartUrl().trim().length > 0;
            case 'amazon':
                return this.amazonUrl().trim().length > 0;
        }
    });

    setMode(m: Mode) {
        this.mode.set(m);
        this.result.set(null);
        this.error.set(null);
    }

    // ---- image handling ----
    onFilesSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.files) this.addFiles(Array.from(input.files));
        input.value = '';
    }

    onDrop(event: DragEvent) {
        event.preventDefault();
        const files = event.dataTransfer?.files;
        if (files) this.addFiles(Array.from(files));
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
    }

    private addFiles(files: File[]) {
        const images = files.filter((f) => f.type.startsWith('image/'));
        const next = images.map((file) => ({ file, url: URL.createObjectURL(file) }));
        this.picked.update((cur) => [...cur, ...next]);
    }

    removeAt(index: number) {
        this.picked.update((cur) => {
            const item = cur[index];
            if (item) URL.revokeObjectURL(item.url);
            return cur.filter((_, i) => i !== index);
        });
    }

    clearAll() {
        this.picked().forEach((p) => URL.revokeObjectURL(p.url));
        this.picked.set([]);
        this.flipkartUrl.set('');
        this.amazonUrl.set('');
        this.result.set(null);
        this.error.set(null);
    }

    submit() {
        if (!this.canSubmit()) return;
        this.svc.apiBase = this.apiBase().replace(/\/+$/, '');
        this.loading.set(true);
        this.error.set(null);
        this.result.set(null);

        const obs =
            this.mode() === 'image'
                ? this.svc.extractFromImages(this.picked().map((p) => p.file))
                : this.mode() === 'flipkart'
                    ? this.svc.fromFlipkart(this.flipkartUrl().trim(), this.refine())
                    : this.svc.fromAmazon(this.amazonUrl().trim(), this.refine());

        obs.subscribe({
            next: (res) => {
                this.result.set(res);
                this.loading.set(false);
            },
            error: (err) => {
                const msg =
                    err?.error?.error || err?.message || 'Request failed. Is the API server running?';
                this.error.set(msg);
                this.loading.set(false);
            },
        });
    }

    copyJson() {
        navigator.clipboard?.writeText(this.rawJson());
    }
}
