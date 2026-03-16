"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, List } from "lucide-react";
import { cn } from "@/lib/utils";
import { Toggle } from "@/components/ui/toggle";

interface SimpleEditorProps {
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    className?: string;
    editable?: boolean;
}

export const SimpleEditor = ({
    value = "",
    onChange,
    placeholder = "Produktbeschreibung",
    className,
    editable = true,
}: SimpleEditorProps) => {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                // Disable features we don't need
                heading: false,
                codeBlock: false,
                code: false,
                blockquote: false,
                horizontalRule: false,
                hardBreak: false,
                strike: false,
            }),
            Placeholder.configure({
                placeholder,
            }),
        ],
        content: value,
        editable,
        immediatelyRender: false, // Avoid SSR hydration mismatch
        editorProps: {
            attributes: {
                class: "outline-none min-h-[80px] px-3 py-2 text-sm leading-relaxed [&_p]:my-1 [&_ul]:my-1 [&_ul]:ml-4 [&_ul]:list-disc [&_li]:my-0.5 [&_.is-editor-empty:first-child::before]:text-muted-foreground [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:pointer-events-none",
            },
        },
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            // Return empty string if editor is empty (just has empty paragraph)
            const isEmpty = html === "<p></p>" || html === "";
            onChange?.(isEmpty ? "" : html);
        },
    });

    if (!editor) return null;

    return (
        <div className={cn("rounded-md border border-input bg-background", className)}>
            {/* Toolbar */}
            {editable && (
                <div className="flex items-center gap-0.5 border-b px-1 py-1">
                    <Toggle
                        size="sm"
                        pressed={editor.isActive("bold")}
                        onPressedChange={() => editor.chain().focus().toggleBold().run()}
                        aria-label="Fett"
                    >
                        <Bold className="size-3.5" />
                    </Toggle>
                    <Toggle
                        size="sm"
                        pressed={editor.isActive("italic")}
                        onPressedChange={() => editor.chain().focus().toggleItalic().run()}
                        aria-label="Kursiv"
                    >
                        <Italic className="size-3.5" />
                    </Toggle>
                    <div className="w-px h-4 bg-border mx-1" />
                    <Toggle
                        size="sm"
                        pressed={editor.isActive("bulletList")}
                        onPressedChange={() => editor.chain().focus().toggleBulletList().run()}
                        aria-label="Aufzählung"
                    >
                        <List className="size-3.5" />
                    </Toggle>
                </div>
            )}

            {/* Editor */}
            <EditorContent editor={editor} />
        </div>
    );
};
