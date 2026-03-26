import { cn } from '@/lib/utils';
import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    Bold,
    ChevronDown,
    Heading1,
    Heading2,
    Italic,
    List,
    ListOrdered,
    Strikethrough,
    Type,
    Underline,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

import {
    INSERT_ORDERED_LIST_COMMAND,
    INSERT_UNORDERED_LIST_COMMAND,
    ListItemNode,
    ListNode,
} from '@lexical/list';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { $createHeadingNode, HeadingNode, QuoteNode } from '@lexical/rich-text';
import { $setBlocksType } from '@lexical/selection';
import {
    $getRoot,
    $getSelection,
    $isElementNode,
    $isRangeSelection,
    ElementFormatType,
    FORMAT_ELEMENT_COMMAND,
    FORMAT_TEXT_COMMAND,
} from 'lexical';

import { $generateNodesFromDOM, $generateHtmlFromNodes } from '@lexical/html';

// Toolbar Component
function ToolbarPlugin() {
    const [editor] = useLexicalComposerContext();
    const [activeFormats, setActiveFormats] = useState<Record<string, boolean>>({
        bold: false,
        italic: false,
        underline: false,
        strikethrough: false,
    });
    const [activeAlignment, setActiveAlignment] = useState<ElementFormatType>('left');
    const [alignmentOpen, setAlignmentOpen] = useState(false);
    const alignmentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (alignmentRef.current && !alignmentRef.current.contains(e.target as Node)) {
                setAlignmentOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        return editor.registerUpdateListener(({ editorState }) => {
            editorState.read(() => {
                const selection = $getSelection();
                if ($isRangeSelection(selection)) {
                    setActiveFormats({
                        bold: selection.hasFormat('bold'),
                        italic: selection.hasFormat('italic'),
                        underline: selection.hasFormat('underline'),
                        strikethrough: selection.hasFormat('strikethrough'),
                    });
                    // Detect alignment from the anchor node's parent element
                    const anchorNode = selection.anchor.getNode();
                    const element = anchorNode.getKey() === 'root'
                        ? anchorNode
                        : anchorNode.getTopLevelElementOrThrow();
                    if ($isElementNode(element)) {
                        setActiveAlignment(element.getFormatType() || 'left');
                    }
                } else {
                    setActiveFormats({ bold: false, italic: false, underline: false, strikethrough: false });
                }
            });
        });
    }, [editor]);

    const formatText = (
        format: 'bold' | 'italic' | 'underline' | 'strikethrough',
    ) => {
        editor.focus();
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
    };

    const formatHeading = (tag: 'h1' | 'h2') => {
        editor.focus();
        editor.update(() => {
            const selection = $getSelection();
            if ($isRangeSelection(selection)) {
                $setBlocksType(selection, () => $createHeadingNode(tag));
            }
        });
    };

    const insertList = (type: 'bullet' | 'number') => {
        editor.focus();
        if (type === 'bullet') {
            editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
        } else {
            editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
        }
    };

    const formatAlignment = (alignment: 'left' | 'center' | 'right' | 'justify') => {
        editor.focus();
        editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, alignment);
    };

    const ToolbarButton = ({
        icon: Icon,
        onClick,
        title,
        isActive = false,
    }: {
        icon: any;
        onClick: () => void;
        title: string;
        isActive?: boolean;
    }) => (
        <button
            type="button"
            onClick={onClick}
            onMouseDown={(e) => e.preventDefault()}
            className={cn(
                'rounded p-1.5 transition-colors',
                isActive
                    ? 'bg-gray-700 hover:bg-gray-800'
                    : 'hover:bg-gray-100',
            )}
            title={title}
        >
            <Icon className={cn('h-4 w-4', isActive ? 'text-white' : 'text-gray-600')} />
        </button>
    );

    const ToolbarDivider = () => <div className="h-6 w-px bg-gray-200" />;

    return (
        <div className="flex items-center gap-1 border-b border-gray-200 bg-gray-50 px-3 py-2">
            <ToolbarButton
                icon={Bold}
                onClick={() => formatText('bold')}
                title="Bold"
                isActive={activeFormats.bold}
            />
            <ToolbarButton
                icon={Italic}
                onClick={() => formatText('italic')}
                title="Italic"
                isActive={activeFormats.italic}
            />
            <ToolbarButton
                icon={Underline}
                onClick={() => formatText('underline')}
                title="Underline"
                isActive={activeFormats.underline}
            />
            <ToolbarButton
                icon={Strikethrough}
                onClick={() => formatText('strikethrough')}
                title="Strikethrough"
                isActive={activeFormats.strikethrough}
            />

            <ToolbarDivider />

            <ToolbarButton
                icon={Heading1}
                onClick={() => formatHeading('h1')}
                title="Heading 1"
            />
            <ToolbarButton
                icon={Heading2}
                onClick={() => formatHeading('h2')}
                title="Heading 2"
            />

            <ToolbarDivider />

            <ToolbarButton
                icon={List}
                onClick={() => insertList('bullet')}
                title="Bullet List"
            />
            <ToolbarButton
                icon={ListOrdered}
                onClick={() => insertList('number')}
                title="Numbered List"
            />

            <ToolbarDivider />

            <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                className="flex items-center gap-1 rounded p-1.5 transition-colors hover:bg-gray-100"
                title="Text Color"
            >
                <Type className="h-4 w-4 text-gray-600" />
                <ChevronDown className="h-3 w-3 text-gray-600" />
            </button>

            <ToolbarDivider />

            {/* Alignment Dropdown */}
            <div ref={alignmentRef} className="relative">
                <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setAlignmentOpen((o) => !o)}
                    className="flex items-center gap-1 rounded p-1.5 transition-colors hover:bg-gray-100"
                    title="Text Alignment"
                >
                    {activeAlignment === 'center' && <AlignCenter className="h-4 w-4 text-gray-600" />}
                    {activeAlignment === 'right'  && <AlignRight   className="h-4 w-4 text-gray-600" />}
                    {activeAlignment === 'justify'&& <AlignJustify className="h-4 w-4 text-gray-600" />}
                    {(activeAlignment === 'left' || activeAlignment === '') && <AlignLeft className="h-4 w-4 text-gray-600" />}
                    <ChevronDown className={cn('h-3 w-3 text-gray-600 transition-transform duration-150', alignmentOpen && 'rotate-180')} />
                </button>

                {alignmentOpen && (
                    <div className="absolute left-0 top-full z-50 mt-1 w-40 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg">
                        {([
                            { alignment: 'left',    Icon: AlignLeft,    label: 'Align Left'    },
                            { alignment: 'center',  Icon: AlignCenter,  label: 'Align Center'  },
                            { alignment: 'right',   Icon: AlignRight,   label: 'Align Right'   },
                            { alignment: 'justify', Icon: AlignJustify, label: 'Justify'       },
                        ] as const).map(({ alignment, Icon, label }) => (
                            <button
                                key={alignment}
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                    formatAlignment(alignment);
                                    setAlignmentOpen(false);
                                }}
                                className={cn(
                                    'flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors',
                                    activeAlignment === alignment || (alignment === 'left' && activeAlignment === '')
                                        ? 'bg-gray-700 text-white'
                                        : 'text-gray-700 hover:bg-gray-100',
                                )}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                {label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function OnChangePlugin({ onChange }: { onChange?: (value: string) => void }) {
    const [editor] = useLexicalComposerContext();
    const skipFirstFlag = useRef(true);
    const onChangeRef = useRef(onChange);

    // Keep ref up to date without triggering effect
    useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    useEffect(() => {
        return editor.registerUpdateListener((payload) => {
            const { editorState, dirtyElements, dirtyLeaves } = payload;

            // Skip updates that don't change content (like initialization)
            const hasChanges = (dirtyElements && dirtyElements.size > 0) || (dirtyLeaves && dirtyLeaves.size > 0);

            if (!hasChanges && skipFirstFlag.current) {
                skipFirstFlag.current = false;
                return;
            }

            editorState.read(() => {
                const htmlString = $generateHtmlFromNodes(editor, null);
                const root = $getRoot();

                if (root.getTextContentSize() === 0 && root.getChildrenSize() <= 1) {
                    onChangeRef.current?.('');
                } else {
                    onChangeRef.current?.(htmlString);
                }
            });
        });
    }, [editor]);

    return null;
}

// Move InitialValuePlugin here to ensure we understand it
// Move InitialValuePlugin here to ensure we understand it
function InitialValuePlugin({ value }: { value?: string }) {
    const [editor] = useLexicalComposerContext();
    const initialized = useRef(false);

    useEffect(() => {
        // Only run this ONCE. If it's already initialized, never run again.
        if (initialized.current) return;

        // Mark as initialized immediately so subsequent renders don't trigger this
        // even if the initial value was empty and gets filled by user typing later.
        initialized.current = true;

        if (!value) return;

        editor.update(() => {
            const parser = new DOMParser();
            const dom = parser.parseFromString(value, 'text/html');
            const nodes = $generateNodesFromDOM(editor, dom);

            const root = $getRoot();
            root.clear();
            root.append(...nodes);
        });
    }, [editor, value]);

    return null;
}


// Main Editor Component
export default function RichTextEditor({
    value,
    onChange,
}: {
    value?: string;
    onChange?: (value: string) => void;
}) {
    const initialConfig = React.useMemo(() => ({
        namespace: 'MyEditor',
        theme: {
            paragraph: 'mb-2',
            heading: {
                h1: 'text-2xl font-bold mb-2',
                h2: 'text-xl font-bold mb-2',
            },
            list: {
                ul: 'list-disc ml-5 mb-2',
                ol: 'list-decimal ml-5 mb-2',
                listitem: 'ml-2',
            },
            text: {
                bold: 'font-bold',
                italic: 'italic',
                underline: 'underline',
                strikethrough: 'line-through',
            },
        },
        onError: (error: Error) => {
            console.error(error);
        },
        nodes: [HeadingNode, ListNode, ListItemNode, QuoteNode],
    }), []);

    return (
        <div className="w-full space-y-2">
            <LexicalComposer initialConfig={initialConfig}>
                <div className="overflow-hidden rounded-lg border border-gray-300 bg-white">
                    <ToolbarPlugin />

                    <div className="relative">
                        <RichTextPlugin
                            contentEditable={
                                <ContentEditable
                                    className={cn(
                                        'min-h-32 p-3 text-sm text-gray-700',
                                        'focus:outline-none',
                                    )}
                                />
                            }
                            placeholder={
                                <div className="pointer-events-none absolute top-3 left-3 text-sm text-gray-400">
                                    Insert text here..
                                </div>
                            }
                            ErrorBoundary={LexicalErrorBoundary}
                        />
                    </div>

                    <HistoryPlugin />
                    <ListPlugin />

                    <InitialValuePlugin value={value} />
                    <OnChangePlugin onChange={onChange} />
                </div>
            </LexicalComposer>
        </div>
    );
}
