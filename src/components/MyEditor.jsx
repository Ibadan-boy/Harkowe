
import { EditorContent } from "@tiptap/react";
import { useEffect, useRef, useState } from "react";

import TitleHeader from "./TitleHeader";
import WordCount from "./WordCount";

import { useWhisperAI } from "./hooks/useWhisperAi";

const MyEditor = ({ title, setTitle, docID, editor }) => {
  const [showWordCount, setShowWordCount] = useState(false);

  const [removeBorder, setRemoveBorder] = useState(
    () => localStorage.getItem("removeBorder") === "true"
  );

  const [position, setPosition] = useState({
    top: 0,
    left: 0,
  });

  const editorRef = useRef(null);
  const typingTimeout = useRef(null);

  const {
    suggestion,
    visible,
    triggerSuggestion,
    insertSuggestion,
  } = useWhisperAI(editor, true);

  // Update AI suggestion extension
  useEffect(() => {
    if (!editor) return;

    const suggestionExtension =
      editor.extensionManager.extensions.find(
        (extension) => extension.name === "aiSuggestion"
      );

    if (!suggestionExtension) return;

    suggestionExtension.options.suggestion = suggestion || null;

    editor.view.dispatch(editor.view.state.tr);
  }, [editor, suggestion]);

  // Handle typing and AI suggestion positioning
  useEffect(() => {
    if (!editor) return;

    const handleTyping = () => {
      clearTimeout(typingTimeout.current);

      typingTimeout.current = setTimeout(() => {
        if (editor.isDestroyed) return;

        const { from } = editor.state.selection;
        const coords = editor.view.coordsAtPos(from);

        const editorRect =
          editorRef.current?.getBoundingClientRect();

        if (!editorRect) return;

        setPosition({
          top: coords.top - editorRect.top + 20,
          left: Math.max(
            0,
            Math.min(
              coords.left - editorRect.left,
              editorRect.width - 100
            )
          ),
        });

        triggerSuggestion?.();
      }, 5000);
    };

    editor.on("update", handleTyping);

    return () => {
      editor.off("update", handleTyping);
      clearTimeout(typingTimeout.current);
    };
  }, [editor, triggerSuggestion]);

  // Accept AI suggestions using Tab
  useEffect(() => {
    if (!editor) return;

    const handleKeyDown = (event) => {
      if (
        event.key === "Tab" &&
        visible &&
        suggestion &&
        editor.isFocused
      ) {
        event.preventDefault();
        insertSuggestion();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, suggestion, insertSuggestion, editor]);

  // Clean up timeout when component unmounts
  useEffect(() => {
    return () => clearTimeout(typingTimeout.current);
  }, []);

  if (!editor) return null;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .tiptap-no-outline .ProseMirror {
              outline: none;
              border: none;
              min-height: calc(100vh - 19rem);
              margin: 0;
              padding: 1.5rem 0;
              font-family: 'Atkinson Hyperlegible', Georgia, serif;
              font-size: 1.05rem;
              line-height: 1.85;
              color: #505247;
            }

            .tiptap-no-outline .ProseMirror p {
              margin-top: 0;
              margin-bottom: 1.1rem;
            }

            .tiptap-no-outline .ProseMirror:focus {
              outline: none;
            }

            .tiptap-no-outline .ProseMirror img {
              display: block;
              margin: 1.5rem 0;
            }

            .tiptap-no-outline .ProseMirror h1,
            .tiptap-no-outline .ProseMirror h2,
            .tiptap-no-outline .ProseMirror h3 {
              font-family: Georgia, serif;
              color: #35382F;
              font-weight: 500;
            }

            .tiptap-no-outline .ProseMirror blockquote {
              border-left: 2px solid #A2AA96;
              padding-left: 1rem;
              color: #77796F;
            }

            @media (min-width: 640px) {
              .tiptap-no-outline .ProseMirror {
                font-size: 1.1rem;
                line-height: 1.9;
                padding-top: 1.75rem;
              }
            }
          `,
        }}
      />

      {/* Main Writing Area */}
      <main
        ref={editorRef}
        data-remove-border={removeBorder}
        className="
          w-full
          max-w-4xl
          mx-auto
          px-6
          sm:px-10
          lg:px-12
          pt-12
          sm:pt-14
          pb-32
        "
      >
        <div className="relative">
          <TitleHeader
            title={title}
            setTitle={setTitle}
            docID={docID}
            isNew={!title}
          />

          <EditorContent
            editor={editor}
            className="tiptap-no-outline"
          />

          {/* AI Suggestion */}
          {visible && suggestion && (
            <div
              className="
                absolute
                pointer-events-none
                text-[#A5A69D]
                italic
                text-sm
                max-w-[90%]
                sm:max-w-[75%]
                truncate
                overflow-hidden
                whitespace-nowrap
              "
              style={{
                top: position.top,
                left: Math.min(
                  position.left,
                  Math.max(
                    0,
                    (editorRef.current?.offsetWidth || 100) - 100
                  )
                ),
              }}
            >
              {suggestion}
            </div>
          )}
        </div>
      </main>

      {/* Floating Bottom Toolbar */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40">
        <div
          className="
            flex items-center justify-between gap-8
            min-w-[190px]
            rounded-full
            border border-[#E6E6DE]
            bg-[#F0F0E9]/95
            backdrop-blur-md
            shadow-sm
            px-5 py-3
          "
        >
          <button
            onClick={() => setShowWordCount((prev) => !prev)}
            className="
              text-[9px]
              tracking-wider
              text-[#77796F]
              hover:text-[#35382F]
              transition-colors
            "
          >
            ◉ WORDS
          </button>

          <span className="text-[9px] tracking-wider text-[#85877D]">
            {showWordCount ? "COUNT ON" : "COUNT"}
          </span>
        </div>
      </div>

      {/* Word Count Details */}
      {showWordCount && (
        <div
          className="
            fixed
            bottom-20
            left-1/2
            -translate-x-1/2
            z-50
            bg-[#FAFAF7]
            border border-[#E8E8E1]
            rounded-xl
            shadow-lg
            px-5 py-3
            text-sm
            text-[#505247]
          "
        >
          <WordCount editor={editor} />
        </div>
      )}
    </>
  );
};

export default MyEditor;
