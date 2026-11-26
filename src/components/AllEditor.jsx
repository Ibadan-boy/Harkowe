
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import MyEditor from "./MyEditor";
import Header from "./Header";

export default function AllEditor() {
  const { id } = useParams();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWriting = async () => {
      if (!id) return;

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
        // Store the retrieved writing
        setTitle(data.title || "");
        setContent(data.content);

      } catch (err) {
        console.error("Error loading writing:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWriting();
  }, [id]);

  if (loading) {
    return <p>Loading your writing...</p>;
  }

  return (
    <>
      <Header
        title={title}
        setTitle={setTitle}
        docID={id}
      />

      <MyEditor
        title={title}
        docID={id}
        content={content}
      />
    </>
  );
}