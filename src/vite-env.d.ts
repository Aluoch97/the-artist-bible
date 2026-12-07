/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module '*.mdx' {
  import type { ComponentType } from 'react';
  import type { MDXComponents } from 'mdx/types';

  /** Frontmatter exported by remark-mdx-frontmatter. */
  export const frontmatter: {
    title: string;
    summary: string;
    lastVerified: string;
  };

  const MDXContent: ComponentType<{ components?: MDXComponents }>;
  export default MDXContent;
}

declare module '*.mdx?frontmatter' {
  const frontmatter: { title: string; summary: string; lastVerified: string };
  export default frontmatter;
}

declare module 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url' {
  const url: string;
  export default url;
}

/** The id of the build this code came from (set in vite.config.ts); /version.json carries the same id as `build`. */
declare const __BUILD_ID__: string;
