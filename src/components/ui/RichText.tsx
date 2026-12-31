import { cn } from "@/lib/utils";

/** Output of RichTextEditor, which leaves "<p><br></p>" behind when it is emptied. */
export const hasRichText = (html?: string) => !!html?.replace(/<[^>]*>|&nbsp;/g, "").trim();

/** Renders what RichTextEditor produced. Nothing when it holds no text. */
export function RichText({ html, className }: { html?: string; className?: string }) {
  if (!html || !hasRichText(html)) return null;
  return (
    <div
      className={cn("break-words [&_ol]:list-decimal [&_ol]:pl-4 [&_ul]:list-disc [&_ul]:pl-4", className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
