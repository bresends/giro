import { useEffect, useState, type ReactNode } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Italic, List, ListOrdered, Redo2, Undo2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChecklistTemplateEditorProps {
  initialValue: string;
  onSave: (content: string) => Promise<void>;
}

function ToolbarButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(active && "bg-white text-giro-accent hover:bg-white")}
    >
      {children}
    </Button>
  );
}

export function ChecklistTemplateEditor({ initialValue, onSave }: ChecklistTemplateEditorProps) {
  const [isSaving, setIsSaving] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialValue || "",
    editorProps: {
      attributes: {
        "aria-label": "Lista de materiais",
        class:
          "giro-prose min-h-[420px] max-h-[720px] max-w-none overflow-y-auto px-4 py-3 text-[15px] text-giro-fg outline-none [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-6",
      },
    },
  });

  useEffect(() => {
    if (editor && initialValue !== undefined && editor.getHTML() !== initialValue) {
      editor.commands.setContent(initialValue);
    }
  }, [initialValue, editor]);

  const handleSave = async () => {
    if (!editor) return;
    setIsSaving(true);
    try {
      await onSave(editor.isEmpty ? "" : editor.getHTML());
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-giro-separator bg-white focus-within:border-giro-accent focus-within:ring-[3px] focus-within:ring-giro-accent/25">
        <div role="toolbar" aria-label="Formatação" className="flex flex-wrap items-center gap-1 border-b border-giro-separator bg-giro-surface-2 p-1.5">
          <ToolbarButton
            label="Negrito"
            active={editor?.isActive("bold")}
            disabled={!editor?.can().chain().focus().toggleBold().run()}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            <Bold />
          </ToolbarButton>
          <ToolbarButton
            label="Itálico"
            active={editor?.isActive("italic")}
            disabled={!editor?.can().chain().focus().toggleItalic().run()}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            <Italic />
          </ToolbarButton>

          <div aria-hidden="true" className="mx-1 h-5 w-px bg-giro-separator" />

          <ToolbarButton
            label="Lista com marcadores"
            active={editor?.isActive("bulletList")}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            <List />
          </ToolbarButton>
          <ToolbarButton
            label="Lista numerada"
            active={editor?.isActive("orderedList")}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered />
          </ToolbarButton>

          <div aria-hidden="true" className="mx-1 h-5 w-px bg-giro-separator" />

          <ToolbarButton
            label="Desfazer"
            disabled={!editor?.can().chain().focus().undo().run()}
            onClick={() => editor?.chain().focus().undo().run()}
          >
            <Undo2 />
          </ToolbarButton>
          <ToolbarButton
            label="Refazer"
            disabled={!editor?.can().chain().focus().redo().run()}
            onClick={() => editor?.chain().focus().redo().run()}
          >
            <Redo2 />
          </ToolbarButton>
        </div>

        <EditorContent editor={editor} className="bg-white" />
      </div>

      <div className="flex justify-end">
        <Button size="lg" onClick={() => void handleSave()} disabled={isSaving || !editor}>
          <Save />
          {isSaving ? "Salvando..." : "Salvar lista de materiais"}
        </Button>
      </div>
    </div>
  );
}
