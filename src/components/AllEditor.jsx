
import {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";

import { useParams } from "react-router-dom";
import { useEditor } from "@tiptap/react";

import MyEditor from "./MyEditor";
import Header from "./Header";

import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";

import { AISuggestion } from "./SuggestionGhost";
import { saveToBackend } from "../services/writingUtils";

export default function AllEditor() {
  const { id } = useParams();

  // Document state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  // Refs
  const pendingSave = useRef(null);
  const backendSaveTimeout = useRef(null);

  const titleRef = useRef(title);
  const previousTitle = useRef("");

  titleRef.current = title;

  const localStorageKey = `draft-${id}`;
  const titleStorageKey = `editor-title-${id}`;

  // Tiptap extensions
  const extensions = useMemo(
    () => [
      StarterKit,
      AISuggestion,

      Image.configure({
        inline: true,
        allowBase64: true,
        HTMLAttributes: {
          class: "max-w-full h-auto rounded-md",
          style: "max-width: 100%; width: 100%;",
        },
      }),

      Link.configure({
        autolink: true,
        openOnClick: false,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer",
          class:
            "text-[#68775F] underline cursor-pointer hover:text-[#485840]",
        },
      }),
    ],
    []
  );

  // Debounced backend saving
  const scheduleBackendSave = useCallback(
    (documentData) => {
      pendingSave.current = documentData;

      clearTimeout(backendSaveTimeout.current);

      backendSaveTimeout.current = setTimeout(async () => {
        const dataToSave = pendingSave.current;
        pendingSave.current = null;

        if (!dataToSave) return;

        try {
          await saveToBackend(id, dataToSave);
          console.log("Writing saved successfully");
        } catch (error) {
          console.error("Could not save writing:", error);
        }
      }, 800);
    },
    [id]
  );

  // Initialize Tiptap
  const editor = useEditor({
    extensions,
    content: "",

    onUpdate: ({ editor }) => {
      const documentData = {
        title: titleRef.current || "Untitled",
        content: editor.getJSON(),
      };

      // Save locally immediately
      localStorage.setItem(
        localStorageKey,
        JSON.stringify(documentData)
      );

      // Schedule backend save
      scheduleBackendSave(documentData);
    },
  });

  // Fetch writing from backend
  useEffect(() => {
    const fetchWriting = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:3000/writings/${id}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch writing");
        }

        const data = await response.json();

        const fetchedTitle = data.title || "";

        // Prevent the initial fetched title from triggering a save
        previousTitle.current = fetchedTitle;

        setTitle(fetchedTitle);
        setContent(data.content);

      } catch (error) {
        console.error("Error loading writing:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWriting();
  }, [id]);

  // Load fetched content into Tiptap
  useEffect(() => {
    if (!editor || !content) return;

    editor.commands.setContent(content, {
      emitUpdate: false,
    });
  }, [editor, content]);

  // Handle title-only changes
  useEffect(() => {
    if (!editor || loading) return;

    if (previousTitle.current === title) return;

    previousTitle.current = title;

    const normalizedTitle = title.trim() || "Untitled";

    const documentData = {
      title: normalizedTitle,
      content: editor.getJSON(),
    };

    // Keep local storage synchronized
    localStorage.setItem(
      titleStorageKey,
      normalizedTitle
    );

    localStorage.setItem(
      localStorageKey,
      JSON.stringify(documentData)
    );

    // Save title changes to backend
    scheduleBackendSave(documentData);

  }, [
    title,
    editor,
    loading,
    localStorageKey,
    titleStorageKey,
    scheduleBackendSave,
  ]);

  // Clean up pending saves
  useEffect(() => {
    return () => {
      clearTimeout(backendSaveTimeout.current);

      if (pendingSave.current) {
        const dataToSave = pendingSave.current;
        pendingSave.current = null;

        saveToBackend(id, dataToSave).catch((error) => {
          console.error("Could not save writing:", error);
        });
      }
    };
  }, [id]);

  if (loading) {
    return <p>Loading your writing...</p>;
  }

  return (
    <>
      <Header
        editor={editor}
        title={title}
        setTitle={setTitle}
        docID={id}
      />

      <MyEditor
        title={title}
        setTitle={setTitle}
        docID={id}
        content={content}
        editor={editor}
      />
    </>
  );
}
