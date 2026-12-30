import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Writable } from 'node:stream';
import App from './App.tsx';
import { SeoContext, type SeoCollector, type ResolvedSeoData } from './components/SeoHead.tsx';

export async function render(url: string): Promise<{ html: string; seo?: ResolvedSeoData }> {
  const seoCollector: SeoCollector = {};

  const html = await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    const writable = new Writable({
      write(chunk, _encoding, callback) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        callback();
      },
      final(callback) {
        resolve(Buffer.concat(chunks).toString('utf8'));
        callback();
      },
    });

    const { pipe, abort } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={url}>
          <SeoContext.Provider value={seoCollector}>
            <App />
          </SeoContext.Provider>
        </StaticRouter>
      </StrictMode>,
      {
        onAllReady() {
          pipe(writable);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          console.error(`[SSR render error on ${url}]`, error);
        },
      }
    );

    setTimeout(() => {
      abort();
      reject(new Error(`SSR render timed out for ${url}`));
    }, 15000).unref();
  });

  return { html, seo: seoCollector.data };
}
