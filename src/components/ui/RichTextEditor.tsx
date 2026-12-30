"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

// Dynamic import to avoid SSR issues with Quill
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="h-40 animate-pulse rounded-sm bg-slate-100 motion-reduce:animate-none" />,
});

const MODULES = {
  toolbar: [["bold", "italic", "underline"], [{ list: "ordered" }, { list: "bullet" }], ["link", "clean"]],
};

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** id of the visible label. */
  labelledBy: string;
  placeholder?: string;
}

/** Show the result with RichText. */
export function RichTextEditor({ value, onChange, labelledBy, placeholder }: RichTextEditorProps) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="rich-text-editor">
      <ReactQuill theme="snow" value={value} onChange={onChange} modules={MODULES} placeholder={placeholder} />
      <style jsx global>{`
        .rich-text-editor .ql-toolbar.ql-snow {
          border: 1px solid #e2e8f0;
          border-radius: 12px 12px 0 0;
          background: #f8fafc;
          font-family: inherit;
        }
        .rich-text-editor .ql-container.ql-snow {
          border: 1px solid #e2e8f0;
          border-top: 0;
          border-radius: 0 0 12px 12px;
          background: #fff;
          color: var(--foreground);
          font-family: inherit;
          /* 16px keeps iOS from zooming in */
          font-size: 16px;
        }
        .rich-text-editor .ql-editor {
          min-height: 100px;
        }
        .rich-text-editor .ql-editor.ql-blank::before {
          color: var(--muted-foreground);
          font-style: normal;
        }
        /* Otherwise the link popup is cut off at the left edge of narrow editors */
        .rich-text-editor .ql-snow .ql-tooltip {
          left: 0 !important;
          z-index: 10;
          max-width: 100%;
          white-space: normal;
        }
        @media (min-width: 640px) {
          .rich-text-editor .ql-container.ql-snow {
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
}
