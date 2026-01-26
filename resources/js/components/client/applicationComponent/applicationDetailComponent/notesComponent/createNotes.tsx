import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Heading2 } from 'lucide-react';

interface Props {
    onClose: () => void;
}

const MenuBar = ({ editor }: { editor: any }) => {
    if (!editor) return null;

    return (
        <div className="flex flex-wrap gap-2 border-b border-gray-200 p-2 bg-gray-50 rounded-t-lg">
            <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-1.5 rounded ${editor.isActive('bold') ? 'bg-purple-100 text-purple-600' : 'hover:bg-gray-200'}`}
                type="button"
            >
                <Bold size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-1.5 rounded ${editor.isActive('italic') ? 'bg-purple-100 text-purple-600' : 'hover:bg-gray-200'}`}
                type="button"
            >
                <Italic size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`p-1.5 rounded ${editor.isActive('heading', { level: 2 }) ? 'bg-purple-100 text-purple-600' : 'hover:bg-gray-200'}`}
                type="button"
            >
                <Heading2 size={16} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-1.5 rounded ${editor.isActive('bulletList') ? 'bg-purple-100 text-purple-600' : 'hover:bg-gray-200'}`}
                type="button"
            >
                <List size={16} />
            </button>
        </div>
    );
};

export default function CreateNoteForm({ onClose }: Props) {
    const editor = useEditor({
        extensions: [StarterKit],
        content: '',
        editorProps: {
            attributes: {
                class: 'prose prose-sm focus:outline-none p-4 min-h-[200px] max-h-[300px] overflow-y-auto',
            },
        },
    });

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-bold text-gray-900">Add New Note</h3>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input 
                        type="text" 
                        className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                        placeholder="Note title..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500">
                        <MenuBar editor={editor} />
                        <EditorContent editor={editor} />
                    </div>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                    Cancel
                </button>
                <button className="px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg shadow-sm transition-colors">
                    Save Note
                </button>
            </div>
        </div>
    );
}