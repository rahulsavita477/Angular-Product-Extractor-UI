import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from './product.model';

// The crawler endpoints may return any JSON shape, so results are unknown.
export type ExtractResult = Product | Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class ExtractService {
	private http = inject(HttpClient);

	/** Base URL of the Node gateway API (the product-extractor server). */
	apiBase = 'http://localhost:3000';

	/** Image extraction: upload files to /api/extract. */
	extractFromImages(files: File[]): Observable<ExtractResult> {
		const form = new FormData();
		for (const f of files) {
			form.append('images', f, f.name);
		}
		return this.http.post<ExtractResult>(`${this.apiBase}/api/extract`, form);
	}

	/** Flipkart URL -> /api/flipkart. refine=true returns the AI-unified format. */
	fromFlipkart(url: string, refine = false): Observable<ExtractResult> {
		const q = refine ? '?refine=true' : '';
		return this.http.post<ExtractResult>(`${this.apiBase}/api/flipkart${q}`, { url });
	}

	/** Amazon URL -> /api/amazon. refine=true returns the AI-unified format. */
	fromAmazon(url: string, refine = false): Observable<ExtractResult> {
		const q = refine ? '?refine=true' : '';
		return this.http.post<ExtractResult>(`${this.apiBase}/api/amazon${q}`, { url });
	}
}
