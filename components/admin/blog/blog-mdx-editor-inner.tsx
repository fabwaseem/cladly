"use client";

import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  codeBlockPlugin,
  codeMirrorPlugin,
  CreateLink,
  diffSourcePlugin,
  DiffSourceToggleWrapper,
  headingsPlugin,
  imagePlugin,
  InsertImage,
  InsertTable,
  linkDialogPlugin,
  linkPlugin,
  listsPlugin,
  ListsToggle,
  markdownShortcutPlugin,
  MDXEditor,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  UndoRedo,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import { useTheme } from "next-themes";
import { useMemo } from "react";

import { BlogImageDialog } from "@/components/admin/blog/blog-image-dialog";
import { cn } from "@/lib/utils";

import "./blog-mdx-editor.css";

type BlogMdxEditorInnerProps = {
  value: string;
  onChange: (value: string) => void;
  slug?: string;
  onUploadImage: (file: File) => Promise<string>;
};

export function BlogMdxEditorInner({
  value,
  onChange,
  slug,
  onUploadImage,
}: BlogMdxEditorInnerProps) {
  const { resolvedTheme } = useTheme();
  const themeClass = resolvedTheme === "dark" ? "dark-theme" : "light-theme";

  const plugins = useMemo(
    () => [
      headingsPlugin(),
      listsPlugin(),
      quotePlugin(),
      thematicBreakPlugin(),
      markdownShortcutPlugin(),
      linkPlugin(),
      linkDialogPlugin(),
      imagePlugin({
        ImageDialog: BlogImageDialog,
        imageUploadHandler: onUploadImage,
      }),
      tablePlugin(),
      codeBlockPlugin({ defaultCodeBlockLanguage: "tsx" }),
      codeMirrorPlugin({
        codeBlockLanguages: {
          js: "JavaScript",
          ts: "TypeScript",
          tsx: "TSX",
          css: "CSS",
          mdx: "MDX",
          json: "JSON",
          bash: "Bash",
        },
      }),
      diffSourcePlugin({ viewMode: "rich-text", diffMarkdown: "" }),
      toolbarPlugin({
        toolbarContents: () => (
          <DiffSourceToggleWrapper>
            <UndoRedo />
            <BoldItalicUnderlineToggles />
            <BlockTypeSelect />
            <ListsToggle />
            <CreateLink />
            <InsertImage />
            <InsertTable />
          </DiffSourceToggleWrapper>
        ),
      }),
    ],
    [onUploadImage],
  );

  return (
    <div
      className={cn(
        "cladly-mdx-editor flex max-h-[min(70vh,720px)] flex-col overflow-hidden rounded-clad-md border border-clad-border bg-clad-surface",
        themeClass,
      )}
    >
      <MDXEditor
        markdown={value}
        onChange={onChange}
        plugins={plugins}
        className="cladly-mdx-editor-root"
        contentEditableClassName="cladly-mdx-editor-content min-h-[320px] px-4 py-3 text-clad-ink"
      />
    </div>
  );
}
